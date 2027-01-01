# Regret online

## Ninguém é perfeito, mas dá para não ficar muito atrás

A [lição 21a](../../21a-online-mistake-bounds/3-page/3-page.html) terminou com um filtro no ar e uma cota de erros provada. E aí veio a quarta-feira. A mensagem 0110, a newsletter de design, voltou. O financeiro marcou como spam, e uma hora depois o pessoal de design recebeu exatamente a mesma mensagem e marcou como ok.

Vamos repassar essa quarta na menor classe que a gente tem. Uma mensagem são quatro bits FLUN (diz “FREE”, tem link, remetente desconhecido, enviada à noite), e as nossas quatro regras são \(\mathcal H_1 = \{h_F, h_L, h_U, h_N\}\): \(h_F\) diz spam exatamente quando o bit F é 1, e por aí vai. Então a 0110 tem link e remetente desconhecido, não tem “FREE” e chegou de dia. O aprendiz (o programa que aprende com os exemplos) é o **Halving**: as regras que concordaram com todos os rótulos até agora (o **espaço de versões**) votam, e empate vai para spam.

Quando a newsletter aparece, só \(h_N\), “é spam se foi enviada à noite”, continua de pé. Ela diz ok, e o financeiro diz spam.

::: guess
Agora o pessoal de design marca a mesma newsletter como ok, e depois chegam mais mensagens comuns. O que o Halving faz no resto da semana?

- Segue com \(h_N\), que quase sempre acertou: \(h_N\) discordou do rótulo do financeiro, então o Halving já jogou essa regra fora.
+ Chama tudo de spam: Isso. Não sobrou ninguém para votar, zero contra zero é empate, e empate vai para spam.
- Para e pede ajuda: Não tem como. A regra era “empate vai para spam”, e uma votação vazia é um empate.

---

Esta é a semana, em dez rodadas. “Sobram” mostra quem sobrevive à rodada, e um traço quer dizer ninguém.

| rodada | mensagem | o Halving diz | rótulo | sobram |
|---|---|---|---|---|
| 1 | 1100 | spam | ok | U, N |
| 2 | 0010 | spam | ok | N |
| 3, 4 | 1111, 0001 | spam, spam | spam, spam | N |
| 5 | 0110, financeiro | ok | **spam** | - |
| 6 | 0110, design | **spam** | ok | - |
| 7, 8, 9 | três mensagens de dia | **spam** | ok | - |
| 10 | 1001 | spam | spam | - |

Foram sete erros em dez rodadas, contra uma cota provada de dois. E não para por aí: daqui até o fim dos tempos, toda mensagem ok vai cair na pasta de spam.
:::

::: /guess

A prova não mentiu. Ela prometeu no máximo dois erros em mensagens que alguma regra de \(\mathcal H_1\) rotula sem errar nenhuma. Nesta semana nenhuma regra faz isso, e nenhuma regra de classe *nenhuma* conseguiria, porque uma função não tem como chamar a mesma mensagem de spam na segunda e de ok na terça. E com e-mail de verdade isso acontece o tempo todo.

O bug, então, é este: todas as promessas online que você tem dependem de uma regra perfeita, e a sala de correio nunca vai ter uma. Com uma pilha fixa de mensagens rotuladas você já sabe viver sem ela: o aprendizado agnóstico da [lição 3](../../03-a-formal-learning-model/3-page/3-page.html) só pede que você vá quase tão bem quanto a melhor regra. **O que um filtro consegue prometer online, quando a melhor regra também erra, e o adversário ainda pode estudar cada resposta que você deu?**

::: fold Rode você a semana, e veja como o SOA e o Consistent se viram
(No Python, os decimais levam ponto no lugar da vírgula.)

```python
H = "FLUN"
h = lambda name, x: int(x[H.index(name)])
halving = lambda V, x: int(2 * sum(h(n, x) for n in V)
                           >= len(V))
week = [("1100", 0), ("0010", 0), ("1111", 1), ("0001", 1),
        ("0110", 1), ("0110", 0), ("0100", 0), ("1000", 0),
        ("0010", 0), ("1001", 1)]
V, M = set(H), 0
for x, y in week:
    p = halving(V, x)
    M += p != y
    V = {n for n in V if h(n, x) == y}
    print(x, p, y, "".join(sorted(V, key=H.index)) or "-")
print(M, "mistakes")
```

Ele imprime dez linhas (mensagem, previsão, rótulo, quem sobra), de `1100 1 0 UN`, passando por `0110 0 1 -` e `0110 1 0 -`, e depois `7 mistakes`, ou seja, 7 erros.

Os outros aprendizes da lição 21a não se saem melhor. O **SOA** compara dois lados vazios, os dois com dimensão de Littlestone \(-1\), declara empate e diz spam. O **Consistent** não tem nenhum sobrevivente para seguir, então o programa quebra.
:::

::: fold As palavras da lição 21a, uma linha para cada
- **A rodada.** Na rodada \(t\) chega uma mensagem \(x_t\), o aprendiz anuncia uma **previsão** \(p_t\) (1 para spam, 0 para ok), o rótulo verdadeiro \(y_t\) é revelado, e o aprendiz pode se atualizar. \(T\) é o número de rodadas, e \([T] = \{1, \dots, T\}\) é o conjunto dos números das rodadas. Um **erro** é uma rodada com \(p_t \neq y_t\).
- **O adversário** escolhe cada mensagem e, depois de ver a sua previsão, o rótulo dela. O **truque de abertura** dele é esperar a previsão e declarar o contrário, e assim ele ganha toda rodada quando nada o limita.
- **Realizabilidade e cota de erros.** Uma sequência é realizável por uma classe \(\mathcal H\) quando alguma \(h^\star \in \mathcal H\) tem \(y_t = h^\star(x_t)\) em todas as rodadas. A cota de erros \(M_A(\mathcal H)\) é o máximo de erros que um adversário consegue forçar no aprendiz \(A\) com sequências realizáveis. É um \(\sup\), o maior valor, que pode ser infinito.
- **O espaço de versões** \(V_t\) guarda as regras que concordam com todos os rótulos das rodadas \(1, \dots, t - 1\). Para uma mensagem \(x\) e um rótulo \(r\), \(V^{(r)} = \{h \in V : h(x) = r\}\) é a parte que diz \(r\) em \(x\). O índice em cima é o nome de um rótulo, e não uma potência.
- **A dimensão de Littlestone** \(\mathrm{Ldim}(\mathcal H)\) é a profundidade da **árvore fragmentada** mais funda: uma árvore binária completa de mensagens (esquerda depois do rótulo 0, direita depois do 1) em que todo caminho de rótulos é atendido por alguma regra. A classe vazia fica com \(-1\).
- **A cota inferior da árvore.** Todo aprendiz online determinístico pode ser forçado a errar \(\mathrm{Ldim}(\mathcal H)\) vezes: o adversário desce por uma árvore fragmentada e sempre declara o contrário.
- **O SOA** divide o espaço de versões pelo que as regras dizem sobre \(x_t\), faz a previsão com o lado de maior dimensão de Littlestone (empate vai para 1) e fica com o lado que o rótulo confirma. Ele erra no máximo \(\mathrm{Ldim}(\mathcal H)\) vezes, então \(\mathcal H\) é aprendível online exatamente quando \(\mathrm{Ldim}(\mathcal H) < \infty\).
- **Três classes.** \(\mathcal H_1\) tem dimensão 2. A classe do **remetente malandro** (a mensagem é só o remetente, e \(h_j\) diz spam exatamente quando o remetente é \(j\)) tem dimensão 1, não importa quantos remetentes existam. Os **limiares** \(h_\theta(x) = \mathbb 1[x > \theta]\) sobre um score em \([0, 1]\) (a indicadora \(\mathbb 1[\cdot]\) vale 1 quando a afirmação lá dentro é verdadeira, e 0 quando é falsa) têm dimensão VC 1 mas dimensão de Littlestone \(\infty\), porque o adversário faz uma busca binária.
:::

## Pare de contar erros e comece a contar regret

Se nenhuma regra é perfeita, pedir “poucos erros” é pedir demais. Tem semana que é bagunçada mesmo, e ninguém vai bem nela. Dá para dar uma nota mais justa.

Suponha que, depois de 1.000 mensagens, o seu filtro errou 130 vezes. Você volta, testa todas as regras da sua classe nessas mesmas mensagens e descobre que a melhor teria errado 100. Você se arrepende de 30 erros. Esse 30 é o seu **regret** (arrependimento): não é quantas vezes você errou, é quantas vezes você errou a mais que a melhor regra que *poderia* ter seguido desde o começo.

::: pencil
Voltando à semana da newsletter, quantas das dez mensagens cada uma das quatro regras erra? E quanto o Halving terminou atrás da melhor?

:::: answer
\(h_F\) erra 4, \(h_L\) 5, \(h_U\) 5, e \(h_N\) só 1 (a newsletter do financeiro). O Halving errou 7, então o regret dele nesta semana é \(7 - 1 = 6\). E a diferença aumenta em um a cada mensagem ok de dia que chegar depois.
::::
:::

Um aprendiz só pode se orgulhar de uma promessa que vale para qualquer semana, então a gente pega a pior. Na fórmula, \(|p_t - y_t|\) vale 1 quando você erra e 0 quando acerta. Então uma soma conta os seus erros, a outra conta os da regra, e o regret é a diferença, nas piores mensagens.

**Definição (regret).** Para um aprendiz online \(A\), uma hipótese \(h\) e um número de rodadas \(T\),

::: formula
\[ \begin{aligned} &\mathrm{Regret}_A(h, T) = \\ &\quad \part{sup}{\sup_{(x_1, y_1), \dots, (x_T, y_T)}} \part{diff}{\Big[} \part{mine}{\sum_{t=1}^T |p_t - y_t|} \\ &\qquad\qquad \part{diff}{-} \part{theirs}{\sum_{t=1}^T |h(x_t) - y_t|} \part{diff}{\Big]}, \\ &\mathrm{Regret}_A(\mathcal H, T) = \part{best}{\sup_{h \in \mathcal H} \, \mathrm{Regret}_A(h, T)}. \end{aligned} \]

```python
from itertools import product

learner = lambda past: 1            # sempre diz spam
rules = {"keep": 0, "junk": 1}      # duas regras constantes

def diff(h, ys):
    mine = <<mine|sum(abs(learner(ys[:t]) - y) for t, y in enumerate(ys))>>
    theirs = <<theirs|sum(abs(h - y) for y in ys)>>
    return <<diff|mine - theirs>>

worst = {name: <<sup|max(diff(h, ys)
                        for ys in product([0, 1], repeat=3))>>
         for name, h in rules.items()}
print(worst, <<best|max(worst.values())>>)
```

```text
{'keep': 3, 'junk': 0} 3
```

- mine: Os seus erros. Com rótulos e previsões 0 ou 1, \(|p_t - y_t|\) vale 1 quando você erra e 0 quando acerta.
  Here: o aprendiz sempre diz spam, então erra em todo rótulo ok.
- theirs: Os erros de uma regra fixa \(h\) nas mesmas mensagens.
  Here: “sempre ok” erra em todo rótulo spam.
- diff: Quantos erros você cometeu a mais que \(h\).
  Here: com ok, ok, ok, dá \(3 - 0\).
- sup: A pior sequência de \(T\) rodadas para você. Vale qualquer rótulo, porque não se supõe regra perfeita nenhuma. (\(\sup\) é o maior valor.)
  Here: o programa testa as 8 rotulagens de 3 rodadas. Para estas regras, as mensagens não fazem diferença.
- best: Depois, a regra que mais deixa você mal na comparação, ou seja, a melhor regra olhando para trás.
  Here: 3 contra “sempre ok”, 0 contra “sempre spam”, então o regret é 3.
- all: **O seu regret é quantos erros você comete a mais que a melhor regra da classe, na pior sequência de \(T\) rodadas.**
  Here: 3 em 3. “Sempre spam” é um aprendiz péssimo.
:::

E o que é um regret bom? É um que cresce mais devagar que o número de rodadas, como \(\sqrt T\), por exemplo. Aí o regret *por rodada* vai para zero, e no longo prazo você vai tão bem quanto a melhor regra, com quaisquer mensagens. Isso se chama regret **sublinear**: \(\mathrm{Regret}_A(\mathcal H, T)/T \to 0\) quando \(T \to \infty\).

## O do contra ganha de novo

Dá para ter regret sublinear? Vamos facilitar o máximo possível. São duas regras, **sempre ok** e **sempre spam**. O filtro é você, e o adversário (pode chamar de o do contra) continua declarando o contrário do que você disser.

[[lab-flip]]

**Teorema (a impossibilidade de Cover, do estatístico Thomas Cover).** Nenhum aprendiz online determinístico tem regret sublinear, nem para uma classe de duas hipóteses: em alguma sequência de \(T\) rodadas, o regret dele é pelo menos \(T/2\).

*Prova.* Pegue as duas regras constantes. O do contra espera a previsão do aprendiz e declara o outro rótulo, então o aprendiz erra \(T\) vezes em \(T\) rodadas. Desses \(T\) rótulos, ou pelo menos metade é 0 ou pelo menos metade é 1. A regra constante que diz o mais frequente erra no máximo \(T/2\) vezes. Logo o regret é pelo menos \(T - T/2 = T/2\), que é linear em \(T\). \(\blacksquare\)

**Determinístico** quer dizer que o mesmo passado sempre dá a mesma previsão. É justamente isso que deixa o do contra saber a sua resposta antes de você responder.

::: fold O do contra enfrenta o “siga a maioria” e o “siga o líder”
Este aprendiz prevê o rótulo que mais apareceu até agora.

```python
def follow_the_majority(labels):
    return int(2 * sum(labels) > len(labels))

T, labels, mistakes = 1000, [], 0
for t in range(T):
    p = follow_the_majority(labels)
    y = 1 - p
    mistakes += p != y
    labels.append(y)
best = min(sum(labels), T - sum(labels))
print(mistakes, best, mistakes - best)
coin = sum(abs(0.5 - y) for y in labels)
print(coin, coin - best)
```

Ele imprime `1000 500 500` e `500.0 0.0`. O aprendiz erra 1.000 vezes e a melhor regra constante erra 500: o regret é 500, metade de \(T\). A segunda linha é uma pista. Um aprendiz que ignora tudo e diz spam com probabilidade um meio espera perder 500 com esses mesmos rótulos, o mesmo que a melhor regra.

Ter mais regras não ajuda. Aqui são dez **especialistas** (pense em dez regras), seguidos pela estratégia mais natural que existe, o **siga o líder** (*follow the leader*): fazer o que diz quem errou menos até agora. O adversário faz justamente esse errar, em toda rodada.

```python
d, T = 10, 2000
totals, paid = [0] * d, 0
for t in range(T):
    pick = min(range(d), key=lambda i: totals[i])
    v = [int(i == pick) for i in range(d)]
    paid += v[pick]
    totals = [s + vi for s, vi in zip(totals, v)]
print(paid, min(totals), paid - min(totals))
```

Ele imprime `2000 200 1800`. O aprendiz paga em todas as 2.000 rodadas, a culpa se espalha por dez especialistas, então o melhor deles paga só 200, e o regret é \(0.9\,T\). O líder é o primeiro que o adversário derruba.
:::

## Jogue uma moeda que ele não vê

O do contra só tem um truque, e para fazer esse truque ele precisa saber a sua resposta. Então não decida ainda.

A gente dá uma moeda ao aprendiz e muda uma linha das regras: **o adversário tem que escolher o rótulo \(y_t\) antes de a moeda desta rodada cair.** Ele pode conhecer o seu código, as suas probabilidades e todas as moedas que você já jogou, só não esta. Para um filtro de e-mail essa é a situação normal, porque o spammer tem que mandar a mensagem antes de o filtro decidir.

Agora o aprendiz anuncia um número \(p_t\) entre 0 e 1, a chance de ele dizer spam, e só então sorteia a resposta de verdade, \(\hat y_t\) (“y chapéu”). Com que frequência ele erra? Se a mensagem é spam, ele erra quando sorteia ok, com probabilidade \(1 - p_t\). Se a mensagem é ok, ele erra quando sorteia spam, com probabilidade \(p_t\). Uma fórmula só cobre os dois casos:

\[ \mathbb P[\hat y_t \neq y_t] = |p_t - y_t|. \]
Tip: A chance de a sua moeda errar esta mensagem é a distância entre a sua chance de dizer spam e o rótulo verdadeiro, 0 ou 1.

**Diga spam com probabilidade \(p_t\), e a sua chance de errar é a distância de \(p_t\) até o rótulo verdadeiro.** Com \(p_t = 0.3\), você deixa passar spam com probabilidade 0,7 e joga mensagem de verdade no spam com probabilidade 0,3. O \(\mathbb P\) é só sobre a sua moeda, porque a mensagem e o rótulo já estão fixados quando você joga.

Então a fórmula do regret não muda em nada. Agora \(p_t\) pode ser qualquer número em \([0, 1]\), e \(\sum_t |p_t - y_t|\) é o seu número **esperado** de erros, a média sobre as suas próprias moedas.

[[diagram:cover]]

::: talk
**Determinístico:** Mesmo passado, mesma resposta. Dá para me testar, me debugar, me explicar.

**Aleatório:** E o do contra já testou você. Seis rodadas, seis erros.

**Determinístico:** Ele também consegue fazer você errar.

**Aleatório:** Mais ou menos na metade das vezes, e sem poder escolher qual metade.

**Determinístico:** Então joga uma moeda honesta e pronto.

**Aleatório:** Se todas as mensagens fossem spam, uma moeda honesta ainda ia deixar passar metade, e o “sempre spam” não deixa passar nenhuma. A minha moeda tem que pender para o lado de quem vem acertando.
:::

::: fold Confira a fórmula com 100.000 jogadas de moeda
```python
import random

rng, p, n = random.Random(4), 0.3, 100_000
for y in (1, 0):
    wrong = sum((rng.random() < p) != y for _ in range(n))
    print(y, round(wrong / n, 3), abs(p - y))
```

Ele imprime `1 0.699 0.7` e `0 0.301 0.3`.
:::

## Confie, e vá cortando

Como fazer uma moeda pender para o lado de quem vem acertando? Dê a cada regra um tanto de **confiança**. Todo mundo começa com 1. Depois de cada mensagem, a regra que errou fica só com uma fatia da confiança que tinha, e a que acertou fica com tudo. A sua chance de dizer spam é a parte da confiança que está com as regras que dizem spam.

Experimente com as nossas duas, escolhendo a fatia.

[[lab]]

Agora vamos escrever isso para um número qualquer de **especialistas**, conselheiros cujo conselho você pode seguir (no nosso caso, regras). Na rodada \(t\), cada especialista \(i\) tem um **peso** \(w_i^{(t)}\), que é a parte dele na confiança. Os pesos nunca são negativos e somam 1, e você segue o especialista \(i\) com probabilidade \(w_i^{(t)}\). Depois cada especialista recebe um **custo** \(v_{t,i}\), um número de 0 a 1: para uma regra de e-mail, 1 se errou e 0 se acertou. O seu custo esperado é a média ponderada dos custos deles, \(\sum_i w_i^{(t)} v_{t,i}\), que é o produto interno \(\langle \mathbf w^{(t)}, \mathbf v_t \rangle\) da lição 9a.

A fatia que um especialista guarda é \(e^{-\eta v_{t,i}}\). O número \(\eta\) (“eta”) é o **tamanho do passo**, ou seja, o quanto uma rodada ruim é castigada. Um custo de 1 deixa \(e^{-\eta}\) da confiança, então o seu “guarda 50%” era \(\eta = 0.69\). Escrito por inteiro, esse aprendiz se chama **Weighted-Majority** (maioria ponderada):

::: formula
\[ \begin{aligned} &\part{new}{\tilde w_i^{(t+1)}} = \part{old}{\tilde w_i^{(t)}} \, \part{cut}{e^{-\eta v_{t,i}}}, \\ &\part{share}{w_i^{(t)} = \frac{\tilde w_i^{(t)}}{Z_t}}, \quad \part{total}{Z_t = \sum_{i=1}^d \tilde w_i^{(t)}}. \end{aligned} \]

```python
from math import exp, log

eta, v = log(2), [1, 0]      # especialista 1 errou, o 2 acertou
trust = <<old|[1.0, 1.0]>>
Z = <<total|sum(trust)>>
w = <<share|[wi / Z for wi in trust]>>
<<new|trust_next>> = [wi * <<cut|exp(-eta * vi)>> for wi, vi in zip(trust, v)]
print(w, trust_next)
```

```text
[0.5, 0.5] [0.5, 1.0]
```

- old: \(\tilde w_i^{(t)}\) (“w til”) é a confiança bruta do especialista \(i\) antes da rodada \(t\). Ela começa em 1.
  Here: dois especialistas, 1 e 1.
- total: A confiança bruta total, somando os \(d\) especialistas.
  Here: \(Z_1 = 2\).
- share: Divida pelo total, e as confianças viram pesos que somam 1.
  Here: metade para cada um.
- cut: A fatia que um especialista guarda: tudo se o custo é 0, \(e^{-\eta}\) se o custo é 1.
  Here: \(e^{-\ln 2}\) é um meio.
- new: A confiança que ele leva para a próxima rodada.
  Here: 0,5 e 1, então os pesos da próxima rodada são \(1/3\) e \(2/3\).
- all: **Multiplique a confiança de cada especialista por \(e^{-\eta}\) elevado ao custo dele, e divida o seu voto na proporção da confiança.**
:::

O teorema mais abaixo escolhe \(\eta = \sqrt{2 \log(d)/T}\) para \(d\) especialistas e \(T\) rodadas, em que \(\log\) é o logaritmo natural, como no curso inteiro.

## Por que ele não fica muito para trás

Você já viu que funciona. Agora o porquê, em três lances, com os números do seu próprio laboratório: dois especialistas, o que erra guarda 50%, e o do contra escrevendo as mensagens. **Fique de olho na confiança total.** Os seus erros fazem o total encolher, e o melhor especialista segura o total por baixo.

[[diagram:squeeze]]

### Lance 1: os seus erros encolhem o total

Na mensagem 1 você paga 0,50, e o total cai de 2 para 1,5. Ele perdeu um quarto: metade (o pedaço que você corta) de 0,50 (o que você pagou). Na mensagem 2 você paga 0,67, e o total perde um terço, que é metade de 0,67. Com custos 0 ou 1 isso não é coincidência. Chame de \(\beta\) (“beta”) a fatia que um especialista que errou guarda, então \(\beta = e^{-\eta}\). A cada rodada o total é multiplicado por \(1 - (1 - \beta) \times (\text{o que você pagou})\).

Multiplicar cem fatores desses dá um trabalhão. Então troque cada um por outro um pouco maior: \(1 - x\) nunca passa de \(e^{-x}\), e para multiplicar exponenciais basta somar os expoentes. Nas nossas duas rodadas, \(0.75 \times 0.667 = 0.50\), que fica mesmo abaixo de \(e^{-0.25} \times e^{-0.333} = e^{-0.583} \approx 0.56\). Então, depois de quantas rodadas forem, o total é no máximo \(d\, e^{-(1-\beta) \times \text{pago}}\), em que \(d\) é o total do começo (1 para cada um dos \(d\) especialistas) e “pago” (o que você pagou) é o seu custo esperado total.

### Lance 2: o melhor especialista é um piso

Chame de \(M^\star\) (“M estrela”) o número de erros do melhor especialista. Ele foi cortado essa quantidade de vezes, então ainda tem \(\beta^{M^\star}\) de confiança. Isso é parte do total, então o total não pode ser menor que isso.

### Lance 3: o piso fica embaixo do teto

::: formula
\[ \part{best}{\beta^{M^\star}} \le \part{total}{Z_{T+1}} \le \part{start}{d} \, \part{slices}{e^{-(1-\beta)\,\text{pago}}}. \]

```python
from math import exp

beta, paid = 0.5, 0.0
trust = [1.0, 1.0]        # ok, spam
for t in range(100):
    p = trust[1] / sum(trust)
    y = int(p < 0.5)                         # o do contra
    paid += abs(p - y)
    trust = [tr * (beta if i != y else 1)
             for i, tr in enumerate(trust)]
print(round(paid, 2), <<best|beta ** 50>> <= <<total|sum(trust)>>
      <= <<start|2>> * <<slices|exp(-(1 - beta) * paid)>>)
```

```text
58.33 True
```

- best: O piso, que é o que o melhor especialista ainda tem.
  Here: depois de 100 rodadas com o do contra, cada especialista errou 50 vezes, então \(0.5^{50}\).
- total: \(Z_{T+1}\) é a confiança total depois da última rodada, somando a de todo mundo.
  Here: duas vezes \(0.5^{50}\).
- start: De onde o total começou.
  Here: 2.
- slices: O teto, porque cada rodada cortou um pedaço na proporção do que você pagou.
  Here: você pagou 58,33.
- all: **O total fica preso entre o melhor especialista, por baixo, e os seus próprios pagamentos, por cima.**
:::

O piso fica embaixo do teto, então os seus pagamentos não podem ter sido muito maiores que o histórico do melhor especialista. Para saber quanto maiores, tire o logaritmo das duas pontas e isole “pago” (para isso é preciso \(0 < \beta < 1\)):

::: formula
\[ \text{pago} \le \frac{\part{record}{M^\star \ln(1/\beta)} + \part{names}{\ln d}}{\part{cut}{1 - \beta}}. \]

- record: Os erros do melhor especialista, vezes \(\ln(1/\beta) = \eta\).
  Here: \(50 \times 0.693\).
- names: O preço de não saber quem é bom: o logaritmo do número de especialistas.
  Here: \(\ln 2 = 0.693\).
- cut: Quanto da confiança um especialista que errou perde.
  Here: \(1 - 0.5 = 0.5\).
- all: **Você paga no máximo os erros do melhor especialista, um pouco esticados, mais um tanto pelo número de especialistas.**
  Here: no máximo 70,7, e você pagou 58,3.
:::

Dá para contar essa história para um amigo: a confiança total é uma barra que os seus próprios erros encolhem, a parte do melhor especialista é um piso embaixo dela, então você não pode ter errado muito mais que esse especialista.

### Por que raiz quadrada: dois custos que puxam para lados opostos

Você sentiu os dois no laboratório. Se corta pouco demais, você fica lento: guardando 100%, você escuta um especialista ruim para sempre e termina 50 atrás. Se corta forte demais, você exagera na reação: guardando 10%, o do contra faz você pagar por cada pulo, e são 20,5 atrás.

O lance 3 mostra os dois. Faça um corte suave, com \(\eta\) pequeno. O esticão \(\ln(1/\beta)/(1-\beta)\) fica então perto de \(1 + \eta/2\) (com \(\beta = 0.9\) e \(\eta = 0.105\), dá 1,054). Então cada erro do melhor especialista custa a você cerca de \(\eta/2\) a mais, no máximo \(\eta T/2\) em \(T\) rodadas: isso é exagerar na reação. E a segunda parte, cerca de \((\ln d)/\eta\), é aprender devagar demais. A prova completa mais abaixo deixa isso exato, para quaisquer custos de 0 a 1 e para todo \(\eta\) entre 0 e 1:

::: formula
\[ \part{gap}{\sum_{t=1}^T \langle \mathbf w^{(t)}, \mathbf v_t \rangle - \min_i \sum_{t=1}^T v_{t,i}} \le \part{slow}{\frac{\ln d}{\eta}} + \part{jumpy}{\frac{\eta T}{2}}. \]

- gap: O seu custo esperado menos o do melhor especialista. \(\langle \mathbf w^{(t)}, \mathbf v_t \rangle\) é o que você espera pagar numa rodada.
- slow: Aprender devagar demais. Essa parte diminui quando você corta mais forte.
  Here: dez especialistas, 2.000 rodadas, \(\eta = 0.01\): 230.
- jumpy: Exagerar na reação. Essa parte aumenta quando você corta mais forte.
  Here: com \(\eta = 0.5\): 500.
- all: **O regret é no máximo “aprender devagar demais” mais “exagerar na reação”.**
:::

Experimente três tamanhos de passo com dez especialistas em 2.000 rodadas. Com 0,01 o teto é \(230 + 10 = 240\). Com 0,5 é \(5 + 500 = 505\). Com 0,048 as duas partes ficam iguais, \(48 + 48 = 96\), e não dá para baixar mais que isso. É sempre assim: o produto das duas partes dá o mesmo número para qualquer \(\eta\), então a soma é a menor possível quando elas são iguais. Isso acontece em \(\eta = \sqrt{2 \ln d / T}\), em que cada parte vale \(\sqrt{T \ln(d)/2}\). Some as duas, e aí está a sua raiz quadrada.

**Teorema (regret do Weighted-Majority).** Se \(T > 2 \log d\), o Weighted-Majority com \(\eta = \sqrt{2 \log(d)/T}\) satisfaz, para toda sequência de vetores de custo,

::: formula
\[ \part{mine}{\sum_{t=1}^T \langle \mathbf w^{(t)}, \mathbf v_t \rangle} - \part{best}{\min_{i \in [d]} \sum_{t=1}^T v_{t,i}} \le \part{bound}{\sqrt{2 \log(d) \, T}}. \]

- mine: O seu custo esperado, somado nas rodadas.
  Here: dez especialistas, e um adversário que, em toda rodada, cobra custo 1 dos cinco em que você mais confia. Você paga 1.012.
- best: O especialista que saiu mais barato, escolhido depois.
  Here: ele pagou 1.000.
- bound: O teto para a diferença. Ele cresce como a raiz quadrada de \(T\), e só como a raiz quadrada do *logaritmo* de \(d\).
  Here: 96, e a diferença de verdade é 12.
- all: **Em quaisquer \(T\) rodadas, o Weighted-Majority paga, em esperança, no máximo \(\sqrt{2 \log(d)\, T}\) a mais que o melhor especialista, faça o adversário o que fizer.**
:::

Leia esse 96 como uma fração: no máximo 4,8% de 2.000 rodadas. Em 200.000 rodadas é menos de 0,5%. Nenhum adversário muda isso, desde que ele se comprometa antes de a sua moeda cair. (Você precisa saber \(T\) de antemão para escolher \(\eta\). O Problema 1 mostra como se virar sem isso.)

::: fold A prova completa, em seis passos, com os programas
*Prova.* O plano é acompanhar a confiança bruta total \(Z_t\). Ela tem que cair depressa quando o aprendiz paga muito (uma cota superior), e não pode cair abaixo da confiança do melhor especialista (uma cota inferior). Com um especialista só não há o que provar (o regret é 0), então tome \(d \ge 2\), o que faz \(\eta > 0\).

**Passo 1: o encolhimento de uma rodada.** Divida o total novo pelo antigo:

\[ \log \frac{Z_{t+1}}{Z_t} = \log \sum_i \frac{\tilde w_i^{(t)}}{Z_t} e^{-\eta v_{t,i}} = \log \sum_i w_i^{(t)} e^{-\eta v_{t,i}}. \]
Tip: Quanto o total encolheu nesta rodada, em logaritmo: é o logaritmo da média ponderada das fatias que os especialistas guardam.

A primeira igualdade escreve \(Z_{t+1} = \sum_i \tilde w_i^{(t)} e^{-\eta v_{t,i}}\), que é a atualização, e divide cada termo por \(Z_t\). A segunda reconhece que \(\tilde w_i^{(t)}/Z_t\) é o peso \(w_i^{(t)}\). Em palavras: o log de quanto o total encolheu é o log da média ponderada das fatias. Com dez especialistas, \(\eta = 0.048\) e cinco deles cobrados na rodada 1, essa média é \(0.5 + 0.5 \cdot 0.953 = 0.977\).

**Passo 2: uma cota quadrática para a exponencial.** Para \(0 \le a \le 1\), \(e^{-a} \le 1 - a + a^2/2\). Por quê: a diferença \(g(a) = 1 - a + a^2/2 - e^{-a}\) tem \(g(0) = 0\) e inclinação \(g'(a) = -1 + a + e^{-a}\), que é pelo menos 0 porque \(e^{-a} \ge 1 - a\) (a exponencial fica acima da reta tangente em 0, a convexidade da lição 12a). Então \(g\) nunca desce a partir de 0. Aplique isso com \(a = \eta v_{t,i}\), que está em \([0, 1]\) porque \(v_{t,i} \in [0, 1]\) e \(\eta < 1\) (é o que \(T > 2 \log d\) garante: \(\eta^2 = 2 \log(d)/T < 1\)). Como os pesos somam 1,

\[ \begin{aligned} \log \frac{Z_{t+1}}{Z_t} &\le \log \sum_i w_i^{(t)} \left( 1 - \eta v_{t,i} + \tfrac{\eta^2 v_{t,i}^2}{2} \right) \\ &= \log(1 - b), \\ b &= \sum_i w_i^{(t)} \left( \eta v_{t,i} - \tfrac{\eta^2 v_{t,i}^2}{2} \right). \end{aligned} \]
Tip: Cada fatia é trocada por uma quadrática que nunca é menor. O que sobra é o log de 1 menos \(b\), que é mais ou menos \(\eta\) vezes o seu custo.

Quanto maior o que está dentro, maior o log, e \(\sum_i w_i^{(t)} \cdot 1 = 1\) pôs o 1 em evidência. O nome novo, \(b\), é a média ponderada de \(\eta v - \eta^2 v^2/2\), mais ou menos \(\eta\) vezes o seu custo.

**Passo 3: \(\log(1 - b) \le -b\).** Isso vale para todo \(b < 1\), porque \(1 - b \le e^{-b}\) (o mesmo fato da reta tangente) e o \(\log\) é crescente. O nosso \(b\) é menor que 1, já que cada termo \(\eta v - \eta^2 v^2/2 \le \eta < 1\). Então

\[ \begin{aligned} \log \frac{Z_{t+1}}{Z_t} &\le -\eta \langle \mathbf w^{(t)}, \mathbf v_t \rangle + \tfrac{\eta^2}{2} \sum_i w_i^{(t)} v_{t,i}^2 \\ &\le -\eta \langle \mathbf w^{(t)}, \mathbf v_t \rangle + \tfrac{\eta^2}{2}. \end{aligned} \]
Tip: O logaritmo sumiu, porque \(\log(1-b)\) é no máximo \(-b\). Depois \(b\) é separado em dois, e cada custo ao quadrado é trocado por 1.

A primeira desigualdade separa \(-b\) nas duas partes. A segunda usa \(v_{t,i}^2 \le 1\) e pesos que somam 1. **Em toda rodada, o log do total cai pelo menos \(\eta\) vezes o que você pagou, menos um pequeno \(\eta^2/2\).** Naquela rodada 1 (você paga 0,5), o valor real e as três cotas dão \(-0.023705 \le -0.023696 \le -0.023417 \le -0.022841\).

```python
from math import exp, log

grid = [k / 1000 for k in range(1001)]
print(all(exp(-a) <= 1 - a + a * a / 2 for a in grid))
print(all(log(1 - b) <= -b for b in grid[:-1] + [-0.5, -3]))
print(round(1 - 1 + 1 / 2 - exp(-1), 3))
```

Ele imprime `True`, `True` e `0.132`: as duas desigualdades valem numa grade fina, e em \(a = 1\) a quadrática está 0,132 acima de \(e^{-1}\), então não é justa, mas nunca fica por baixo.

**Passo 4: some as rodadas.** Some o Passo 3 em \(t = 1, \dots, T\). O lado esquerdo é uma soma telescópica: \(\log(Z_2/Z_1) + \log(Z_3/Z_2) + \dots = \log Z_{T+1} - \log Z_1\). E \(Z_1 = d\), porque toda confiança bruta começa em 1. Então

\[ \log Z_{T+1} - \log d \le -\eta \sum_{t=1}^T \langle \mathbf w^{(t)}, \mathbf v_t \rangle + \frac{T \eta^2}{2}. \]
Tip: Somando todas as rodadas, o total caiu, em log, pelo menos \(\eta\) vezes tudo o que você pagou, menos \(T\eta^2/2\). As razões se cancelam em cadeia.

**Passo 5: o melhor especialista segura o total.** Desenrolando a atualização, a confiança bruta do especialista \(i\) depois de \(T\) rodadas é \(\tilde w_i^{(T+1)} = e^{-\eta \sum_t v_{t,i}}\). O total é pelo menos o maior termo dele, então

\[ \begin{aligned} \log Z_{T+1} &= \log \sum_i e^{-\eta \sum_t v_{t,i}} \\ &\ge \log \max_i e^{-\eta \sum_t v_{t,i}} \\ &= -\eta \min_i \sum_t v_{t,i}. \end{aligned} \]
Tip: O total é pelo menos o maior termo, que é o do especialista com o menor custo total.

O maior \(e^{-\eta c}\) é o do menor custo \(c\), e \(\log e^{-\eta c} = -\eta c\).

**Passo 6: aperte.** Os Passos 4 e 5 cercam \(\log Z_{T+1}\) dos dois lados:

\[ -\eta \min_i \sum_t v_{t,i} - \log d \le -\eta \sum_t \langle \mathbf w^{(t)}, \mathbf v_t \rangle + \frac{T \eta^2}{2}. \]
Tip: O piso que vem do melhor especialista, à esquerda, fica embaixo do teto que vem dos seus pagamentos, à direita.

Passe o seu custo para a esquerda e divida por \(\eta > 0\):

\[ \sum_t \langle \mathbf w^{(t)}, \mathbf v_t \rangle - \min_i \sum_t v_{t,i} \le \frac{\log d}{\eta} + \frac{\eta T}{2}. \]
Tip: O seu custo passou para a esquerda e tudo foi dividido por \(\eta\): o regret é no máximo “devagar demais” mais “exagerar na reação”.

Isso vale para todo \(\eta \in (0, 1)\). Com \(\eta = \sqrt{2 \log(d)/T}\), o primeiro termo é \(\log d \cdot \sqrt{T/(2 \log d)} = \sqrt{T \log(d)/2}\), o segundo é \(\frac T2 \sqrt{2 \log(d)/T} = \sqrt{T \log(d)/2}\), e juntos eles dão \(2\sqrt{T \log(d)/2} = \sqrt{2 \log(d)\, T}\). \(\blacksquare\)

E se \(T \le 2 \log d\)? Aí \(\sqrt{2 \log(d)\, T} \ge T\), e a cota vale de graça: cada rodada custa entre 0 e 1, então nenhum aprendiz consegue pagar mais que \(T\) acima de ninguém.

O próprio teorema rodando, contra o adversário que cobra os seus cinco favoritos:

```python
from math import exp, log, sqrt

d, T = 10, 2000
eta = sqrt(2 * log(d) / T)
trust, paid, totals = [1.0] * d, 0.0, [0.0] * d
for t in range(T):
    w = [wi / sum(trust) for wi in trust]
    top = sorted(range(d), key=lambda i: -w[i])[:d // 2]
    v = [1.0 if i in top else 0.0 for i in range(d)]
    paid += sum(wi * vi for wi, vi in zip(w, v))
    totals = [s + vi for s, vi in zip(totals, v)]
    trust = [wi * exp(-eta * vi) for wi, vi in zip(trust, v)]
print(round(paid - min(totals), 1),
      round(sqrt(2 * log(d) * T), 1))
```

Ele imprime `12.0 96.0`: o regret e a cota.

Os Passos 3 a 5, conferidos na mesma execução:

```python
from math import exp, log, sqrt

d, T = 10, 2000
eta = sqrt(2 * log(d) / T)
trust, ok, paid, totals = [1.0] * d, True, 0.0, [0.0] * d
for t in range(T):
    Z = sum(trust)
    w = [wi / Z for wi in trust]
    top = sorted(range(d), key=lambda i: -w[i])[:d // 2]
    v = [1.0 if i in top else 0.0 for i in range(d)]
    wv = sum(wi * vi for wi, vi in zip(w, v))
    trust = [wi * exp(-eta * vi) for wi, vi in zip(trust, v)]
    ok &= log(sum(trust) / Z) <= -eta * wv + eta ** 2 / 2
    paid += wv
    totals = [s + vi for s, vi in zip(totals, v)]
log_Z = log(sum(trust))
print(ok, round(log_Z - log(d), 2),
      round(-eta * paid + T * eta ** 2 / 2, 2))
print(round(log_Z, 2), round(-eta * min(totals), 2))
```

Ele imprime `True -47.99 -46.26` e `-45.68 -47.99`. O Passo 3 valeu em todas as rodadas; o total da soma telescópica, \(-47.99\), fica abaixo do lado direito do Passo 4, \(-46.26\); e \(\log Z_{T+1} = -45.68\) fica acima do piso do Passo 5.

E essa escolha de \(\eta\) de fato minimiza a cota de duas partes:

```python
from math import log, sqrt

d, T = 10, 2000
bound = lambda eta: log(d) / eta + eta * T / 2
etas = [k / 10_000 for k in range(1, 10_000)]
best = min(etas, key=bound)
print(best, round(bound(best), 2))
print(round(sqrt(2 * log(d) / T), 4),
      round(sqrt(2 * log(d) * T), 2))
```

Ele imprime `0.048 95.97` duas vezes.
:::

::: fold Dez especialistas contra um adversário que caça os seus favoritos
Aqui está a execução de dentro do programa do teorema. Em toda rodada o adversário (pode chamar de carrasco) cobra os cinco especialistas em que você mais confia. Veja os seus pesos subindo e descendo feito gangorra, sem o carrasco conseguir pegar você.

[[diagram:weights]]

E aqui são dois oponentes de uma vez: o carrasco e um adversário **constante**, com quem o especialista 1 nunca erra e os outros nove sempre erram. Três tamanhos de passo:

```python
from math import exp

def regret(eta, adversary, d=10, T=2000):
    w, paid, totals = [1 / d] * d, 0.0, [0.0] * d
    for t in range(T):
        v = adversary(w)
        paid += sum(wi * vi for wi, vi in zip(w, v))
        totals = [s + vi for s, vi in zip(totals, v)]
        w = [wi * exp(-eta * vi) for wi, vi in zip(w, v)]
        w = [wi / sum(w) for wi in w]
    return round(paid - min(totals), 1)

def punisher(w):
    top = sorted(range(10), key=lambda i: -w[i])[:5]
    return [float(i in top) for i in range(10)]

steady = lambda w: [0.0] + [1.0] * 9
for eta in (0.01, 0.048, 0.5):
    print(eta, regret(eta, punisher), regret(eta, steady))
```

Ele imprime `0.01 2.5 230.7`, `0.048 12.0 48.4` e `0.5 122.5 5.1`. Um \(\eta = 0.01\) tímido nem liga para o carrasco, mas leva centenas de rodadas para notar que o especialista 1 nunca erra. Um \(\eta = 0.5\) atrevido acha o especialista 1 na hora, mas dá um solavanco a cada cobrança. O 0,048 do teorema não ganha nenhuma das duas disputas e não perde feio em nenhuma. (Contra esses dois só, algo perto de 0,1 se sai bem melhor ainda. A cota tem que cobrir *todos* os adversários, e não dois.)
:::

## Dos especialistas de volta às regras de e-mail

Agora faça de cada regra um especialista: \(\mathcal H = \{h_1, \dots, h_d\}\), o especialista \(i\) aconselha \(h_i(x_t)\), e o custo dele, \(v_{t,i} = |h_i(x_t) - y_t|\), é 1 se ele errou. Você diz spam com o voto ponderado, \(p_t = \sum_i w_i^{(t)} h_i(x_t)\). Com pesos 0,5, 0,3 e 0,2 em três regras que dizem spam, ok e spam, você diz spam com probabilidade 0,7.

Falta conferir uma coisa. O seu erro esperado \(|p_t - y_t|\) é igual ao custo dos especialistas \(\langle \mathbf w^{(t)}, \mathbf v_t \rangle\) de que o teorema fala? É, sim: **como só existem dois rótulos, toda regra errada puxa o voto para o mesmo lado**, então a distância do seu voto até o rótulo é exatamente a parte da confiança que está nas regras erradas. Se aquela mensagem é ok, \(|0.7 - 0| = 0.7\), e as duas regras erradas têm \(0.5 + 0.2 = 0.7\). E \(\sum_t v_{t,i}\) é simplesmente a contagem de erros de \(h_i\). Então o teorema se aplica direto.

**Corolário (classes finitas).** Para \(\mathcal H\) finita e \(T > 2 \log |\mathcal H|\), o aprendiz do voto ponderado tem, em toda sequência,

::: formula
\[ \begin{aligned} &\part{mine}{\sum_{t=1}^T |p_t - y_t|} - \part{best}{\min_{h \in \mathcal H} \sum_{t=1}^T |h(x_t) - y_t|} \\ &\quad \le \part{bound}{\sqrt{2 \log(|\mathcal H|) \, T}}. \end{aligned} \]

```python
from math import exp, log, sqrt

week = [("1100", 0), ("0010", 0), ("1111", 1), ("0001", 1),
        ("0110", 1), ("0110", 0), ("0100", 0), ("1000", 0),
        ("0010", 0), ("1001", 1)]
d, T = 4, len(week)
eta = sqrt(2 * log(d) / T)
trust, paid, wrong = [1.0] * d, 0.0, [0] * d
for x, y in week:
    says = [int(b) for b in x]
    p = sum(t * s for t, s in zip(trust, says)) / sum(trust)
    paid += <<mine|abs(p - y)>>
    v = [abs(s - y) for s in says]
    wrong = [a + b for a, b in zip(wrong, v)]
    trust = [t * exp(-eta * c) for t, c in zip(trust, v)]
print(round(paid, 2), <<best|min(wrong)>>, round(<<bound|sqrt(2 * log(d) * T)>>, 2))
```

```text
3.39 1 5.27
```

- mine: Os seus erros esperados. As quatro regras são os quatro bits, então `says` é a própria mensagem.
  Here: 3,39 na semana, com newsletter e tudo.
- best: Os erros da melhor regra, olhando para trás.
  Here: \(h_N\), com 1.
- bound: O máximo que você pode ficar para trás, em qualquer semana de dez mensagens.
  Here: 5,27. Você está 2,39 atrás.
- all: **Com uma classe finita, os seus erros esperados passam os da melhor regra em no máximo \(\sqrt{2 \log(|\mathcal H|)\, T}\).**
  Here: 3,39 erros esperados onde o Halving errou 7.
:::

Aí está: a mesma semana que esvaziou a votação, e agora nada se esvazia. Nenhuma regra é jogada fora, ela só passa a falar mais baixo.

::: fold O passo dos dois rótulos, provado
\[ \begin{aligned} |p_t - y_t| &= \Big| \sum_i w_i^{(t)} \big( h_i(x_t) - y_t \big) \Big| \\ &= \sum_i w_i^{(t)} \big| h_i(x_t) - y_t \big| \\ &= \langle \mathbf w^{(t)}, \mathbf v_t \rangle. \end{aligned} \]
Tip: A distância do seu voto até o rótulo é igual à parte do peso nas regras erradas, porque todas as regras erradas puxam para o mesmo lado.

A primeira igualdade usa \(\sum_i w_i^{(t)} = 1\) para escrever \(y_t = \sum_i w_i^{(t)} y_t\). Para a segunda: se \(y_t = 1\), todo \(h_i(x_t) - y_t\) é 0 ou \(-1\), todos com o mesmo sinal; se \(y_t = 0\), todos são 0 ou \(+1\). O valor absoluto de uma soma de termos de mesmo sinal é a soma dos valores absolutos.

```python
import random

rng = random.Random(3)
for trial in range(10_000):
    d = rng.randint(1, 6)
    w = [rng.random() for _ in range(d)]
    w = [wi / sum(w) for wi in w]
    h = [rng.randint(0, 1) for _ in range(d)]
    y = rng.randint(0, 1)
    p = sum(wi * hi for wi, hi in zip(w, h))
    rhs = sum(wi * abs(hi - y) for wi, hi in zip(w, h))
    assert abs(abs(p - y) - rhs) < 1e-12
print("identity holds in 10,000 random checks")
```

Ele imprime `identity holds in 10,000 random checks`, ou seja, a identidade valeu em 10.000 testes ao acaso.
:::

### Mas a classe é infinita

::: guess
A classe do remetente malandro tem uma regra para cada endereço de remetente, e endereços não acabam, então \(\log |\mathcal H| = \infty\). A dimensão de Littlestone dela é 1. O Weighted-Majority ainda consegue ajudar?

- Não, ele precisa de uma lista finita de especialistas: A lista tem mesmo que ser finita. Mas quem disse que os especialistas têm que ser as regras?
+ Sim, com especialistas que a gente mesmo monta: Isso. Um time finito de imitadores, e um deles copia a regra que acabar sendo a melhor.
- Sim, guardando confiança só para os remetentes que já apareceram: Boa intuição para remetentes. A gente quer um jeito que sirva para qualquer classe de dimensão finita.
:::

O truque é este. O SOA, vendo mensagens que alguma regra \(h\) rotula, erra no máximo \(L = \mathrm{Ldim}(\mathcal H)\) vezes. Se você soubesse *em quais rodadas*, dava para reproduzir \(h\) exatamente: fazer o que o SOA manda, menos nessas rodadas, em que você faz o contrário, e depois, e aqui está a sacada, aprender com a sua própria resposta como se ela fosse o rótulo. Os rótulos de verdade nunca chegam até esse especialista. Você não sabe quais são as rodadas, então contrate um especialista para **cada** conjunto possível de no máximo \(L\) rodadas. Um deles chutou certo, e ele é uma cópia perfeita de \(h\) nas mensagens que de fato chegaram.

Qual é o tamanho desse time? Para o remetente malandro, \(L = 1\): em 10.000 rodadas, é um especialista para cada rodada em que desobedecer, mais um que nunca desobedece, 10.001 ao todo. No geral a contagem cresce como \(T^L\), um polinômio. E o Weighted-Majority só sente o *logaritmo* disso, cerca de \(L \log T\). Então uma classe infinita sai por um preço finito e modesto.

**Teorema (aprendizado online com regret).** Para toda classe \(\mathcal H\) e todo número de rodadas \(T\), existe um aprendiz online que prevê probabilidades \(p_t \in [0, 1]\) e satisfaz, para toda \(h \in \mathcal H\) e toda sequência,

::: formula
\[ \begin{aligned} &\part{mine}{\sum_{t=1}^T |p_t - y_t|} - \part{theirs}{\sum_{t=1}^T |h(x_t) - y_t|} \\ &\quad \le \part{bound}{\sqrt{2 \part{min}{\min\{\log |\mathcal H|, \; \mathrm{Ldim}(\mathcal H) \log(eT)\}} \, T}}. \end{aligned} \]

```python
from math import e, inf, log, sqrt

size, ldim, T = inf, 1, 10_000          # o remetente malandro
price = <<min|min(log(size), ldim * log(e * T))>>
print(round(price, 1), round(<<bound|sqrt(2 * price * T)>>, 1))
```

```text
10.2 451.9
```

- mine (no code): Os seus erros esperados.
- theirs (no code): Os erros de qualquer regra que você quiser, nas mesmas mensagens.
- min: São dois jeitos de montar o time, então fique com o mais barato: as próprias regras ou os imitadores.
  Here: as regras são infinitas, então os imitadores, \(1 \cdot \log(e \cdot 10{,}000) \approx 10.2\).
- bound: A raiz quadrada de sempre.
  Here: no máximo 451,9 erros esperados a mais que a melhor regra em 10.000 rodadas, menos de 5%.
- all: **Com uma moeda, toda classe de dimensão de Littlestone finita pode ser aprendida online em qualquer sequência, com um regret que cresce mais ou menos como \(\sqrt T\).**
:::

E não dá para fazer muito melhor:

**Teorema (a cota inferior).** Existe uma constante \(c > 0\) tal que, para toda classe \(\mathcal H\), todo \(T \ge \mathrm{Ldim}(\mathcal H)\) e todo aprendiz online, com moeda e tudo, há uma sequência de \(T\) rodadas em que o regret esperado do aprendiz é pelo menos \(c \sqrt{\mathrm{Ldim}(\mathcal H)\, T}\).

A gente enuncia sem provar (é um resultado de pesquisa). Ele fica abaixo do nosso teto só por um fator de cerca de \(\sqrt{\log T}\). Se \(\mathrm{Ldim}(\mathcal H)\) é infinita, vale o mesmo com qualquer profundidade até \(T\) no lugar dela, então o regret pode ser uma fração fixa de \(T\). Então a dimensão de Littlestone decide o aprendizado online com regra perfeita e sem ela, do mesmo jeito que a dimensão VC decidia o aprendizado em lote (*batch*).

::: /guess

::: fold Os imitadores em detalhe: o algoritmo, o lema e a contagem
```
Expert(i_1, ..., i_L), para as rodadas i_1 < ... < i_L:
  V_1 ← H
  for t = 1, 2, ..., T:
    receba x_t
    for r in {0, 1}: V_t^(r) ← {h in V_t : h(x_t) = r}
    guess ← argmax em r de Ldim(V_t^(r))   (empate: 0)
    if t é uma de i_1, ..., i_L: preveja 1 − guess
    else: preveja guess
    V_{t+1} ← V_t^(previsão)
```

Cada especialista só precisa das mensagens até ali, nunca dos rótulos, então ele consegue aconselhar em tempo real.

**Lema (algum especialista copia cada hipótese).** Seja \(\mathrm{Ldim}(\mathcal H) < \infty\) e fixe mensagens quaisquer \(x_1, \dots, x_T\). Para toda \(h \in \mathcal H\) existem \(L \le \mathrm{Ldim}(\mathcal H)\) e rodadas \(i_1 < \dots < i_L\) tais que \(\mathrm{Expert}(i_1, \dots, i_L)\) prevê \(h(x_t)\) em toda rodada \(t\).

*Prova.* Rode o SOA (com empate indo para 0, como no especialista; a cota de erros vale com qualquer das duas regras de desempate) na sequência \((x_1, h(x_1)), \dots, (x_T, h(x_T))\). Ela é realizável, rotulada por \(h\), então o SOA erra no máximo \(\mathrm{Ldim}(\mathcal H)\) vezes; seja \(L\) o número de erros e \(i_1, \dots, i_L\) as rodadas em que eles acontecem. Agora compare o SOA com \(\mathrm{Expert}(i_1, \dots, i_L)\), rodada por rodada. Suponha que os dois têm o mesmo espaço de versões no começo da rodada \(t\) (verdade em \(t = 1\)). Então eles calculam o mesmo `guess`. Numa rodada da lista, o `guess` do SOA estava errado, logo \(h(x_t) = 1 - \text{guess}\), que é o que o especialista prevê. Em qualquer outra rodada o `guess` do SOA estava certo, logo \(h(x_t) = \text{guess}\), que de novo é o que o especialista prevê. Nos dois casos o especialista prevê \(h(x_t)\), e os dois ficam com \(V_t^{(h(x_t))}\), então os espaços de versões também concordam na rodada \(t + 1\). Por indução, o especialista prevê \(h(x_t)\) em todas as rodadas. \(\blacksquare\)

Aqui está a coisa em \(\mathcal H_1\) com seis mensagens. A função `run` é o SOA quando recebe `labels` (ela anota onde o chute dela errou) e é o especialista quando recebe `flips`.

```python
from functools import lru_cache
from itertools import product

X = ["".join(b) for b in product("01", repeat=4)]
H = frozenset(tuple(int(x[k]) for x in X) for k in range(4))
part = lambda V, i, r: frozenset(h for h in V if h[i] == r)

@lru_cache(None)
def ldim(V):
    splits = [(part(V, i, 0), part(V, i, 1)) for i in range(16)]
    return -1 if not V else max([1 + min(map(ldim, s))
                                 for s in splits if all(s)],
                                default=0)

def run(xs, flips=(), labels=None):
    V, out = H, []
    for t, x in enumerate(xs, 1):
        i = X.index(x)
        guess = int(ldim(part(V, i, 1)) > ldim(part(V, i, 0)))
        flip = t in flips
        out.append(labels[t - 1] if labels else guess ^ flip)
        flips = flips if out[-1] == guess else (*flips, t)
        V = part(V, i, out[-1])
    return out, flips

xs = ["1100", "0011", "1010", "0110", "1111", "0001"]
for h in sorted(H):
    labels = [h[X.index(x)] for x in xs]
    flips = run(xs, labels=labels)[1]
    print(flips, run(xs, flips)[0] == labels)
```

Ele imprime `(1, 3) True`, `(1,) True`, `(3,) True` e `() True`: as quatro regras precisam inverter nas rodadas 1 e 3, na 1, na 3 e em nenhuma, nunca mais que \(\mathrm{Ldim}(\mathcal H_1) = 2\) vezes, e cada especialista copia a sua regra exatamente.

Agora a contagem. Há um especialista para cada conjunto de no máximo \(L = \mathrm{Ldim}(\mathcal H)\) rodadas entre as \(T\):

::: formula
\[ \part{d}{d} = \part{sum}{\sum_{k=0}^{L} \part{choose}{\binom{T}{k}}} \le \part{poly}{\left( \frac{eT}{L} \right)^L} \quad (1 \le L \le T). \]

```python
from math import comb, e

T, L = 10_000, 1
d = <<d|experts>> = <<sum|sum(<<choose|comb(T, k)>> for k in range(L + 1))>>
print(experts, round(<<poly|(e * T / L) ** L>>))
```

```text
10001 27183
```

- choose: \(\binom{T}{k}\), “\(T\) escolhe \(k\)”, conta de quantos jeitos dá para escolher \(k\) rodadas entre \(T\).
  Here: 1 jeito de não escolher nenhuma, 10.000 jeitos de escolher uma.
- sum: Todos os conjuntos de tamanho 0, 1, até \(L\).
  Here: \(1 + 10{,}000\).
- poly: O teto polinomial do lema de Sauer, da lição 6b, com \(T\) no lugar de \(m\) e \(L\) no lugar de \(d\).
  Here: \(e \cdot 10{,}000\).
- d: O número de especialistas.
  Here: 10.001.
- all: **O time cresce como \(T^L\), e não como \(2^T\).**
:::

Logo \(\log d \le L \log(eT/L) \le L \log(eT)\). Rode o Weighted-Majority sobre esses especialistas. Para qualquer \(h \in \mathcal H\), o lema entrega um especialista que copia \(h\) nas mensagens que chegaram, então o melhor especialista errou no máximo tanto quanto \(h\), e o regret contra o melhor especialista limita o regret contra \(h\): \(\sqrt{2 L \log(eT)\, T}\). Numa classe finita, você também pode usar as próprias regras, escolhendo o time que sair mais barato. Três casos pequenos: se \(T \le 2 \log d\) ou \(L > T\), a cota é pelo menos \(T\) e vale de graça, e se \(L = 0\) todas as regras da classe se comportam igual, então copiar essa regra não custa nada.

```python
from math import comb, e, log, sqrt

T, L = 10_000, 1
experts = sum(comb(T, k) for k in range(L + 1))
regret = sqrt(2 * log(experts) * T)
print(round(regret, 1), round(regret / T, 4))
print(round(sqrt(2 * L * log(e * T) * T), 1))
```

Ele imprime `429.2 0.0429` (com a contagem exata de especialistas) e `451.9` (a forma um pouco mais folgada do teorema).
:::

## Conserte o bug: certifique três semanas de e-mail

A newsletter já pode voltar. O pessoal de operações só coloca um filtro no ar com um regret **provado**, dentro de um orçamento, para uma semana que ninguém viu ainda. Dar a sorte de ir bem numa semana contra um adversário preguiçoso não vale nada.

[[lab-act2]]

## O que você ganhou, e uma mesa vazia

::: recap
- Uma mensagem com dois rótulos esvazia o espaço de versões. Sem uma regra perfeita, dê nota a si mesmo pelo **regret**: os seus erros menos os da melhor regra.
- Um aprendiz determinístico pode ser forçado a um regret de \(T/2\). Uma moeda que o adversário não consegue ler acaba com a pontaria dele.
- O **Weighted-Majority** guarda uma confiança em cada especialista e corta essa confiança a cada erro. A confiança total fica espremida entre os seus pagamentos e o histórico do melhor especialista, então o regret esperado dele é no máximo \(\sqrt{2 \log(d)\, T}\).
- Com imitadores montados a partir do SOA, toda classe de dimensão de Littlestone finita tem regret sublinear.
:::

Agora o filtro aguenta o tranco, com uma promessa escrita antes de cada semana começar. Aí cai outro problema na sua mesa. O time que rotula as mensagens pediu demissão, todo mundo, no mesmo dia. Continuam chegando milhares de mensagens e nenhuma tem rótulo: nem spam, nem ok, nada para contar erros. E a empresa ainda quer o e-mail separado por tipo, newsletter com newsletter, nota fiscal com nota fiscal, sejam quais forem os tipos. Todos os aprendizes deste curso até aqui precisaram de rótulos. O que se faz sem nenhum? Essa é a próxima lição.

## Ainda com fôlego?

O Weighted-Majority precisa de uma lista de especialistas, e aqueles imitadores não servem para filtrar milhões de mensagens por dia. Aqui vão dois aprendizes que guardam um vetor de números só. Nada daqui é necessário para seguir em frente.

### Passos de gradiente que sobrevivem a um mentiroso

Na [lição 14a](../../14a-gradient-descent/3-page/3-page.html) você desceu a ladeira dando passos contra um subgradiente, em exemplos novos sorteados ao acaso. E se os exemplos não são ao acaso, e quem escolhe já viu os seus pesos?

O jogo novo se chama **otimização convexa online**. Temos uma classe \(\mathcal H \subseteq \mathbb R^n\) de vetores de pesos que é um conjunto convexo (\(n\) conta coordenadas, porque \(d\) já conta especialistas), um domínio \(Z\) de exemplos e uma perda \(\ell : \mathcal H \times Z \to \mathbb R\) com \(\ell(\cdot, z)\) convexa para todo \(z\). Em cada rodada \(t = 1, \dots, T\), você anuncia \(\mathbf w^{(t)} \in \mathcal H\), o outro lado responde com \(z_t \in Z\), e você paga \(\ell(\mathbf w^{(t)}, z_t)\). O regret é medido contra um vetor fixo \(\mathbf w^\star\):

::: formula
\[ \begin{aligned} \mathrm{Regret}_A(\mathbf w^\star, T) &= \part{mine}{\sum_{t=1}^T \ell(\mathbf w^{(t)}, z_t)} - \part{fixed}{\sum_{t=1}^T \ell(\mathbf w^\star, z_t)}, \\ \mathrm{Regret}_A(\mathcal H, T) &= \part{sup}{\sup_{\mathbf w^\star \in \mathcal H}} \mathrm{Regret}_A(\mathbf w^\star, T). \end{aligned} \]

```python
loss = lambda w, z: abs(w - z)
ws, zs = [0.0, 0.5, -0.5], [1.0, -1.0, 1.0]
mine = <<mine|sum(loss(w, z) for w, z in zip(ws, zs))>>
fixed = lambda u: <<fixed|sum(loss(u, z) for z in zs)>>
grid = [k / 10 - 1 for k in range(21)]
print(mine, <<sup|max(mine - fixed(u) for u in grid)>>)
```

```text
4.0 2.0
```

- mine: As suas perdas, cada uma com o vetor que você tinha naquela rodada.
  Here: \(1 + 1.5 + 1.5 = 4\).
- fixed: As perdas de um vetor que fica parado o jogo inteiro.
  Here: o melhor é \(u = 1\), que paga 2.
- sup: Compare com o vetor fixo mais duro para você, o melhor olhando para trás.
  Here: \(4 - 2 = 2\).
- all: **O seu regret é quanto você pagou a mais que o melhor vetor único que você poderia ter mantido o tempo todo.**
:::

O aprendiz é o **gradiente descendente online** (*Online Gradient Descent*): o gradiente descendente com projeção da lição 14b, rodado nas perdas conforme elas chegam. Um **subgradiente** \(\mathbf v\) de uma \(f\) convexa em \(\mathbf w\) é a inclinação de um plano de apoio, \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \mathbf v \rangle\) para todo \(\mathbf u\), e uma \(f\) convexa é **\(\rho\)-Lipschitz** exatamente quando tem subgradientes de norma no máximo \(\rho\) em toda parte.

```
OnlineGradientDescent(η):
  w^(1) ← 0
  for t = 1, 2, ..., T:
    preveja w^(t)
    receba z_t; seja f_t(w) = ℓ(w, z_t)
    escolha um subgradiente v_t de f_t em w^(t)
    w^(t+½) ← w^(t) − η v_t
    w^(t+1) ← o ponto de H mais próximo de w^(t+½)
```

Dê o passo contra o subgradiente, e se ele cair fora de \(\mathcal H\), volte para o ponto mais próximo lá dentro. (Supomos que \(\mathcal H\) é fechado, para existir um ponto mais próximo, e que ele contém \(\mathbf 0\), de onde a gente começa.)

[[diagram:ogd]]

**Teorema (regret do gradiente descendente online).** Para todo \(\mathbf w^\star \in \mathcal H\),

\[ \mathrm{Regret}_A(\mathbf w^\star, T) \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2. \]
Tip: O seu regret contra um vetor fixo é no máximo um preço pela distância dele até o começo, mais um preço pelo comprimento dos seus passos.

**Corolário (dois tamanhos de passo).** Suponha que toda perda \(\ell(\cdot, z)\) é convexa e \(\rho\)-Lipschitz para todos os pesos em \(\mathbb R^n\), e que você conhece \(T\). Com \(\eta = 1/\sqrt T\),

\[ \mathrm{Regret}_A(\mathbf w^\star, T) \le \tfrac12 \left( \|\mathbf w^\star\|^2 + \rho^2 \right) \sqrt T. \]
Tip: Com passos de tamanho um sobre raiz de T, o regret contra qualquer vetor fixo cresce como a raiz quadrada de T.

Se, além disso, todo vetor de \(\mathcal H\) tem norma no máximo \(B\) (está na bola de raio \(B\)), então com \(\eta = B/(\rho \sqrt T)\),

\[ \mathrm{Regret}_A(\mathcal H, T) \le B \rho \sqrt T. \]
Tip: Numa bola de raio B, com perdas nunca mais inclinadas que rho e o tamanho de passo certo para isso, você fica no máximo B vezes rho vezes raiz de T atrás do melhor vetor fixo.

\(\rho\)-Lipschitz quer dizer, como na lição 14a, que a inclinação nunca passa de \(\rho\), e então nenhum subgradiente é mais comprido que \(\rho\). É daqui que saem as duas metades dessa última cota:

::: formula
\[ \part{regret}{\mathrm{Regret}_A(\mathcal H, T)} \le \part{start}{\frac{B^2}{2\eta}} + \part{steps}{\frac{\eta}{2} \, T \rho^2}. \]

```python
from math import sqrt

B, rho, T = 1.0, 1.0, 10_000
eta = B / (rho * sqrt(T))
start = <<start|B ** 2 / (2 * eta)>>
steps = <<steps|eta / 2 * T * rho ** 2>>
print(start, steps, <<regret|start + steps>>)
```

```text
50.0 50.0 100.0
```

- start: O preço da distância entre o ponto de partida, \(\mathbf 0\), e o vetor com que você é comparado, no máximo \(B\).
  Here: \(B = 1\) e \(\eta = 0.01\), então 50.
- steps: O preço dos comprimentos dos seus passos, cada um no máximo \(\rho\).
  Here: 10.000 passos de comprimento no máximo 1, então 50.
- regret: Os dois somados dão um teto para o regret.
  Here: no máximo 100, um centésimo de perda por rodada.
- all: **Se os vetores ficam na bola de raio \(B\), as perdas são convexas e \(\rho\)-Lipschitz, e \(\eta = B/(\rho\sqrt T)\), você fica a no máximo \(B\rho\sqrt T\) do melhor vetor fixo.**
:::

Essa é a cota que o gradiente descendente tinha na lição 14a, agora sem distribuição nenhuma. A prova é o lema do passo da lição 14a: aquele lema nunca perguntou de onde vinham os \(\mathbf v_t\), então um mentiroso pode muito bem fornecê-los.

::: fold A prova, rodada por rodada
*Prova.* Fixe \(\mathbf w^\star \in \mathcal H\). Acompanhe o quadrado da distância até ele, e veja quanto uma rodada muda esse valor. Some e subtraia o meio passo:

\[ \begin{aligned} &\|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \\ &\quad = \Big( \|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t+\frac12)} - \mathbf w^\star\|^2 \Big) \\ &\qquad + \Big( \|\mathbf w^{(t+\frac12)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \Big). \end{aligned} \]
Tip: Quanto uma rodada mudou o quadrado da sua distância até o alvo, separado em projeção e passo.

O primeiro parêntese é no máximo 0 pelo lema da projeção da lição 14b (projetar num conjunto convexo nunca leva você para mais longe de nenhum ponto do conjunto), já que \(\mathbf w^\star \in \mathcal H\). Para o segundo, \(\mathbf w^{(t+\frac12)} = \mathbf w^{(t)} - \eta \mathbf v_t\), e expandir \(\|\mathbf a - \eta\mathbf v\|^2 = \|\mathbf a\|^2 - 2\eta\langle \mathbf a, \mathbf v \rangle + \eta^2\|\mathbf v\|^2\) com \(\mathbf a = \mathbf w^{(t)} - \mathbf w^\star\) dá \(-2\eta \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle + \eta^2 \|\mathbf v_t\|^2\). Por fim, a desigualdade do subgradiente em \(\mathbf w^{(t)}\) com \(\mathbf u = \mathbf w^\star\) diz que \(f_t(\mathbf w^\star) \ge f_t(\mathbf w^{(t)}) + \langle \mathbf w^\star - \mathbf w^{(t)}, \mathbf v_t \rangle\), ou seja, \(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \ge f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star)\). Juntando tudo:

\[ \begin{aligned} &\|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \\ &\quad \le -2\eta \big( f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star) \big) + \eta^2 \|\mathbf v_t\|^2. \end{aligned} \]
Tip: A projeção nunca aumenta a distância, e a desigualdade da inclinação transforma o passo no regret desta rodada, mais o quadrado do comprimento do passo.

Então toda rodada ou deixa você mais perto de \(\mathbf w^\star\), ou o regret dela vai para a conta do tamanho do passo. Some em \(t = 1, \dots, T\). O lado esquerdo é uma soma telescópica que dá \(\|\mathbf w^{(T+1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(1)} - \mathbf w^\star\|^2\). Com \(\mathbf w^{(1)} = \mathbf 0\), passando os termos de lado e dividindo por \(2\eta\):

\[ \begin{aligned} &\sum_{t=1}^T \big( f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star) \big) \\ &\quad \le \frac{\|\mathbf w^\star\|^2 - \|\mathbf w^{(T+1)} - \mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2 \\ &\quad \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2. \end{aligned} \]
Tip: Somando todas as rodadas, as distâncias se cancelam em cadeia e sobra a primeira menos a última. Largar a última só faz o teto subir.

O lado esquerdo é o regret, porque \(f_t(\mathbf w) = \ell(\mathbf w, z_t)\), e largar o quadrado da distância que está sendo subtraído só aumenta o lado direito. Essa é a primeira cota. Se cada \(\|\mathbf v_t\| \le \rho\), a soma é no máximo \(T\rho^2\): com \(\eta = 1/\sqrt T\) a cota é \(\frac{\sqrt T}{2}\|\mathbf w^\star\|^2 + \frac{\sqrt T}{2}\rho^2\), e com \(\|\mathbf w^\star\| \le B\) e \(\eta = B/(\rho\sqrt T)\) ela é \(\frac{B\rho\sqrt T}{2} + \frac{B\rho\sqrt T}{2} = B\rho\sqrt T\). \(\blacksquare\)

Um duelo numa dimensão só: \(\mathcal H = [-1, 1]\), a perda \(|w - z|\) (convexa e 1-Lipschitz em \(w\)) e um adversário que sempre escolhe a ponta do intervalo mais longe de você.

```python
from math import sqrt

B, rho, T = 1.0, 1.0, 10_000
eta = B / (rho * sqrt(T))
w, paid, zs = 0.0, 0.0, []
for t in range(T):
    z = -1.0 if w > 0 else 1.0
    paid += abs(w - z)
    v = 1.0 if w > z else -1.0
    w = max(-B, min(B, w - eta * v))
    zs.append(z)
grid = [k / 100 - 1 for k in range(201)]
best = min(sum(abs(u - z) for z in zs) for u in grid)
print(round(paid, 1), round(best, 1), round(paid - best, 1),
      B * rho * sqrt(T))
```

Ele imprime `10050.0 10000.0 50.0 100.0`: você paga 10.050, o melhor ponto fixo paga 10.000, e o regret de 50 cabe dentro dos 100 prometidos. A linha `w = max(-B, min(B, w - eta * v))` é o meio passo e a projeção de uma vez só. E a desigualdade de cada rodada, conferida contra \(w^\star = 0.5\):

```python
from math import sqrt

B, T, w_star = 1.0, 10_000, 0.5
eta = B / sqrt(T)
w, ok, total = 0.0, True, 0.0
for t in range(T):
    z = -1.0 if w > 0 else 1.0
    v = 1.0 if w > z else -1.0
    w_next = max(-B, min(B, w - eta * v))
    drop = (w_next - w_star) ** 2 - (w - w_star) ** 2
    gap = abs(w - z) - abs(w_star - z)
    ok &= drop <= -2 * eta * gap + eta ** 2 * v * v + 1e-12
    total += gap
    w = w_next
print(ok, round(total, 1), round(w_star ** 2 / (2 * eta)
                                 + eta * T / 2, 1))
```

Ele imprime `True 50.0 62.5`: a desigualdade valeu nas 10.000 rodadas, e o regret de 50 contra \(w^\star = 0.5\) fica abaixo da primeira cota, \(12.5 + 50 = 62.5\).
:::

### O Perceptron está de volta

As lições 9a e 15a deram a você um filtro que é um semiespaço: um vetor de pesos \(\mathbf w\) sobre contagens de palavras, spam quando o score \(\langle \mathbf w, \mathbf x \rangle\) é positivo. Os rótulos passam a ser \(y \in \{-1, +1\}\), como naquela época, com \(+1\) para spam. Ele sobrevive a um adversário?

Não sem ajuda. Em duas dimensões ou mais, os semiespaços escondem os limiares dentro deles: pegue mensagens \((s, 1, 0, \dots, 0)\) com um score \(s\), e pesos \((-1, a, 0, \dots, 0)\). Então \(\langle \mathbf w, \mathbf x \rangle = a - s\), positivo quando \(s < a\), que é um limiar sobre \(s\). O adversário faz uma busca binária, a dimensão de Littlestone é infinita, e todo aprendiz determinístico pode ser forçado a errar em todas as rodadas.

Então suponha algo mais: uma **margem**. Se algum \(\mathbf w^\star\) dá \(y_t \langle \mathbf w^\star, \mathbf x_t \rangle \ge 1\) a toda mensagem, todas ficam a pelo menos \(1/\|\mathbf w^\star\|\) da fronteira dele. Se, além disso, nenhuma mensagem tem comprimento maior que \(R\), ninguém consegue fazer busca binária para sempre.

O gradiente descendente online quer perdas convexas, e contar erros não é uma. A resposta da lição 12b foi uma **perda substituta convexa**: a **perda hinge** \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\) é convexa e nunca fica abaixo da perda 0-1. E aqui vem um lance bonito. A cota do gradiente descendente online vale para *qualquer* sequência de perdas convexas, então a gente pode escolher cada uma depois de ver o nosso próprio vetor:

::: formula
\[ f_t(\mathbf w) = \begin{cases} \part{hinge}{\max\{0, 1 - y_t \langle \mathbf w, \mathbf x_t \rangle\}} & \text{se } \part{wrong}{y_t \langle \mathbf w^{(t)}, \mathbf x_t \rangle \le 0}, \\ \part{zero}{0} & \text{caso contrário.} \end{cases} \]

```python
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
w_t, x, y = (0.4, 0.0), (-1.0, 0.0), 1
if <<wrong|y * dot(w_t, x) <= 0>>:
    f = lambda w: <<hinge|max(0, 1 - y * dot(w, x))>>
else:
    f = lambda w: <<zero|0>>
print(f(w_t))
```

```text
1.4
```

- wrong: O teste olha o vetor que você tem *agora*: esta rodada foi um erro?
  Here: é spam com score \(-0.4\), então sim.
- hinge: Numa rodada com erro, a cobrança é a perda hinge.
  Here: no seu vetor ela vale 1,4, pelo menos 1.
- zero: Numa rodada certa, não se cobra nada.
- all: **A perda hinge só é cobrada nas rodadas em que o filtro errou.** Os dois casos são convexos, e \(f_t(\mathbf w^{(t)})\) é pelo menos 1 num erro e 0 nas outras rodadas, então nunca fica abaixo da sua contagem de erros.
:::

[[diagram:surrogate]]

Agora rode o gradiente descendente online nessas perdas, com \(\mathcal H = \mathbb R^n\) (não há o que projetar). Numa rodada certa \(f_t\) é zero, então \(\mathbf v_t = \mathbf 0\). Numa rodada com erro a perda hinge é pelo menos 1 em \(\mathbf w^{(t)}\), então o max está no trecho linear, cujo gradiente é \(-y_t \mathbf x_t\). A atualização fica

\[ \mathbf w^{(t+1)} = \begin{cases} \mathbf w^{(t)} + \eta\, y_t \mathbf x_t & \text{se } y_t \langle \mathbf w^{(t)}, \mathbf x_t \rangle \le 0, \\ \mathbf w^{(t)} & \text{caso contrário.} \end{cases} \]
Tip: Num erro, some a mensagem aos pesos, com o sinal do rótulo dela e escalada pelo tamanho do passo. Fora isso, não mude nada.

Num erro, some a mensagem aos pesos, com o sinal do rótulo. Isso é o Perceptron da lição 9a, com um tamanho de passo.

O tamanho do passo faz diferença? Chame de \(\mathcal M\) o conjunto das rodadas com atualização. Os pesos começam em \(\mathbf 0\), então são uma soma das atualizações passadas, e a previsão na rodada \(t\) é

::: formula
\[ \part{pred}{\operatorname{sign}\langle \mathbf w^{(t)}, \mathbf x_t \rangle} = \operatorname{sign}\Big( \part{eta}{\eta} \part{past}{\sum_{i \in \mathcal M,\, i < t}} \part{vote}{y_i \langle \mathbf x_i, \mathbf x_t \rangle} \Big). \]

```python
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
M = [((1.0, 0.0), 1), ((0.5, 0.5), -1)]     # erros passados
x, eta = (0.2, 0.9), 1.0
total = <<past|sum(<<vote|y * dot(xi, x)>> for xi, y in M)>>
print(<<pred|1 if <<eta|eta>> * total > 0 else -1>>)
```

```text
-1
```

- vote: Um erro passado: o quanto aquela mensagem se parece com a nova, com o sinal do rótulo dela.
  Here: \(0.2\) e \(-0.55\).
- past: Some os votos de todas as rodadas com erro anteriores.
  Here: \(-0.35\).
- eta: O tamanho do passo multiplica todos os votos pelo mesmo número positivo.
- pred: O sinal do total (\(+1\) se positivo, \(-1\) caso contrário).
  Here: ok.
- all: **A previsão é uma votação dos erros passados, e \(\eta > 0\) não muda quem ganha.**
:::

Então as rodadas com erro são as mesmas para todo \(\eta > 0\), e tanto faz, então a gente usa \(\eta = 1\). Esse é o **Perceptron** online.

**Teorema (cota de erros do Perceptron online).** Rode o Perceptron numa sequência qualquer \((\mathbf x_1, y_1), \dots, (\mathbf x_T, y_T)\), seja \(R = \max_t \|\mathbf x_t\|\), e sejam \(\mathcal M\) as rodadas em que ele atualiza. Então, para todo \(\mathbf w^\star\),

\[ \begin{aligned} |\mathcal M| &\le \sum_{t \in \mathcal M} [1 - y_t\langle \mathbf w^\star, \mathbf x_t \rangle]_+ \\ &\quad + R\|\mathbf w^\star\| \sqrt{\sum_{t \in \mathcal M} [1 - y_t\langle \mathbf w^\star, \mathbf x_t \rangle]_+} \\ &\quad + R^2\|\mathbf w^\star\|^2. \end{aligned} \]
Tip: Os erros são no máximo o déficit do vetor de comparação, mais um termo misto, mais (comprimento da mensagem vezes comprimento do vetor de comparação) ao quadrado.

Em particular, se \(y_t \langle \mathbf w^\star, \mathbf x_t \rangle \ge 1\) para todo \(t\), então \(|\mathcal M| \le R^2 \|\mathbf w^\star\|^2\).

Aqui \([a]_+ = \max\{0, a\}\), então cada termo da soma é a perda hinge de \(\mathbf w^\star\) naquela rodada: é o **déficit** dele, que vale 0 quando ele alcança a margem. Chame a soma de \(C\).

::: formula
\[ \part{count}{|\mathcal M|} \le \part{short}{C} + \part{fix}{R\|\mathbf w^\star\| \sqrt{C}} + \part{margin}{R^2\|\mathbf w^\star\|^2}. \]

```python
from math import sqrt

R, norm, C = 1.0, 6.0, 30.0
short = <<short|C>>
fix = <<fix|R * norm * sqrt(C)>>
margin = <<margin|R ** 2 * norm ** 2>>
print(round(fix, 1), <<count|round(short + fix + margin, 1)>>)
```

```text
32.9 98.9
```

- short: O déficit do próprio \(\mathbf w^\star\), somado nas suas rodadas com erro.
  Here: 30.
- margin: O \((RB)^2\) da lição 9a: o tamanho das mensagens vezes o tamanho do vetor de comparação, ao quadrado.
  Here: 36.
- fix: Uma correção que mistura os dois.
  Here: 32,9.
- count: Os seus erros ficam abaixo da soma.
  Here: no máximo 98,9, ou seja, no máximo 98.
- all: **Os erros do Perceptron são no máximo o déficit do vetor de comparação, mais uma correção, mais \((R\|\mathbf w^\star\|)^2\). Com margem em todas as mensagens só sobra o último termo, em qualquer ordem que o adversário mande as mensagens.**
:::

::: fold A prova: a cota do regret, e depois uma parábola
*Prova.* Aplique a primeira cota do gradiente descendente online às perdas substitutas \(f_t\), com \(\mathbf v_t = -y_t\mathbf x_t\) nas rodadas com atualização e \(\mathbf 0\) nas outras:

\[ \sum_{t=1}^T f_t(\mathbf w^{(t)}) - \sum_{t=1}^T f_t(\mathbf w^\star) \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2. \]
Tip: A primeira cota do gradiente descendente, aplicada às perdas substitutas.

São três substituições. Primeira: \(f_t(\mathbf w^{(t)}) \ge 1\) em cada rodada com atualização e 0 nas outras, então a primeira soma é pelo menos \(|\mathcal M|\). Segunda: \(f_t(\mathbf w^\star)\) é o déficit (a perda hinge) nas rodadas com atualização e 0 nas outras, então a segunda soma é \(C\). Terceira: \(\|\mathbf v_t\|^2 = \|\mathbf x_t\|^2 \le R^2\) nas rodadas com atualização e 0 nas outras, então a última soma é no máximo \(|\mathcal M| R^2\). Logo, para todo \(\eta > 0\),

\[ |\mathcal M| - C \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} |\mathcal M| R^2. \]
Tip: Três substituições transformaram a cota de regret numa afirmação sobre o número de rodadas com erro.

A execução, e portanto \(|\mathcal M|\), é a mesma para todo \(\eta\), então a gente pode escolher \(\eta\) depois do fato (se \(|\mathcal M| = 0\), não há o que provar). A escolha \(\eta = \|\mathbf w^\star\|/(R\sqrt{|\mathcal M|})\) faz os dois termos valerem \(\frac12 R\|\mathbf w^\star\|\sqrt{|\mathcal M|}\), então

\[ |\mathcal M| - R\|\mathbf w^\star\| \sqrt{|\mathcal M|} - C \le 0. \]
Tip: Com o melhor tamanho de passo escolhido depois, os erros menos um termo com raiz quadrada menos o déficit não podem dar positivo.

Agora isole \(|\mathcal M|\). Escreva \(x = |\mathcal M|\), \(b = R\|\mathbf w^\star\|\), \(c = C\), todos não negativos, de modo que \(x - b\sqrt x - c \le 0\). Faça \(y = \sqrt x\): então \(y^2 - by - c \le 0\), e uma parábola com a boca para cima só é no máximo 0 entre as raízes, logo \(y \le \frac{b + \sqrt{b^2 + 4c}}{2}\). Elevando ao quadrado, \(x \le \frac{2b^2 + 4c + 2b\sqrt{b^2 + 4c}}{4} = \frac{b^2}{2} + c + \frac b2 \sqrt{b^2 + 4c}\). Por fim, \(\sqrt{b^2 + 4c} \le b + 2\sqrt c\) (eleve os dois lados ao quadrado: \(b^2 + 4c \le b^2 + 4b\sqrt c + 4c\)), logo \(x \le \frac{b^2}{2} + c + \frac{b^2}{2} + b\sqrt c = c + b^2 + b\sqrt c\). Se \(\mathbf w^\star\) tem margem em todas as mensagens, \(c = 0\) e \(x \le b^2 = R^2\|\mathbf w^\star\|^2\). \(\blacksquare\)

O último passo com números ao acaso: o maior \(x\) com \(x - b\sqrt x - c \le 0\) é o quadrado da raiz da direita.

```python
import random
from math import sqrt

rng = random.Random(5)
for trial in range(10_000):
    b, c = rng.uniform(0, 10), rng.uniform(0, 10)
    root = ((b + sqrt(b * b + 4 * c)) / 2) ** 2
    assert abs(root - b * sqrt(root) - c) < 1e-9
    assert root <= c + b * b + b * sqrt(c) + 1e-9
print("x <= c + b^2 + b*sqrt(c) in 10,000 random checks")
```

Ele imprime `x <= c + b^2 + b*sqrt(c) in 10,000 random checks`, ou seja, a desigualdade valeu em 10.000 testes ao acaso.
:::

É a margem que faz aqui o papel da realizabilidade. Um semiespaço que rotula certo todas as mensagens, mas só por um fio de cabelo, ainda deixa o Perceptron sujeito a uma montanha de erros.

[[lab-act3]]

::: fold Três execuções: o tamanho do passo, um déficit e um adversário
O tamanho do passo, em 200 mensagens ao acaso. O `assert` confere em toda rodada que o score é igual à votação dos erros passados.

```python
import random

dot = lambda a, b: sum(ai * bi for ai, bi in zip(a, b))
sign = lambda s: 1 if s > 0 else -1
for eta in (1.0, 0.01):
    rng, w, M, signs = random.Random(8), [0.0] * 3, [], []
    for t in range(200):
        x = [rng.uniform(-1, 1) for _ in range(3)]
        y = sign(x[0] - x[1] + 0.3 * x[2])
        dual = eta * sum(yi * dot(xi, x) for xi, yi in M)
        assert abs(dot(w, x) - dual) < 1e-9
        signs.append(sign(dot(w, x)))
        if y * dot(w, x) <= 0:
            M.append((x, y))
            w = [wi + eta * y * xi for wi, xi in zip(w, x)]
    print(eta, len(M), sum(signs))
```

Ele imprime `1.0 19 -2` e `0.01 19 -2`: as mesmas 19 atualizações e previsões idênticas.

O teorema inteiro numa execução sem margem prometida. Os rótulos vêm de \(\mathbf u = (0.6, 0.8)\) e o vetor de comparação é \(\mathbf w^\star = \mathbf u / 0.1\), de norma 10:

```python
import random
from math import hypot, sqrt

rng, gamma, u = random.Random(2), 0.1, (0.6, 0.8)
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
w_star = (u[0] / gamma, u[1] / gamma)
w, M, R, hinge = (0.0, 0.0), 0, 0.0, 0.0
while M < 40:
    x = (rng.uniform(-1, 1), rng.uniform(-1, 1))
    y = 1 if dot(u, x) > 0 else -1
    if y * dot(w, x) <= 0:
        M, R = M + 1, max(R, hypot(*x))
        hinge += max(0.0, 1 - y * dot(w_star, x))
        w = (w[0] + y * x[0], w[1] + y * x[1])
norm = hypot(*w_star)
b, c = R * norm, hinge
print(M, round(c, 1), round(M - b * sqrt(M) - c, 1))
print(round(c + b * sqrt(c) + b * b, 1))
```

Ele imprime `40 22.0 -66.3` e `261.9`: depois de 40 erros o déficit é 22,0, a quantidade \(|\mathcal M| - R\|\mathbf w^\star\|\sqrt{|\mathcal M|} - C\) é negativa, como a prova exige, e a cota fica muito acima de 40. (Aqui \(R\) é a mensagem mais comprida entre as das rodadas com atualização, que é tudo o que a prova usa.)

E um adversário que sempre manda a mensagem que você erra mais feio, entre 5.000 que \(\mathbf u\) separa com margem \(\gamma = 0.1\) (todo \(|\langle \mathbf u, \mathbf x \rangle| \ge 0.1\), \(\|\mathbf x\| \le 1\)):

```python
import random
from math import hypot

rng, gamma, u = random.Random(2), 0.1, (0.6, 0.8)
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
pool = []
while len(pool) < 5000:
    x = (rng.uniform(-1, 1), rng.uniform(-1, 1))
    if hypot(*x) <= 1 and abs(dot(u, x)) >= gamma:
        pool.append((x, 1 if dot(u, x) > 0 else -1))

def perceptron(eta):
    w, M = (0.0, 0.0), 0
    while True:
        bad = [(y * dot(w, x), x, y) for x, y in pool
               if y * dot(w, x) <= 0]
        if not bad:
            return M
        s, x, y = min(bad)
        M += 1
        w = (w[0] + eta * y * x[0], w[1] + eta * y * x[1])

print(perceptron(1.0), perceptron(0.01), round(1 / gamma ** 2))
```

Ele imprime `28 28 100`. Com \(\mathbf w^\star = \mathbf u/\gamma\), toda mensagem tem score com sinal de pelo menos 1 e \(R \le 1\), então o teorema permite no máximo \((R/\gamma)^2 \le 100\) erros. Este adversário consegue 28, com qualquer um dos dois tamanhos de passo.
:::

### O que os aprendizes custam, e como programar

::: fold Pseudocódigo, tempo por rodada e um desafio de programação
Escreva \(n\) para o número de features de uma mensagem e \(d\) para o número de especialistas.

```
WeightedMajority(d, T):
  η ← sqrt(2 log(d) / T); w̃ ← (1, ..., 1)
  a cada rodada: w ← w̃ / sum(w̃); siga o especialista i com prob. w_i
                 receba os custos v; w̃_i ← w̃_i · exp(−η v_i) for all i

OnlineGradientDescent(η):
  w ← 0
  a cada rodada: preveja w; receba z
                 v ← um subgradiente de ℓ(·, z) em w
                 w ← projeção em H de (w − η v)

Perceptron:
  w ← 0
  a cada rodada: receba x; preveja sign⟨w, x⟩; receba y
                 if y⟨w, x⟩ ≤ 0: w ← w + y x
```

O **Weighted-Majority** guarda \(d\) pesos e gasta tempo \(O(d)\) por rodada (mais \(d\) avaliações de regra quando os especialistas são regras). Com os imitadores, \(d\) é cerca de \(T^L\) e cada um roda o SOA, então essa construção prova que dá para aprender, mas não é um filtro que se use na prática. O **gradiente descendente online** e o **Perceptron** guardam um vetor só: espaço \(O(n)\) e tempo \(O(n)\) por rodada (\(O(s)\) para uma mensagem com \(s\) contagens de palavras diferentes de zero), mais a projeção, que para uma bola de raio \(B\) é só reescalar, em \(O(n)\). Esses dois são o que um sistema de e-mail de verdade consegue bancar. Compare com os aprendizes da lição 21a, que guardam o espaço de versões: \(O(|\mathcal H|)\) por rodada para o Consistent e o Halving, e uma busca em árvore de jogo para o SOA.

**Mão na massa,** só com a biblioteca padrão.

```python
from math import exp, log, sqrt

costs = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0]] * 50
points = [((1, 0), 1), ((0, 1), -1), ((1, 1), 1),
          ((-1, 0.5), -1), ((0.5, -1), 1), ((0.2, 0.9), -1)]

def weighted_majority(costs, eta): ...
def perceptron(points, eta=1.0): ...

if __name__ == "__main__":
    paid, best = weighted_majority(costs, sqrt(2 * log(3) / 200))
    assert paid - best <= sqrt(2 * log(3) * 200)
    assert round(paid, 2) == 61.48 and best == 50
    assert perceptron(points) == perceptron(points, 0.01) == 4
    print("all asserts pass")
```

1. O `weighted_majority(costs, eta)` roda o algoritmo na lista de vetores de custo, três especialistas em 200 rodadas, e devolve o seu custo esperado total e o total do melhor especialista. Antes de rodar, calcule na mão o total do melhor especialista: em cada bloco de quatro rodadas, quanto cada especialista paga?
2. O `perceptron(points, eta)` apresenta os pontos em ordem, várias vezes, até uma passada inteira não fazer nenhuma atualização, e devolve o número de atualizações. Confira que o `eta` não faz diferença.
3. Depois escreva o carrasco e o adversário constante do quadro dos dez especialistas como funções dos pesos, e confirme que o seu `weighted_majority`, alimentado por eles rodada a rodada, dá os regrets 12,0 e 48,4 com \(\eta = 0.048\) em 2.000 rodadas.
:::

### Onde o pessoal escorrega

**“Sortear a resposta só põe ruído no filtro.”** Não: sem o sorteio, nenhum aprendiz tem regret sublinear, nem contra duas regras constantes. A moeda funciona porque o rótulo é fixado antes de ela cair, e a garantia é sobre o número esperado de erros.

**“A cota do Weighted-Majority precisa de um adversário aleatório.”** Não: ela vale para toda sequência de custos, inclusive uma escolhida depois de estudar os seus pesos. A única esperança é sobre a sua própria moeda.

**“O Perceptron aprende qualquer sequência separável com poucos erros.”** Só com margem. Sem ela, um adversário pode fazer busca binária na fronteira para sempre. Para mensagens de um dado tamanho, a cota \(R^2\|\mathbf w^\star\|^2\) é grande exatamente quando a margem \(1/\|\mathbf w^\star\|\) é pequena.

### Teste o que ficou

Escreva as respostas, com o raciocínio, antes de abrir as respostas.

**1.** A prova do teorema do Weighted-Majority supõe \(T > 2 \log d\). Onde o Passo 2 ou o 3 usa isso? Essas desigualdades precisam mesmo dessa condição? E por que a cota final \(\sqrt{2 \log(d)\, T}\) continua valendo quando \(T \le 2 \log d\)?

::: fold Confira a sua resposta da pergunta 1
A condição dá \(\eta < 1\). O Passo 2 usa isso para pôr \(a = \eta v_{t,i}\) em \([0, 1]\), onde ele provou \(e^{-a} \le 1 - a + a^2/2\), e o Passo 3 usa para ter \(b < 1\), de modo que \(\log(1 - b)\) existe. Só que, olhando de perto, nenhum dos dois é frágil: \(g'(a) \ge 0\) para todo \(a \ge 0\), então a primeira desigualdade também vale lá, e \(a - a^2/2\) nunca passa de \(1/2\), então \(b \le 1/2\) qualquer que seja \(\eta\). A condição serve para a conta da prova ficar simples. Para \(T \le 2 \log d\) a cota final não precisa de prova nenhuma: nesse caso \(\sqrt{2 \log(d)\, T} \ge T\), e nenhum regret passa de \(T\), já que cada rodada custa entre 0 e 1.
:::

**2.** Uma semana de e-mail tem 100 especialistas e 5.000 rodadas. Que \(\eta\) o Weighted-Majority usa, que regret ele garante, e quanto é isso por rodada? Numa semana seguinte o filtro é um semiespaço com mensagens de norma no máximo \(R = 1\), e um vetor de comparação com \(\|\mathbf w^\star\| = 4\) tem déficit total (perda hinge) 9 na sequência. Quantos erros o Perceptron pode cometer, no máximo?

::: fold Confira a sua resposta da pergunta 2
\(\eta = \sqrt{2 \ln 100/5000} \approx 0.0429\), regret no máximo \(\sqrt{2 \ln(100) \cdot 5000} \approx 214.6\), cerca de 0,043 por rodada. Para o Perceptron, \(C = 9\) e \(R\|\mathbf w^\star\| = 4\): no máximo \(9 + 4 \cdot 3 + 16 = 37\) erros. (O déficit na sequência inteira é pelo menos o déficit nas rodadas com erro, então usar 9 é seguro. Só \(R^2\|\mathbf w^\star\|^2 = 16\) estaria errado, porque \(\mathbf w^\star\) não alcança a margem em todas as mensagens.)
:::

### Um problema para ruminar

**Problema 1 (sem saber até onde vai).** Tanto o Weighted-Majority quanto o gradiente descendente online escolhem o tamanho do passo a partir do número de rodadas \(T\), que um filtro de e-mail que roda para sempre não conhece. Suponha que um algoritmo, quando recebe \(T\), tem regret no máximo \(\alpha\sqrt T\), e mantém essa cota se o jogo parar antes. Rode o algoritmo do zero na rodada \(1\), depois nas rodadas \(2, 3\), depois em \(4, \dots, 7\), e em geral nas \(2^m\) rodadas \(t = 2^m, \dots, 2^{m+1} - 1\), dizendo a ele a cada vez o comprimento do período. Mostre que o regret total depois de quaisquer \(T\) rodadas é no máximo \(\frac{\sqrt 2}{\sqrt 2 - 1}\,\alpha\sqrt T\).

::: fold Uma dica para o Problema 1
O regret contra uma regra fixa \(h\) em todas as rodadas é uma soma sobre os períodos. Quanto pode ser, no máximo, a parte de cada período? Aí você tem uma série geométrica.
:::

::: fold A resposta do Problema 1
Fixe uma \(h\) qualquer. A sua perda total menos a de \(h\) é a soma, sobre os períodos, da mesma diferença dentro de cada período, e cada uma é no máximo o regret daquele período, \(\alpha\sqrt{2^m}\), porque \(h\) é uma das regras que esse regret cobre. Se a rodada \(T\) cai no período \(M\), então \(2^M \le T\), e o último período pode ficar incompleto, o que a cota permite. Logo o total é no máximo \(\alpha \sum_{m=0}^{M} (\sqrt 2)^m = \alpha\, \frac{(\sqrt2)^{M+1} - 1}{\sqrt2 - 1} \le \alpha\, \frac{\sqrt 2\,(\sqrt 2)^{M}}{\sqrt 2 - 1} \le \frac{\sqrt2}{\sqrt2 - 1}\,\alpha\sqrt T\). Esse é o **truque de dobrar** (*doubling trick*).
:::
