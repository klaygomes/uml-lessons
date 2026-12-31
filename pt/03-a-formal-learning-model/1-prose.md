# Um modelo formal de aprendizado

## Quando ninguém se entende

Dois chamados caíram na mesma segunda-feira, os dois sobre a newsletter semanal de design da empresa. Ela tem um link, vem de um remetente que ninguém tem nos contatos, nunca diz “FREE” e chega de dia. Nos quatro bits da lição 1, FLUN (diz “FREE”, tem link, remetente desconhecido, enviada à noite), é a mensagem 0110.

O primeiro veio do financeiro: “Por que esse spam está na minha caixa de entrada?” O segundo veio do pessoal de design: “A minha newsletter sumiu. Onde vocês puseram?”

Você foi contar os cliques na newsletter, e de cada dez leitores, sete tinham apertado spam e três, ok. O financeiro tem os números, mas o design tem um pouco de razão.

::: guess
Para a mensagem 0110, o filtro só pode dar um rótulo. Qual é a menor fatia desses leitores que qualquer regra, por mais esperta que seja, consegue deixar na mão?

- Nenhuma, se a regra for esperta o bastante: Esperteza não ajuda. A regra recebe a mensagem e mais nada, e o financeiro e o design recebem a mesma mensagem.
+ 3 em 10: Isso. Diga spam, e quem fica bravo é o design. Ninguém faz melhor.
- 5 em 10: Isso é cara ou coroa. Dá para fazer melhor escolhendo um lado.
- 7 em 10: É o que acontece se você ficar do lado do design. Pode, mas não é o seu melhor.

---

Uma hipótese é uma função de mensagens em rótulos: entra uma mensagem, sai um rótulo. Diga ok e você deixa sete na mão, diga spam e deixa três. Nessa mensagem, **qualquer regra que alguém já escreveu, ou venha a escrever, erra**, e não só as regras da sua classe.
:::

A newsletter não é a única encrenqueira. As pessoas também rotulam na pressa. Alguém marca como ok uma promoção “FREE” passando o olho, com o café na outra mão. Ninguém está mentindo, gente é assim.

Agora pense no que você já colocou no ar. O aprendiz (*learner*) da lição 1, aquele programa que aprende com os exemplos, procura uma regra que concorde com todos eles, uma regra **consistente**. Com o financeiro e o design juntos nos exemplos, isso não existe, então esse aprendiz risca todas as candidatas e responde FAIL (falhou). O ERM da lição 2 ainda entrega alguma coisa, a regra com menos erros, só que a garantia do ERM supunha que alguma regra nunca errava.

Sobram duas perguntas. O que um aprendiz *deve* devolver quando os rótulos discordam entre si? E a mais difícil: o que ainda dá para prometer sobre isso?

## Doze rótulos e nenhum campeão

Comece pelo que dá para fazer hoje. Aqui estão doze mensagens rotuladas na sala de correio, com os dois cliques da newsletter no meio. As quatro colunas da direita dão nota às hipóteses de uma feature: \(h_F\) diz spam exatamente quando o bit F é 1, \(h_L\) quando o bit L é 1, e por aí vai. Um xis é um erro.

| i | FLUN | rótulo | \(h_F\) | \(h_L\) | \(h_U\) | \(h_N\) |
|---|---|---|---|---|---|---|
| 1 | 1101 | spam | | | ✗ | |
| 2 | 0000 | ok | | | | |
| 3 | 0110 | spam (financeiro) | ✗ | | | ✗ |
| 4 | 1010 | spam | | ✗ | | ✗ |
| 5 | 0011 | ok | | | ✗ | ✗ |
| 6 | 0110 | ok (design) | | ✗ | ✗ | |
| 7 | 1100 | ok (café) | ✗ | ✗ | | |
| 8 | 0101 | ok | | ✗ | | ✗ |
| 9 | 1111 | spam | | | | |
| 10 | 0001 | ok | | | | ✗ |
| 11 | 0111 | spam | ✗ | | | |
| 12 | 1000 | spam | | ✗ | ✗ | ✗ |

O risco empírico \(L_S(h)\) é a fração dos exemplos que \(h\) erra, ou seja, os xis de uma coluna divididos por 12: 0,25 para \(h_F\), cerca de 0,33 para \(h_U\), cerca de 0,42 para \(h_L\) e 0,5 para \(h_N\). Nenhuma coluna está vazia. E, por causa das linhas 3 e 6, função nenhuma, de tipo nenhum, consegue ficar abaixo de \(1/12\). A realizabilidade não é só falsa para a sua classezinha, é falsa para qualquer classe.

A boa notícia: o ERM, a minimização do risco empírico, nunca pediu uma hipótese perfeita, só a da sua classe com o menor \(L_S\). Isso continua fazendo sentido, e o ERM escolhe \(h_F\). No código, é mudar uma linha: em vez de “devolva uma hipótese sem erros, ou falhe”, escreva “devolva a que tem menos erros”.

A má notícia é a promessa. A garantia da lição 2 supunha **realizabilidade**: alguma regra da sua classe tem risco verdadeiro 0. A prova ia assim: o ERM devolve uma hipótese com \(L_S = 0\), então, se essa hipótese é ruim, alguma hipótese ruim pareceu perfeita, e isso é pouco provável. A sua campeã tem \(L_S = 0.25\). E lá se foi o primeiro elo da corrente.

## Cada rótulo é um sorteio

Na lição 2, uma função \(f\) dava a cada mensagem o seu único rótulo verdadeiro. Nenhuma função consegue dar à 0110 os dois rótulos dela. Então, de onde vêm os rótulos? O conserto é **deixar o rótulo ser aleatório também.**

Um exemplo agora é sorteado em dois passos. Primeiro chega uma mensagem. Depois alguém põe o rótulo, e isso também é um sorteio. No caso da newsletter, o sorteio cai do lado do financeiro sete vezes em dez e do lado do design três vezes. O que sai é um par, como (0110, spam).

Daqui em diante, portanto, \(\mathcal D\) é uma distribuição sobre pares: uma **distribuição conjunta** sobre \(\mathcal X \times \mathcal Y\), em que \(\mathcal Y = \{0,1\}\) são os dois rótulos e \(\times\) quer dizer “em par com”. Dezesseis mensagens vezes dois rótulos dão 32 pares possíveis. Os dois passos do sorteio têm nome:

- a **distribuição marginal** \(\mathcal D_x\): com que frequência cada mensagem chega;
- a **probabilidade condicional**: depois que a mensagem \(x\) chegou, qual é a chance de cada rótulo.

Com dois rótulos, um número por mensagem resolve o segundo passo:

\[ \eta(x) = \mathbb P[\, y = 1 \mid x \,]. \]
Tip: Para cada mensagem, esse número é a chance de ela ser rotulada como spam, sabendo que foi essa a mensagem que chegou.
Formal: \(\eta\) é a probabilidade condicional do rótulo 1 dado \(x\).

Leia a barra como “dado”. **\(\eta(x)\) (eta) é a chance de a mensagem \(x\), já que ela chegou, ser rotulada como spam.** Para a newsletter, \(\eta = 0.7\): uma moeda que dá spam sete vezes em dez.

Esta é a sala de correio barulhenta em que a gente vai morar pelo resto da lição. As 16 mensagens chegam com a mesma frequência, e são de três tipos.

| Mensagens | Quantas | \(\eta(x)\) |
|---|---|---|
| começam com 1 | 8 | 0,9 |
| 0110, 0111 | 2 | 0,7 |
| todas as outras | 6 | 0,1 |

A primeira linha são as mensagens com “FREE”. A segunda é a newsletter, de dia e de noite, e ali a briga é de verdade. No resto, um clique em cada dez é clique errado.

[[diagram:joint]]

O mundo da lição 2 continua aqui dentro: é o caso em que \(\eta\) é sempre exatamente 0 ou exatamente 1, e a moeda nunca surpreende ninguém. (A realizabilidade pede mais uma coisa: que alguma hipótese da classe coincida com essa \(f\).)

Sem \(f\) para comparar, o risco verdadeiro precisa de uma definição nova: agora ele é a chance de \(h\) discordar do rótulo de um par novo, com mensagem e rótulo sorteados juntos. (No Python que vem junto, os decimais levam ponto no lugar da vírgula.)

::: formula
\[ \begin{aligned} \part{risk}{L_{\mathcal D}(h)} &= \part{prob}{\mathbb P_{\part{draw}{(x, y) \sim \mathcal D}}\left[\, \part{wrong}{h(x) \ne y} \,\right]} \\ &= \part{set}{\mathcal D(\{(x, y) : h(x) \ne y\})}. \end{aligned} \]

```python
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def D(x, y):
    return (eta(x) if y == 1 else 1 - eta(x)) / 16

h_F = lambda x: x[0]
pairs = <<draw|[(x, y) for x in X for y in (0, 1)]>>
wrong = [(x, y) for x, y in pairs if <<wrong|h_F(x) != y>>]
total = <<prob|<<set|sum(D(x, y) for x, y in wrong)>>>>
print(len(pairs), len(wrong), <<risk|round(total, 3)>>)
```

```text
32 16 0.175
```

- wrong: O evento “o rótulo da regra é diferente do rótulo que saiu no sorteio”.
  Here: \(h_F\) diz ok para a newsletter, então o par (0110, spam) é um erro.
- draw: O par é sorteado de \(\mathcal D\). Agora duas coisas são aleatórias: qual mensagem e qual clique.
  Here: 32 pares possíveis.
- prob: A probabilidade desse evento.
  Here: some as chances de todos os pares em que \(h_F\) erra.
- set: A mesma coisa dita com um conjunto. As chaves juntam todo par \((x,y)\) em que \(h\) erra, e \(\mathcal D(\dots)\) é a probabilidade total da coleção.
  Here: 16 dos 32 pares.
- risk: O índice agora é só \(\mathcal D\), porque \(\mathcal D\) carrega os rótulos também.
  Here: \(L_{\mathcal D}(h_F) = 0.175\).
- all: A chance de \(h\) discordar do rótulo que uma mensagem nova de fato recebe.
  Here: 0,175.
:::

Dá para chegar ao mesmo número à mão. \(h_F\) erra com chance 0,1 em cada uma das 8 mensagens com “FREE”, 0,7 em cada newsletter e 0,1 em cada uma das outras seis. A média nas 16 mensagens é \(2.8/16 = 0.175\). As outras três regras vão bem pior: \(h_L\) e \(h_U\) ficam com 0,425, e \(h_N\), com 0,5.

Então \(h_F\) é a melhor das suas quatro, e mesmo a melhor erra 17,5% das vezes. Nos doze exemplos \(h_F\) fez 0,25. O risco empírico \(L_S\) continua sendo simplesmente a fração de erros nos seus exemplos, mas é só uma estimativa, e com doze exemplos é bem grosseira.

::: fold Os quatro riscos verdadeiros, e um fato curioso sobre o risco empírico
```python
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def true_risk(h):
    risks = [(1 - eta(x)) if h(x) else eta(x) for x in X]
    return sum(risks) / len(risks)

for j, name in enumerate("FLUN"):
    print(name, round(true_risk(lambda x: x[j]), 3))
```

Ele imprime `0.175`, `0.425`, `0.425` e `0.5`.

Agora o fato curioso. Em símbolos, o risco empírico é \(L_S(h) = |\{i \in [m] : h(x_i) \ne y_i\}| / m\), com \([m]\) as posições de 1 a \(m\). Imagine um mundinho que escolhe ao acaso um dos seus \(m\) exemplos, cada um com chance \(1/m\). O risco verdadeiro de \(h\) nesse mundo é exatamente \(L_S(h)\). Na tabela lá de cima, cada linha tem chance \(1/12\), e \(h_F\) erra em três linhas: 0,25. Ou seja, **o risco empírico é um risco verdadeiro**, o de um mundinho torto feito da sua sequência de treino.
:::

Agora sorteie os seus próprios exemplos. Cada sorteio no laboratório é uma sequência de treino nova da sala de correio barulhenta, e você vê os quatro riscos empíricos balançando em volta dos valores verdadeiros.

[[lab]]

## O melhor que alguém consegue fazer

Esqueça o aprendizado por um minuto. Suponha que um oráculo entregasse a você a \(\mathcal D\), com cada probabilidade dentro. Daria para acertar todos os rótulos?

Não dá, e você descobriu isso na segunda-feira: diga o que disser sobre a newsletter, o financeiro ou o design discorda. Então, qual é o menor erro possível, somando todas as mensagens?

Pegue uma mensagem de cada vez. Na newsletter, dizer spam erra com chance 0,3, e dizer ok, com chance 0,7, então a escolha é fácil. Numa mensagem com “FREE”, se você disser spam, erra 1 vez em 10. No resto, diga ok. **Toda vez, escolha o rótulo mais provável, e você paga só a menor das duas chances.** Essa regra tem nome.

**Definição (preditor ótimo de Bayes).** Para uma distribuição \(\mathcal D\) sobre \(\mathcal X \times \{0, 1\}\), é a hipótese

::: formula
\[ \part{f}{f_{\mathcal D}(x)} = \begin{cases} \part{junk}{1} & \text{se } \part{test}{\part{eta}{\mathbb P[y = 1 \mid x]} \ge 1/2}, \\ \part{keep}{0} & \text{caso contrário.} \end{cases} \]

- eta: A chance de spam, dada a mensagem. É o \(\eta(x)\) de novo.
  Here: 0,7 para a newsletter.
- test: Spam é pelo menos tão provável quanto ok?
  Here: \(0.7 \ge 0.5\), sim.
- junk: Se sim, diga spam. Um empate exato também cai aqui, e qualquer uma das duas respostas seria igualmente boa.
  Here: a newsletter vai para a pasta de spam.
- keep: Em todos os outros casos, diga ok.
  Here: 0011 tem \(\eta = 0.1\), então fica.
- f: O índice diz que essa regra é montada a partir de \(\mathcal D\). Mude o mundo, e a regra muda.
  Here: ela manda para o spam as mensagens com “FREE” e as newsletters, e fica com o resto.
- all: Para cada mensagem, preveja o rótulo que a maioria dos leitores daria.
:::

::: fold Em Python
```python
def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def f_D(x):
    if eta(x) >= 0.5:
        return 1
    return 0

for x in ((1, 0, 0, 0), (0, 1, 1, 0), (0, 0, 1, 1)):
    print(x, eta(x), f_D(x))
```

Ele imprime `(1, 0, 0, 0) 0.9 1`, `(0, 1, 1, 0) 0.7 1` e `(0, 0, 1, 1) 0.1 0`, uma mensagem de cada tipo.
:::

O risco verdadeiro desse preditor, \(L_{\mathcal D}(f_{\mathcal D})\), se chama **risco de Bayes**. É a chance de até esse melhor palpite errar o rótulo de uma mensagem nova.

::: formula
\[ \part{risk}{L_{\mathcal D}(f_{\mathcal D})} = \part{sum}{\sum_{x \in \mathcal X}} \part{arrive}{\mathcal D_x(x)} \, \part{min}{\min\{\part{a}{\eta(x)},\ \part{b}{1 - \eta(x)}\}}. \]

```python
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

bayes = <<sum|sum(<<arrive|1 / 16>> * <<min|min(<<a|eta(x)>>, <<b|1 - eta(x)>>)>> for x in X)>>
print(<<risk|round(bayes, 3)>>)
```

```text
0.125
```

- a: Um jeito de errar: dizer ok, e o clique ser spam.
  Here: 0,7 na newsletter.
- b: O outro jeito: dizer spam, e o clique ser ok.
  Here: 0,3 na newsletter.
- min: \(\min\) fica com o menor dos dois. É o que custa a melhor resposta.
  Here: 0,3.
- arrive: Pese cada mensagem pela frequência com que ela chega.
  Here: \(1/16\) cada uma.
- sum: \(\sum\) quer dizer “some tudo”, uma parcela para cada mensagem \(x\) de \(\mathcal X\).
  Here: \((8 \cdot 0.1 + 2 \cdot 0.3 + 6 \cdot 0.1)/16\).
- risk: O total é o risco de Bayes.
  Here: \(2/16 = 0.125\).
- all: A média, nas mensagens, do menor dos dois jeitos de errar.
:::

[[diagram:bayes]]

Então o preditor ótimo de Bayes manda para o spam a mensagem que diz “FREE”, ou que tem um link e também um remetente desconhecido. Essa segunda metade é uma regra sobre *duas* features. As suas quatro hipóteses de uma feature não sabem dizer isso, e \(h_F\) paga a conta nas newsletters: 0,175 contra 0,125.

Alguma outra regra ganha dele?

**Afirmação.** Para toda distribuição \(\mathcal D\) sobre \(\mathcal X \times \{0, 1\}\) e toda \(g: \mathcal X \to \{0, 1\}\), \(L_{\mathcal D}(f_{\mathcal D}) \le L_{\mathcal D}(g)\).

O pulo do gato: não precisa de nenhuma sacada sobre o conjunto todo. Olhe uma mensagem de cada vez. Responda \(g\) o que responder ali, essa regra erra com chance \(\eta(x)\) ou \(1 - \eta(x)\), e \(f_{\mathcal D}\) sempre fica com a menor. Quem ganha em todas as mensagens ganha na média.

::: fold A prova completa, em quatro passos, e uma conferência na força bruta
*Prova.* Vamos fazer para um \(\mathcal X\) finito, como o nosso, em que toda probabilidade é uma soma. O caso geral é o mesmo argumento, com integrais.

::: steps
**Separe por mensagem.** Para qualquer \(g\), \(L_{\mathcal D}(g) = \sum_{x \in \mathcal X} \mathcal D_x(x) \, \mathbb P[y \ne g(x) \mid x]\): a chance de cada mensagem chegar, vezes a chance de \(g\) errar quando ela chega.
Why: é a lei da probabilidade total. Primeiro se sorteia o \(x\), depois o rótulo dele.

**Uma mensagem, dois preços possíveis.** Se \(g(x) = 1\), ela erra quando \(y = 0\), com chance \(1 - \eta(x)\). Se \(g(x) = 0\), erra quando \(y = 1\), com chance \(\eta(x)\). Nos dois casos, \(\mathbb P[y \ne g(x) \mid x] \ge \min\{\eta(x), 1 - \eta(x)\}\).
Why: um número que é um entre dois vale pelo menos o menor deles.

**\(f_{\mathcal D}\) paga exatamente o menor.** Se \(\eta(x) \ge 1/2\), \(f_{\mathcal D}\) diz 1 e paga \(1 - \eta(x) \le 1/2 \le \eta(x)\). Se \(\eta(x) < 1/2\), \(f_{\mathcal D}\) diz 0 e paga \(\eta(x) < 1/2 < 1 - \eta(x)\).
Why: foi assim que o preditor foi definido. Então, em toda mensagem, \(\mathbb P[y \ne f_{\mathcal D}(x) \mid x] \le \mathbb P[y \ne g(x) \mid x]\).

**Some tudo.** Multiplique os dois lados por \(\mathcal D_x(x)\) e some em \(x\). O lado esquerdo vira \(L_{\mathcal D}(f_{\mathcal D})\), e o direito, \(L_{\mathcal D}(g)\). \(\blacksquare\)
Why: \(\mathcal D_x(x) \ge 0\), então multiplicar mantém a desigualdade. Uma mensagem que nunca chega soma 0, seja qual for o \(\eta\) que a gente dê a ela.
:::

A prova vale para todas as distribuições de uma vez. Para a nossa, dá também para simplesmente testar todas as \(2^{16} = 65{,}536\) regras.

```python
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def true_risk(g):
    risks = [(1 - eta(x)) if g[x] else eta(x) for x in X]
    return sum(risks) / len(risks)

bayes = true_risk({x: int(eta(x) >= 0.5) for x in X})
every_g = (dict(zip(X, labels))
           for labels in product((0, 1), repeat=16))
best = min(true_risk(g) for g in every_g)
print(round(bayes, 3), round(best, 3))
assert abs(best - bayes) < 1e-12
```

Ele imprime `0.125` duas vezes. Nenhuma das 65.536 regras ganha dele.
:::

O risco de Bayes é, portanto, o piso de todas as regras, e só é zero quando não há sorteio no rótulo de nenhuma mensagem que pode chegar: cada uma tem o seu, com certeza.

Então por que não colocar \(f_{\mathcal D}\) no ar e ir para casa? Porque para montá-lo é preciso o \(\eta\), o \(\eta\) faz parte de \(\mathcal D\), e ninguém entrega \(\mathcal D\) a você, só chegam exemplos.

## Uma promessa que dá para cumprir

Antes de mudar a promessa, vale passar a antiga a limpo. A nova segue o mesmo molde.

Na lição 2, as mensagens chegavam de uma distribuição \(\mathcal D\) sobre \(\mathcal X\), o conjunto de todas as mensagens possíveis. Uma função \(f\) rotulava cada uma, 1 para spam e 0 para ok. O aprendiz via \(S\), uma sequência de treino de \(m\) exemplos sorteados de forma independente de \(\mathcal D\), o que se escreve \(S \sim \mathcal D^m\). A nota do aprendiz era o risco verdadeiro \(L_{(\mathcal D, f)}(h)\): a chance de \(h\) discordar de \(f\) numa mensagem nova.

A promessa tinha dois ajustes.

- **\(\varepsilon\)** (épsilon), o **parâmetro de acurácia**: o tanto de risco verdadeiro que você topa engolir. O aprendiz não precisa ser perfeito, só *aproximadamente correto*.
- **\(\delta\)** (delta), o **parâmetro de confiança**: a chance que você aceita de uma sequência de treino azarada quebrar a primeira promessa. O aprendiz não precisa acertar sempre, só *provavelmente*. (A lição 2 dava esse nome a \(1 - \delta\). Mesma promessa, vista da outra ponta.)

Provavelmente aproximadamente correto: **PAC** (de *probably approximately correct*). A questão é se dá para dizer, antes de ver qualquer mensagem, quantos rótulos bastam para garantir isso.

**Definição (PAC aprendível).** Uma classe de hipóteses \(\mathcal H\) é **PAC aprendível** se duas coisas podem ser fixadas de antemão:

- uma função \(m_{\mathcal H}: (0, 1)^2 \to \mathbb N\), que transforma um \(\varepsilon\) e um \(\delta\) num número de exemplos;
- um algoritmo de aprendizado;

e as duas cumprem esta exigência para todo \(\varepsilon, \delta \in (0, 1)\), toda distribuição \(\mathcal D\) sobre \(\mathcal X\) e toda função rotuladora \(f: \mathcal X \to \{0, 1\}\) para as quais vale a premissa de realizabilidade em relação a \(\mathcal H\), \(\mathcal D\), \(f\):

- o algoritmo recebe \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) exemplos i.i.d., sorteados de \(\mathcal D\) e rotulados por \(f\);
- ele devolve uma hipótese \(h\);
- com probabilidade de pelo menos \(1 - \delta\) na escolha desses exemplos, \(L_{(\mathcal D, f)}(h) \le \varepsilon\).

Repare na ordem dos acontecimentos. A função \(m_{\mathcal H}\) recebe \(\varepsilon\) e \(\delta\) e mais nada, então o número sai antes de alguém dizer quem são \(\mathcal D\) e \(f\). Um número só tem que servir para quaisquer \(\mathcal D\) e \(f\) que cumpram essa condição. O nome disso é **vale para qualquer distribuição** (*distribution-free*).

[[diagram:pac]]

::: questions
**Por que não posso pôr \(\delta\) em 0 e acertar sempre?** Porque a sequência de treino é aleatória. A sequência pode ser uma mensagem só, sorteada de novo e de novo. É muito improvável, mas pode acontecer, e nenhum aprendiz faz muita coisa com isso.

**E por que não \(\varepsilon = 0\), perfeição quando eu acertar?** Porque a sequência é finita. Algum cantinho raro de \(\mathcal D\) pode ficar de fora dela, e o aprendiz pode errar justo ali.
:::

Muitas funções servem, porque qualquer número maior de rótulos também serve. O menor número de exemplos que cumpre a promessa, para cada \(\varepsilon\) e \(\delta\), é a **complexidade amostral** de \(\mathcal H\). Daqui em diante, \(m_{\mathcal H}(\varepsilon, \delta)\) quer dizer esse menor número. Com esse nome em mãos, o resultado inteiro da lição 2 cabe numa linha.

**Teorema (a garantia da classe finita).** Toda classe de hipóteses finita é PAC aprendível (a promessa cobre os casos em que alguma regra da classe nunca erra), e a complexidade amostral dela satisfaz

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \le \part{up}{\left\lceil \part{div}{\frac{\part{log}{\log}\left(\part{ratio}{\part{size}{|\mathcal H|}/\delta}\right)}{\varepsilon}} \right\rceil} \]

```python
import math

H, eps, delta = <<size|4>>, 0.1, 0.05
ratio = <<ratio|H / delta>>
size_log = <<log|math.log(ratio)>>
labels = <<up|math.ceil(<<div|size_log / eps>>)>>
<<m|print(labels)>>
```

```text
44
```

- size: As barras em volta de um conjunto querem dizer “quantos elementos”.
  Here: 4 hipóteses.
- ratio: Divida pela chance de fracasso que você permite. Um \(\delta\) mais rígido deixa isso maior.
  Here: \(4 / 0.05 = 80\).
- log: O logaritmo natural. Ele pega leve: multiplicar a razão por dez soma só cerca de 2,3.
  Here: \(\log 80 \approx 4.38\).
- div: Dividir por \(\varepsilon\): um \(\varepsilon\) dez vezes menor custa cerca de dez vezes mais rótulos.
  Here: \(4.38 / 0.1 = 43.8\).
- up: Arredonde para cima, já que ninguém rotula 0,8 de uma mensagem.
  Here: 44.
- m: O \(\le\) diz que essa quantidade basta. O menor número que funciona pode ser mais baixo.
  Here: no máximo 44 rótulos.
- all: O log de “tamanho da classe sobre chance de fracasso”, dividido pela acurácia, arredondado para cima.
  Here: 44.
:::

*Prova.* Use o ERM sobre \(\mathcal H\). A lição 2 mostrou que todo número inteiro \(m \ge \log(|\mathcal H|/\delta)/\varepsilon\) basta. O menor desses é a fração arredondada para cima, e o mínimo de verdade só pode ser menor. \(\blacksquare\)

Os colchetes pela metade, \(\lceil\ \rceil\), querem dizer “arredonde para cima”: 43,8 rótulos são 44 rótulos.

::: pencil
O sistema de e-mail de verdade tem 30 features, então a classe de uma feature tem 30 hipóteses. É mais de sete vezes mais. De quantos rótulos você precisa agora, com os mesmos \(\varepsilon\) e \(\delta\)?

:::: answer
\(\lceil \log(30/0.05)/0.1 \rceil = \lceil 63.97 \rceil = 64\). A classe cresceu mais de sete vezes, e a conta cresceu 20 rótulos. É o logaritmo trabalhando para você.
::::
:::

::: fold A garantia no banco dos réus: 20.000 rodadas em Python
Este é o mundo da lição 1: quatro features, as 16 mensagens igualmente prováveis, spam exatamente quando a mensagem diz “FREE”. O ERM escolhe ao acaso uma das hipóteses consistentes. Uma falha é uma rodada em que o risco verdadeiro passa de \(\varepsilon\). Toda feature errada discorda de “FREE” metade das vezes, então aqui um impostor que vence é sempre uma falha.

```python
import math, random

eps, delta = 0.1, 0.05
for H in (4, 30):
    print(H, math.ceil(math.log(H / delta) / eps))

rng = random.Random(1)

def erm(S):
    H = [j for j in range(4) if all(x[j] == y for x, y in S)]
    return rng.choice(H)

for m in (6, 44):
    misses = 0
    for _ in range(20000):
        xs = [rng.choices((0, 1), k=4) for _ in range(m)]
        S = [(x, x[0]) for x in xs]
        misses += (0.0 if erm(S) == 0 else 0.5) > eps
    print(m, round(misses / 20000, 3))
assert misses / 20000 <= delta
```

Ele imprime `44` e `64`, depois a fração de falhas: `0.023` com só 6 exemplos e `0.0` com 44. O teto vale, e aqui é generoso demais: uma feature errada sobrevive a 44 exemplos com chance \(2^{-44}\), cerca de uma em 18 trilhões, e só existem três features erradas.
:::

::: cauliflower
Ser finita não é o único jeito de ser aprendível. “É spam quando a pontuação de spam passa de \(t\)” é uma regra para cada número \(t\), uma infinidade delas, e também é PAC aprendível. Quem decide de verdade é uma medida chamada dimensão VC. Ela pode ficar para mais tarde.
:::

### Agora mude a promessa

Essa promessa precisa de uma regra que nunca erra, e o financeiro e o design trataram de garantir que não existe. Então o que a promessa nova deve dizer? Teste os candidatos óbvios.

**“Risco verdadeiro no máximo \(\varepsilon\).”** Não dá para cumprir. Na sala de correio barulhenta, toda regra tem risco verdadeiro de pelo menos 0,125. Peça \(\varepsilon = 0.1\), e não há pilha de rótulos que entregue isso.

**“Risco verdadeiro no máximo \(\varepsilon\) acima do risco de Bayes.”** Melhor, mas em geral ainda é pedir demais. Num mundo com 16 mensagens, dá para chegar lá com rótulos suficientes: as mensagens comuns são rotuladas muitas vezes, e as raras quase não contam. Com infinitas mensagens possíveis e nenhuma premissa sobre \(\mathcal D\), nenhum aprendiz consegue prometer isso com um número de rótulos fixado de antemão. (Esse teorema se chama No-Free-Lunch e vem mais tarde.)

O que sobra? Vamos ouvir os dois candidatos a “o melhor que dá”.

::: talk
**Bayes:** O piso mesmo sou eu. Nesta sala de correio, ninguém desce abaixo de 0,125.

**Melhor da Classe:** E quem é que consegue te escrever? A sua regra olha três features ao mesmo tempo. Eu sou \(h_F\), 0,175, e o aprendiz consegue mesmo me escolher.

**Bayes:** Você está jogando 0,05 fora.

**Melhor da Classe:** É o preço de escolher esta classe antes de ver qualquer mensagem. E a lição 1 diz que alguma a gente tem que escolher.

**Bayes:** Então o aprendiz é comparado com você? Escolha uma classe boba e qualquer um fica bonito.

**Melhor da Classe:** Fica. Comparada comigo, a promessa vale o que eu valho.
:::

É esse o trato. **Não mire no zero. Mire na melhor regra da sua classe e fique no máximo \(\varepsilon\) acima dela.**

**Definição (PAC aprendível agnosticamente).** Uma classe de hipóteses \(\mathcal H\) é **PAC aprendível agnosticamente** (*agnostic PAC learnable*) se as mesmas duas coisas podem ser fixadas de antemão, uma função \(m_{\mathcal H}: (0, 1)^2 \to \mathbb N\) e um algoritmo de aprendizado, e elas cumprem esta exigência para todo \(\varepsilon, \delta \in (0, 1)\) e **toda distribuição \(\mathcal D\) sobre \(\mathcal X \times \mathcal Y\)**, sem \(f\) e sem realizabilidade:

- o algoritmo recebe \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) exemplos i.i.d. sorteados de \(\mathcal D\);
- ele devolve uma hipótese \(h\);
- com probabilidade de pelo menos \(1 - \delta\) na escolha desses \(m\) exemplos, **\(h\) fica no máximo \(\varepsilon\) acima da melhor da classe**, ou seja,

::: formula
\[ \part{mine}{L_{\mathcal D}(h)} \le \part{best}{\min_{h' \in \mathcal H} \part{each}{L_{\mathcal D}(h')}} \part{slack}{{} + \varepsilon}. \]

- each: O risco verdadeiro de cada hipótese \(h'\) da classe. (“h linha” é só um segundo nome, para não brigar com o \(h\).)
  Here: 0,175, 0,425, 0,425, 0,5.
- best: O menor deles, com \(h'\) percorrendo a classe inteira.
  Here: 0,175, a melhor da classe.
- slack: O tanto a mais que você perdoa.
  Here: \(0.175 + 0.05 = 0.225\).
- mine: O risco verdadeiro da hipótese que o aprendiz devolveu. Esse risco não pode passar do limite.
  Here: só \(h_F\) fica abaixo de 0,225.
- all: A hipótese devolvida é no máximo \(\varepsilon\) pior que a melhor da classe.
:::

::: fold Em Python
```python
eps = 0.05
risks = {"F": 0.175, "L": 0.425, "U": 0.425, "N": 0.5}
best = min(risks.values())
limit = best + eps
passing = [j for j, mine in risks.items() if mine <= limit]
print(round(limit, 3), passing)
```

Ele imprime `0.225 ['F']`: só a regra do “FREE” fica abaixo do limite.
:::

“Agnóstico” quer dizer que o aprendiz não acredita mais que a classe dele tenha uma regra perfeita, nem em mais nada sobre \(\mathcal D\). Se por acaso alguma for perfeita, a melhor da classe tem risco verdadeiro 0, e a promessa volta a ser a antiga: \(L_{\mathcal D}(h) \le \varepsilon\).

[[diagram:ladder]]

::: romanesco
Se alguém disser “só 5% pior”, pergunte: pior que o quê? Aqui, é pior que a melhor regra de uma classe que uma pessoa escolheu.
:::

::: fold O ERM cumpre essa promessa aqui? Uma simulação
```python
import random
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

true_risk = [sum((1 - eta(x)) if x[j] else eta(x) for x in X) / 16
             for j in range(4)]
eps, delta, m = 0.05, 0.05, 50
rng = random.Random(3)
misses = 0
for _ in range(20000):
    xs = rng.choices(X, k=m)
    S = [(x, int(rng.random() < eta(x))) for x in xs]
    j = min(range(4), key=lambda j: sum(x[j] != y for x, y in S))
    misses += true_risk[j] > min(true_risk) + eps
print(round(min(true_risk), 3), round(misses / 20000, 3))
assert misses / 20000 <= delta
```

Ele imprime `0.175` e `0.006`: com 50 exemplos, cerca de 6 rodadas em 1.000 falham. Repare contra o que a falha é medida: a melhor da classe, nunca o zero e nunca o risco de Bayes.
:::

## Conserte o bug

A briga da newsletter não vai embora, e os cliques apressados também não. Mesmo assim a chefe quer por escrito: **com probabilidade de pelo menos 95%, o risco verdadeiro do filtro fica no máximo 0,05 acima da melhor regra da classe dele.** Ou seja, \(\varepsilon = 0.05\) e \(\delta = 0.05\).

Rótulo custa o tempo das pessoas, então compre poucos. Você também escolhe a classe, e cada classe tem o seu menor orçamento que cumpre a promessa. Você ganha se gastar no máximo 10% a mais que isso. As classes:

| Classe | Regras nela | Melhor risco verdadeiro |
|---|---|---|
| uma feature | 4 | 0,175 |
| qualquer regra sobre F, L, U | \(2^8 = 256\) | 0,125 |
| vale tudo | \(2^{16} = 65{,}536\) | 0,125 |

A classe do meio pode dar qualquer resposta para cada combinação de F, L e U, e ignora o bit da noite. O “vale tudo” dá qualquer resposta para qualquer mensagem.

Este mundo fomos nós que montamos, então o laboratório consegue fazer o que você nunca conseguiria no trabalho: sortear a sequência de treino de novo e de novo e contar quantas vezes a sua escolha falha.

[[lab-act2]]

Depois de cumprir a promessa, venha ver o que você comprou. Cada célula tem dois números: o risco verdadeiro médio do filtro que o ERM coloca no ar e com que frequência ele falha na própria meta, \(\min_{h \in \mathcal H} L_{\mathcal D}(h) + 0.05\). Nas duas classes maiores, empates e mensagens nunca vistas ficam ok. Na de uma feature, o empate vai para a primeira entre F, L, U, N.

| \(m\) | uma feature | F, L, U | vale tudo |
|---|---|---|---|
| 20 | 0,191, 6% | 0,215, 55% | 0,308, 97% |
| 50 | 0,176, 0,6% | 0,146, 10% | 0,194, 50% |
| 100 | 0,175, 0,01% | 0,130, 0,6% | 0,146, 8,5% |
| 200 | 0,175, ≈0% | 0,126, ≈0% | 0,130, 0,2% |

Com 20 rótulos, a classe pequenininha ganha de lavada. Com 50, a do meio já passou na frente, e com 100 até o “vale tudo” está melhor. Só que a pequena nunca desce de 0,175: não há número de rótulos que compre de volta o que o viés dela deixou de fora. Uma classe pequena acha depressa a sua melhor regra, e a melhor dela pode ser fraca. Uma classe grande tem uma melhor mais forte e demora mais para achar. Duas classes chegam a 0,125. A que tem o viés *certo* chega primeiro: ela ignora a única feature que não diz nada.

## O que você tem agora

::: recap
- Quando os rótulos discordam, não existe regra perfeita. Trate o rótulo como aleatório: \(\mathcal D\) é uma distribuição sobre pares de mensagem e rótulo.
- O preditor ótimo de Bayes, o rótulo mais provável de cada mensagem, tem o menor risco verdadeiro possível. Esse preditor precisa de \(\mathcal D\), então ninguém consegue montar um só com a definição.
- O aprendizado PAC agnóstico promete, com probabilidade de pelo menos \(1 - \delta\), um risco verdadeiro no máximo \(\varepsilon\) acima da melhor da classe.
- Sem ruído e com uma classe que contém a verdade, isso é a velha promessa PAC.
- Daqui para a frente, “PAC” quer dizer essa promessa com qualquer função de perda, e não só com rótulos errados. A primeira parte aqui embaixo explica.
:::

## O próximo bug

Você assinou uma promessa sem piscar, e nesta sala de correio ela é verdadeira. Mas veja como você conferiu. O laboratório conhecia \(\mathcal D\), então podia sortear mil sequências de treino e contar. Só que no trabalho chega uma sequência de treino só, e \(\mathcal D\) não mostra a cara. A lição 2 não precisava disso porque tinha uma prova, mas para essa promessa você ainda não tem nenhuma.

Enquanto isso, a equipe montou uma coisa muito útil: um painel (*dashboard*). Uma linha por regra, cada uma com o risco empírico nos rótulos desta semana. Toda segunda você coloca no ar a primeira linha. Nesta segunda, a primeira linha diz 18% de erro. Na sexta, a produção discorda, e é para pior. Cada número do painel foi contado direitinho. Então por que a campeã sai tão bem na foto?

## Ainda com fôlego?

O painel pode esperar. O que vem agora completa o resto do modelo, e lições mais adiante se apoiam na primeira parte, então leia essa antes de seguir.

### Uma etiqueta de preço para todo serviço

Até aqui, uma regra responde spam ou ok, e erro é erro. E se a sala de correio quiser pastas, ou quiser prever quanto tempo uma mensagem vai ficar sem ser lida? Uma ideia cobre tudo: **dê um preço ao uso da regra \(h\) num exemplo \(z\)**. Esse preço é a **perda**, e os dois riscos viram médias desse preço.

::: fold Pastas e tempos de espera: dois serviços além do spam ou ok
**Classificação multiclasse.** A sala de correio ganha pastas: ok, spam, faturas, viagens. Agora \(\mathcal Y\) tem quatro rótulos. Um exemplo continua sendo um par \((x, y)\), uma hipótese continua sendo uma função de \(\mathcal X\) em \(\mathcal Y\), e o risco ainda pode ser a chance de um rótulo errado.

**Regressão.** Agora preveja quantos minutos uma mensagem fica sem ser lida. Os rótulos são números reais, e \(\mathcal Y\) costuma se chamar **conjunto alvo**. “Certo ou errado” é a pergunta errada aqui: prever 41 minutos para uma mensagem lida depois de 40 é quase acertar. Então eleve a diferença ao quadrado: 41 contra 40 custa 1, e 41 contra 50 custa 81. Errar por muito dói muito mais que errar por pouco.

O rótulo aqui também é aleatório. Digamos que uma mensagem espere 40 minutos para metade dos leitores e 50 para a outra metade. Aí a nota de uma regra é a diferença ao quadrado **esperada**, \(L_{\mathcal D}(h) = \mathbb E_{(x,y) \sim \mathcal D}[(h(x) - y)^2]\). O \(\mathbb E\) é uma média sobre todos os pares, cada um pesado pela sua probabilidade.

```python
outcomes = [(40, 0.5), (50, 0.5)]

def expected_loss(c):
    return sum(p * (c - y) ** 2 for y, p in outcomes)

for c in (41, 45):
    print(c, expected_loss(c))
```

Ele imprime `41 41.0` e `45 25.0`. Responder 45, bem no meio, ganha de responder 41.
:::

::: fold A função de perda e os dois riscos que saem dela
Pegue as suas hipóteses \(\mathcal H\) e um conjunto \(Z\) de exemplos. Uma **função de perda** é qualquer função

\[ \ell: \mathcal H \times Z \to \mathbb R_+. \]
Tip: Uma função de perda recebe uma hipótese e um exemplo, e devolve um custo que é zero ou mais.

Entram uma hipótese e um exemplo, sai um custo de 0 ou mais. Para previsão, \(Z = \mathcal X \times \mathcal Y\). A gente permite um conjunto \(Z\) qualquer, porque em alguns problemas, como agrupar mensagens que ninguém rotulou, um exemplo nem é um par.

O **risco verdadeiro** é a perda esperada num exemplo novo, \(L_{\mathcal D}(h) = \mathbb E_{z \sim \mathcal D}[\ell(h, z)]\). O **risco empírico** é a perda média em \(S = (z_1, \dots, z_m)\).

::: formula
\[ \part{risk}{L_S(h)} = \part{avg}{\frac{1}{m}} \part{sum}{\sum_{i=1}^{m}} \part{loss}{\ell(h, z_i)}. \]

```python
S = [("1101", 1), ("0000", 0), ("0110", 1), ("1010", 1),
     ("0011", 0), ("0110", 0), ("1100", 0), ("0101", 0),
     ("1111", 1), ("0001", 0), ("0111", 1), ("1000", 1)]

def loss(h, z):
    x, y = z
    return int(h(x) != y)

h_F = lambda x: int(x[0])
total = <<sum|sum(<<loss|loss(h_F, z)>> for z in S)>>
print(<<risk|<<avg|total / len(S)>>>>)
```

```text
0.25
```

- loss: O preço de usar \(h\) no exemplo de número \(i\).
  Here: 1 nas linhas 3, 7 e 11, e 0 nas outras nove.
- sum: Some os preços de todos os \(m\) exemplos, com \(i\) indo de 1 a \(m\).
  Here: 3.
- avg: Divida pela quantidade de exemplos.
  Here: \(3/12\).
- risk: O preço médio nos exemplos que você tem.
  Here: 0,25.
- all: Dê preço a cada exemplo, some, divida por \(m\).
:::

Duas tabelas de preço cobrem tudo até aqui.

- A **perda 0-1**, para classificação: \(\ell_{0-1}(h, (x,y))\) vale 0 se \(h(x) = y\) e 1 se não.
- A **perda quadrática**, para regressão: \(\ell_{sq}(h, (x,y)) = (h(x) - y)^2\).

[[diagram:losses]]

O risco verdadeiro novo concorda com o velho? Com a perda 0-1, sim. Um número aleatório \(\alpha\) que só vale 0 ou 1 tem \(\mathbb E[\alpha] = 0 \cdot \mathbb P[\alpha = 0] + 1 \cdot \mathbb P[\alpha = 1] = \mathbb P[\alpha = 1]\). A perda 0-1 é um número desses, então a esperança da perda é a chance de errar. Na newsletter, \(h_F\) perde 1 com chance 0,7, então a perda esperada dela ali é 0,7.
:::

::: fold A definição mais geral, a que as próximas lições chamam de “PAC”
**Definição (PAC aprendível agnosticamente, para funções de perda quaisquer).** Fixe um conjunto \(Z\) e uma perda \(\ell: \mathcal H \times Z \to \mathbb R_+\), e seja o risco verdadeiro a perda esperada, \(L_{\mathcal D}(h) = \mathbb E_{z \sim \mathcal D}[\ell(h, z)]\). Então \(\mathcal H\) é PAC aprendível agnosticamente em relação a \(Z\) e \(\ell\) se uma função \(m_{\mathcal H}: (0, 1)^2 \to \mathbb N\) e um algoritmo de aprendizado podem ser fixados de antemão e cumprem esta exigência para todo \(\varepsilon, \delta \in (0, 1)\) e toda distribuição \(\mathcal D\) sobre \(Z\):

- o algoritmo recebe \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) exemplos i.i.d. sorteados de \(\mathcal D\);
- ele devolve \(h \in \mathcal H\);
- com probabilidade de pelo menos \(1 - \delta\) na escolha desses \(m\) exemplos,

\[ L_{\mathcal D}(h) \le \min_{h' \in \mathcal H} L_{\mathcal D}(h') + \varepsilon. \]
Tip: Em exemplos novos, a hipótese devolvida custa em média no máximo \(\varepsilon\) a mais que o melhor que a classe conseguiria.
Formal: Exigido com probabilidade de pelo menos \(1 - \delta\) sobre os \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) exemplos, para toda distribuição \(\mathcal D\) sobre \(Z\).

É a mesma promessa, no máximo \(\varepsilon\) pior que a melhor da classe, só que agora risco quer dizer perda esperada.

**Um detalhe sobre mensurabilidade (pode pular).** Para essa esperança existir, \(\ell(h, z)\) tem que ser uma variável aleatória para cada \(h\): a função \(z \mapsto \ell(h, z)\) precisa ser mensurável para a \(\sigma\)-álgebra (a coleção de eventos que têm probabilidade) em que \(\mathcal D\) está definida. Num conjunto finito como o nosso, isso vem de graça.

**Próprio ou não.** A definição obriga o aprendiz a devolver um membro de \(\mathcal H\). Isso é aprendizado **próprio**. Às vezes a gente deixa o aprendiz responder com uma hipótese tirada de uma classe maior, \(\mathcal H' \supseteq \mathcal H\), desde que a perda saiba dar preço aos membros dela também e que \(L_{\mathcal D}(h') \le \min_{h \in \mathcal H} L_{\mathcal D}(h) + \varepsilon\). Isso é aprendizado **independente de representação** (a resposta não precisa ser escrita do jeito que as regras de \(\mathcal H\) são), às vezes chamado de “impróprio”, embora não tenha nada de indecente.
:::

### Onde o pessoal escorrega

**“PAC agnóstico com \(\varepsilon = 0.01\) quer dizer no máximo 1% de erro.”** Não: quer dizer no máximo um ponto percentual pior que a melhor da minha classe. Aqui, isso pode dar 18,5% de erro.

**“Com dados suficientes, o risco verdadeiro chega a zero.”** Não enquanto três leitores em cada dez quiserem a newsletter.

**“O objetivo é o menor risco empírico.”** Não: esse é o método. O objetivo é um risco verdadeiro pequeno. O bloco aqui embaixo tem um aprendiz que mostra a diferença do jeito mais doído.

**“PAC aprendível quer dizer que ele acha a melhor hipótese.”** Não: provavelmente, e aproximadamente. As duas palavras ficam.

### O aprendiz em código

::: fold Pseudocódigo, quanto custa e a volta do memorizador
Um aprendiz PAC tem duas peças: um algoritmo \(A\), que transforma uma sequência de treino numa hipótese, e a função \(m_{\mathcal H}\), que diz quanto rotular. Você escolhe \(\varepsilon\) e \(\delta\), junta \(m_{\mathcal H}(\varepsilon, \delta)\) mensagens rotuladas conforme elas chegam, roda \(A\) e coloca no ar. O algoritmo \(A\) nunca vê \(\varepsilon\) nem \(\delta\), porque esses dois números só decidem quantos dados o algoritmo recebe.

```
ERM(H, loss, S):
  best ← +infinito
  for h in H:
    total ← 0
    for i = 1..m:
      total ← total + loss(h, z_i)
    if total < best:
      best ← total
      h_best ← h
  return h_best
```

Comparar totais escolhe o mesmo campeão que comparar médias. Empate fica com o primeiro encontrado, o que é permitido: o ERM pode devolver qualquer uma das hipóteses empatadas.

**Custo.** Se calcular uma perda leva tempo \(c\), o loop leva \(O(m \cdot |\mathcal H| \cdot c)\) (o \(O\) grande se lê “no máximo proporcional a”) e \(O(1)\) de espaço além da entrada.

```python
rows = ("1101 1 0000 0 0110 1 1010 1 0011 0 0110 0 "
        "1100 0 0101 0 1111 1 0001 0 0111 1 1000 1").split()
S = [(rows[i], int(rows[i + 1])) for i in range(0, 24, 2)]
calls = 0

def loss(j, z):
    global calls
    calls += 1
    return int(int(z[0][j]) != z[1])

best = min(range(4), key=lambda j: sum(loss(j, z) for z in S))
print(len(S), calls, "FLUN"[best])
```

Ele imprime `12 48 F`: 48 cálculos de perda, e o ERM escolhe \(h_F\). Para \(d\) regras de uma feature, \(c = O(1)\), então o custo é \(O(md)\).

**Vale tudo, sem o loop.** Fazer um loop em 65.536 regras seria bobagem. Com a perda 0-1, o rótulo de cada mensagem pode ser escolhido em separado, então é só contar os votos de spam e de ok para cada mensagem e ficar com a maioria, com uma resposta padrão para empates e mensagens nunca vistas. Isso leva tempo esperado \(O(m)\) com uma tabela hash. É o memorizador da lição 1, que aprendeu a lidar com rótulo que briga. Nos doze exemplos, o memorizador chega a \(L_S = 1/12\), o menor possível, e o risco verdadeiro dele é 0,35, o dobro do da \(h_F\). Ele levou o clique do café como verdade sagrada, e diz ok para as três mensagens com “FREE” que nunca viu.

**O preditor ótimo de Bayes em código** seria uma tabela de consulta: \(O(|\mathcal X|)\) para preencher, \(O(1)\) por mensagem. O problema não é calcular, é saber o \(\eta\).
:::

::: fold Mão na massa
Só a biblioteca padrão. Preencha as quatro funções e aperte o botão.

```python
from itertools import product

X = list(product((0, 1), repeat=4))
BITS = ("1101 0000 0110 1010 0011 0110 "
        "1100 0101 1111 0001 0111 1000").split()
LABELS = (1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1)
S = [(tuple(map(int, b)), y) for b, y in zip(BITS, LABELS)]
H = [lambda x, j=j: x[j] for j in range(4)]

def eta(x): ...            # 0.9, 0.7 ou 0.1
def true_risk(h): ...      # exato, nas 16 mensagens
def erm(H, S): ...         # perda 0-1, empate fica com a primeira
def tally(S): ...          # maioria por mensagem, senão ok

assert abs(true_risk(erm(H, S)) - 0.175) < 1e-9
assert sum(tally(S)(x) != y for x, y in S) == 1
assert abs(true_risk(tally(S)) - 0.35) < 1e-9
```

Depois, mais uma. Para \(m\) = 10, 20, 50, 100 e 200, sorteie 20.000 sequências de treino e estime com que frequência o ERM sobre a classe de uma feature devolve uma regra com risco verdadeiro acima de \(0.175 + 0.05\). Antes, chute o formato da curva. Por que a garantia da classe finita não consegue prever esses números?
:::

::: fold Mão na massa: uma solução
```python
from itertools import product
import random

X = list(product((0, 1), repeat=4))
H = [lambda x, j=j: x[j] for j in range(4)]

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def true_risk(h):
    return sum((1 - eta(x)) if h(x) else eta(x) for x in X) / 16

def erm(H, S):
    return min(H, key=lambda h: sum(h(x) != y for x, y in S))

def tally(S):
    votes = {}
    for x, y in S:
        votes[x] = votes.get(x, 0) + (1 if y else -1)
    return lambda x: int(votes.get(x, 0) > 0)

risks = [true_risk(h) for h in H]
rng = random.Random(0)
for m in (10, 20, 50, 100, 200):
    misses = 0
    for _ in range(20000):
        xs = rng.choices(X, k=m)
        S = [(x, int(rng.random() < eta(x))) for x in xs]
        best = min(range(4),
                   key=lambda j: sum(x[j] != y for x, y in S))
        misses += risks[best] > 0.225
    print(m, misses / 20000)
```

As frações caem depressa, de forma mais ou menos exponencial, de cerca de 14% com 10 exemplos a praticamente nada com 100. A garantia da classe finita não consegue prever isso porque supõe realizabilidade, e aqui nenhuma regra tem risco verdadeiro 0.
:::

### Teste o que ficou

Escreva alguma coisa antes de espiar. Resposta errada com um motivo vale mais que resposta certa sem.

**1. Briga total.** Suponha que \(\eta(x) = 1/2\) em toda mensagem. Qual é o risco de Bayes? Que regras são ótimas de Bayes? O que um aprendiz PAC agnóstico para a classe de uma feature promete aqui, e a promessa vale alguma coisa?

::: fold Confira a resposta da pergunta 1
Toda regra erra metade das vezes em toda mensagem, então o risco de Bayes é 0,5 e *toda* regra é ótima de Bayes (o próprio \(f_{\mathcal D}\) diz spam em tudo, pela regra do empate). A melhor da classe fica com 0,5, então a promessa \(L_{\mathcal D}(h) \le 0.5 + \varepsilon\) vale para qualquer regra e qualquer sequência de treino. Cumprida sem esforço, e inútil como filtro. As features não dizem nada sobre os rótulos, então não há o que aprender.
:::

**2. Um colega generoso.** “O nosso aprendiz é PAC agnóstico para a classe de uma feature, com \(\varepsilon = 0.02\) e \(\delta = 0.01\). Então, com exemplos suficientes, no máximo 2% das mensagens vão ser rotuladas errado, garantido.” Ache todos os erros e dê o enunciado certo para a sala de correio barulhenta.

::: fold Confira a resposta da pergunta 2
Os 2% são medidos a partir da melhor da classe, e não do zero. “Garantido” deveria ser “com probabilidade de pelo menos 0,99 no sorteio da sequência de treino”. “Suficientes” quer dizer \(m \ge m_{\mathcal H}(0.02, 0.01)\), um número fixado antes de alguém ver \(\mathcal D\). E o risco fala de mensagens novas, não é uma contagem da caixa de entrada. O certo: com probabilidade de pelo menos 0,99, a regra devolvida tem \(L_{\mathcal D}(h) \le 0.175 + 0.02 = 0.195\).
:::

**3. Dar de ombros como resposta.** Agora uma regra pode responder qualquer número \(c\) de 0 a 1, e a nota é a perda quadrática, a diferença até o rótulo, ao quadrado. Na newsletter, \(\eta = 0.7\): qual \(c\) tem a menor perda esperada? Com a perda 0-1 e respostas 0 ou 1, qual resposta ganha? Por que são diferentes?

::: fold Confira a resposta da pergunta 3
A perda quadrática esperada é \(0.7 (1-c)^2 + 0.3 c^2 = (c - 0.7)^2 + 0.21\). O menor valor sai em \(c = 0.7\), onde dá 0,21. Com a perda 0-1, diga spam e pague 0,3. A perda quadrática premia quem informa a própria probabilidade, mas a perda 0-1 só quer saber de que lado de 1/2 você está.
:::

### Problemas

Três para mastigar. Cada um tem uma dica e depois a solução.

**Problema 1: rigor custa mais.** Mostre que \(m_{\mathcal H}(\varepsilon, \delta)\) nunca aumenta quando \(\varepsilon\) cresce, nem quando \(\delta\) cresce.

::: fold Dica e solução do problema 1
Dica: se uma quantidade de exemplos cumpre uma promessa rígida, ela cumpre uma mais frouxa?

Pegue \(\varepsilon_1 \le \varepsilon_2\) e seja \(m_1 = m_{\mathcal H}(\varepsilon_1, \delta)\). Algum aprendiz cumpre a promessa \((\varepsilon_1, \delta)\) a partir de \(m_1\) exemplos. Fique com esse. Para todo \(m \ge m_1\), o evento \(L \le \varepsilon_1\) tem probabilidade de pelo menos \(1 - \delta\). Esse evento está contido em \(L \le \varepsilon_2\), que portanto é pelo menos tão provável quanto ele. Então \(m_1\) também cumpre a exigência em \((\varepsilon_2, \delta)\), e o *menor* número que cumpre, \(m_{\mathcal H}(\varepsilon_2, \delta)\), é no máximo \(m_1\). Para \(\delta_1 \le \delta_2\), uma probabilidade de pelo menos \(1 - \delta_1\) também é de pelo menos \(1 - \delta_2\), e vale o mesmo argumento, partindo de novo de um aprendiz que cumpre a promessa mais rígida.
:::

**Problema 2: regras feitas de “e”.** As mensagens são \(d\) bits, e uma regra é um AND de features ou das negações delas, como “F e não N”. Inclua uma regra que sempre diz ok. Supondo realizabilidade, mostre que a classe é PAC aprendível e diga quantos rótulos bastam. Depois escreva um aprendiz que ache uma regra sem erros nos exemplos sem testar as regras uma por uma. Quanto tempo ele leva?

::: fold Dica e solução do problema 2
Dica: comece com a regra mais exigente que existe, a que nunca diz spam, e deixe cada exemplo de spam afrouxá-la.

Cada feature aparece como ela mesma, negada ou não aparece, o que dá \(3^d\) regras, mais a que sempre diz ok: \(|\mathcal H| = 3^d + 1\). A classe é finita, então \(m_{\mathcal H}(\varepsilon, \delta) \le \lceil \log((3^d + 1)/\delta)/\varepsilon \rceil\). Com \(\varepsilon = 0.1\), \(\delta = 0.05\): 75 rótulos para \(d = 4\) e 360 para \(d = 30\).

Algoritmo: comece com o AND de todos os \(2d\) literais (cada feature e a negação dela), que diz ok para tudo. Para cada exemplo de spam, apague os literais que são falsos nele. Um literal da regra verdadeira é verdadeiro em todo spam, então nunca é apagado. Assim, a sua regra é pelo menos tão exigente quanto a verdade: só diz spam quando a verdade diz, e todo exemplo ok está a salvo. E cada exemplo de spam é atendido por construção. O risco empírico é 0, então isso é ERM, em tempo \(O(dm)\). Se nunca chegar um exemplo de spam, você ainda tem a regra que sempre diz ok.
:::

**Problema 3: ficar em cima do muro ganha de Bayes?** Uma regra probabilística diz spam com probabilidade \(h(x) \in [0, 1]\), e a perda dela é \(|h(x) - y|\). Mostre que o preditor ótimo de Bayes continua tendo o menor risco.

::: fold Dica e solução do problema 3
Dica: fixe uma mensagem e desenhe a perda esperada dela em função de \(h(x)\).

Numa mensagem, a perda esperada é \(\eta (1 - h) + (1 - \eta) h = \eta + h (1 - 2\eta)\), escrevendo \(h\) no lugar de \(h(x)\). Isso é uma reta em \(h\), então o mínimo em \([0,1]\) fica numa das pontas: \(h = 1\) custa \(1 - \eta\), e \(h = 0\) custa \(\eta\). O mínimo é \(\min\{\eta, 1 - \eta\}\), exatamente o que \(f_{\mathcal D}\) paga. Tire a média nas mensagens, e ninguém que fique em cima do muro faz melhor.
:::

### De onde isso veio

::: fold Quem escreveu essas definições
O nome e os dois ajustes são de Leslie Valiant, de 1984, e foram parte do motivo de Valiant receber o prêmio Turing em 2010. Ele também era exigente com o tempo: o aprendiz tinha que ser rápido, e o apetite dele por exemplos, modesto, ou seja, polinomial em \(1/\varepsilon\), \(1/\delta\) e no tamanho das regras. A gente separa as duas questões: rótulos agora, tempo de execução mais adiante.

A versão agnóstica, que abre mão da regra perfeita, ganhou uma forma geral com David Haussler em 1992. O cenário geral daqui, qualquer perda em qualquer tipo de exemplo, segue o trabalho de Vladimir Vapnik e Alexey Chervonenkis que começa por volta de 1971.

Um hábito para levar com você: daqui em diante, “PAC aprendível” quer dizer a versão geral, agnóstica, com a perda que o contexto der. Quando for a versão com realizabilidade, a gente avisa.
:::
