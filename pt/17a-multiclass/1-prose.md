# Predição multiclasse e estruturada

## Quatro filtros entram numa pasta

A pesquisa chegou, e ninguém mais quer “spam ou ok”. Os seus usuários querem **pastas**: pessoal, trabalho, promoções, spam.

O seu time nem pisca. Vocês já têm um bom aprendiz (o programa que aprende com os exemplos) para perguntas de sim ou não, o [semiespaço](../../09a-halfspaces-perceptron/3-page/3-page.html) treinado com a [perda hinge](../../15b-soft-svm/3-page/3-page.html). Então o time treinou quatro deles no fim de semana: “é trabalho?”, “é pessoal?”, “é promoção?”, “é spam?”. Cada um aprendeu com as mesmas mensagens rotuladas, com o rótulo trocado para “a minha pasta” contra “todo o resto”. Uma mensagem nova vai para a pasta cujo filtro disser sim.

Segunda, 9h00. A Ana encaminhou duas mensagens e escreveu uma linha só: “Onde foram parar?”

::: talk
**Filtro de trabalho:** “Almoço do time na sexta, 20% de desconto com o nosso cupom.” Time. Sexta. É minha.

**Filtro de promoções:** Tem 20% de desconto e cupom. É minha também.

**Filtro pessoal:** Tá, vocês que briguem. E a outra dela, “Relatório de status, quinta continua de pé?”

**Filtro de spam:** Minha não é.

**Filtro de promoções:** Minha não é.

**Filtro de trabalho:** Soa meio pessoal. Parece até newsletter. Eu passo.

**Filtro pessoal:** É do escritório. Eu passo também.
:::

Uma mensagem com dois donos, outra com nenhum. O código tem que fazer alguma coisa, então fica com a primeira pasta da lista que disse sim e, se nenhuma disse, com a primeira pasta de todas: pessoal. Por isso as mensagens de rotina do trabalho, como relatórios de status e atas de reunião, não param de cair em pessoal, e mais uma semana de rótulos não muda nada.

Essa receita tem nome, **um contra todos** (*one-versus-all*): treinar um filtro de sim ou não por pasta, cada um contra todo o resto. Transformar uma pergunta de muitas respostas em várias perguntas de sim ou não se chama **redução**, e a pergunta de muitas respostas é a predição **multiclasse**. Em símbolos, cada filtro \(h_i\) responde \(+1\) ou \(-1\), e a mensagem \(\mathbf x\), uma lista de contagens de palavras, é arquivada numa pasta cujo filtro deu a maior resposta. Quando há empate, alguma coisa tem que escolher.

Cada filtro é bom na própria pergunta. Então por que quatro filtros bons separam tão mal as mensagens?

::: fold As duas reduções por extenso (e um primo do um contra todos)
São \(k\) pastas, numeradas de \(1\) a \(k\), e \(\mathcal Y = \{1, \dots, k\}\) é o conjunto delas. Você tem as mensagens rotuladas \(S = ((\mathbf x_1, y_1), \dots, (\mathbf x_m, y_m))\). O um contra todos faz \(k\) cópias delas, uma para cada filtro, mudando só os rótulos:

::: formula
\[ \part{si}{S_i} = \part{list}{\left( (\mathbf x_1, \part{sign}{(-1)^{\part{ind}{\mathbb 1[y_1 \neq i]}}}), \dots, (\mathbf x_m, (-1)^{\mathbb 1[y_m \neq i]}) \right)}. \]

```python
folders = [1, 3, 1, 4]
for i in (1, 3):
    <<si|S_i>> = <<list|[(f"m{t}", <<sign|(-1) ** <<ind|int(y != i)>>>>)
           for t, y in enumerate(folders, 1)]>>
    print(i, S_i)
```

```text
1 [('m1', 1), ('m2', -1), ('m3', 1), ('m4', -1)]
3 [('m1', -1), ('m2', 1), ('m3', -1), ('m4', -1)]
```

- ind: A indicadora da lição 1: 1 quando a afirmação é verdadeira, 0 quando é falsa. A afirmação é “o exemplo \(t\) não é da pasta \(i\)”.
  Here: para \(i = 1\) e uma mensagem da pasta 3, dá 1.
- sign: \(-1\) elevado a 0 é \(+1\), elevado a 1 é \(-1\). Um jeito compacto de escrever sim ou não.
  Here: na pasta \(i\) dá \(+1\), fora dela \(-1\).
- list: Cada mensagem fica como estava, na mesma ordem. Só o rótulo muda.
  Here: entram quatro mensagens, saem quatro pares.
- si: As mensagens com rótulo trocado em que o filtro \(i\) treina.
  Here: \(S_1\) e \(S_3\).
- all: As mesmas mensagens com cada pasta trocada por “minha” ou “não é minha”.
  Here: as pastas 1, 3, 1, 4 viram \(+1, -1, +1, -1\) para o filtro 1.
:::

Um aprendiz binário \(A\) dá \(h_i = A(S_i)\) para cada \(i\), e a predição é

::: formula
\[ h(\mathbf x) \in \part{argmax}{\operatorname*{argmax}_{\part{range}{i \in [k]}}} \part{answer}{h_i(\mathbf x)}. \]

```python
<<answer|h = {1: -1, 2: 1, 3: 1, 4: -1}>>
top = max(h.values())
winners = <<argmax|[i <<range|for i in h>> if h[i] == top]>>
print(winners, min(winners))
```

```text
[2, 3] 2
```

- answer: O veredito do filtro \(i\) sobre a mensagem.
  Here: os filtros 2 e 3 dizem sim.
- range: \([k]\) é a abreviação de \(\{1, \dots, k\}\): toda pasta tem a sua vez.
  Here: as pastas de 1 a 4.
- argmax: Não é o maior valor, é *onde* ele está: o conjunto das pastas que chegam nele. É um conjunto, por isso \(\in\) e não \(=\).
  Here: \(\{2, 3\}\). A regra de desempate pelo menor índice escolhe 2.
- all: Arquive a mensagem numa pasta com a maior resposta e desempate de algum jeito.
  Here: pasta 2.
:::

Quando os filtros são semiespaços, \(h_i(\mathbf x) = \operatorname{sign}(\langle \mathbf w_i, \mathbf x \rangle)\), em que \(\langle \mathbf w_i, \mathbf x \rangle\) quer dizer “multiplique as entradas que se correspondem e some”. Também dá para comparar esses scores crus antes de tirar o sinal, o que raramente empata. Só que ninguém treinou as quatro escalas para concordarem, então isso pode ajudar ou atrapalhar. Tudo o que se prova abaixo é sobre a versão de sim ou não.

O primo é o **todos os pares** (*all-pairs*): um filtro \(h_{i,j}\) para cada par de pastas \(i < j\), treinado só nas mensagens dessas duas, com \(+1\) querendo dizer \(i\). São \(\binom k2\) filtros, seis para quatro pastas. Cada par vota, e ganha a pasta com o melhor saldo.

::: formula
\[ h(\mathbf x) \in \part{best}{\operatorname*{argmax}_{i \in \mathcal Y}} \part{sum}{\sum_{j \in \mathcal Y}} \part{flip}{\operatorname{sign}(j - i)}\, \part{vote}{h_{i,j}(\mathbf x)}. \]

```python
<<vote|h = {(1, 2): -1, (1, 3): 1, (2, 3): 1}>>
<<flip|sign = lambda a: (a > 0) - (a < 0)>>

def tally(i):
    return <<sum|sum(<<flip|sign(j - i)>> * <<vote|h[min(i, j), max(i, j)]>>
               for j in (1, 2, 3) if j != i)>>

t = [tally(i) for i in (1, 2, 3)]
print(t, <<best|t.index(max(t)) + 1>>)
```

```text
[0, 2, -2] 2
```

- vote: A resposta do filtro do par. Para \(i > j\), leia \(h_{i,j}\) como \(h_{j,i}\), o mesmo filtro.
  Here: 2 ganha de 1, 1 ganha de 3, 2 ganha de 3.
- flip: \(+1\) se \(i\) é o menor número do par, \(-1\) se é o maior, 0 se \(j = i\). Ele transforma “voto no menor” em “voto em \(i\)”.
  Here: para a pasta 2 contra a pasta 1, é \(-1\).
- sum: Vitórias menos derrotas da pasta \(i\).
  Here: 0, 2 e \(-2\).
- best: A pasta com o melhor saldo.
  Here: pasta 2.
- all: Arquive a mensagem na pasta com mais vitórias menos derrotas nos pares.
  Here: pasta 2.
:::

As duas reduções reaproveitam um aprendiz em que você confia. O um contra todos roda esse aprendiz \(k\) vezes em todas as \(m\) mensagens, e prever consulta \(k\) filtros. O todos os pares roda \(\binom k2\) vezes em \((k-1)m\) mensagens no total, e prever consulta \(\binom k2\). E as duas têm a mesma fraqueza: **nenhum filtro fica sabendo como a resposta dele vai ser combinada com as outras.**
:::

## Tente ser o filtro de trabalho

Mensagem de verdade é difícil de imaginar, então vamos encolher até caber na tela. Agora cada mensagem é um ponto, dois scores inventados. As pessoais enchem um disco de raio 1 em volta de \((-5, 5)\), as de trabalho, um disco em volta de \((0, 5)\), e as promoções, um disco em volta de \((5, 5)\), espalhadas por igual dentro de cada um. De todas as mensagens, 40% são pessoais, 20% de trabalho e 40% promoções.

Os filtros pessoal e de promoções têm vida mansa, uma linha vertical cada e nenhum erro. O serviço duro fica com você: você é o filtro de trabalho, uma linha reta só, “trabalho” de um lado, “não é trabalho” do outro. Dizer não para tudo erra 20% das mensagens, as de trabalho. Tente fazer melhor que isso.

[[lab]]

Não deu, e ninguém consegue. **Na disputa entre trabalho e o resto, a melhor linha é a que diz não para tudo.**

O truque todo é este. O disco do trabalho fica exatamente no meio dos outros dois, então uma linha não consegue entrar mais fundo no trabalho do que nos *dois* vizinhos. Qualquer fatia das mensagens de trabalho que a linha pegue, ela pega pelo menos a mesma fatia de um vizinho, e esse vizinho tem o dobro de mensagens. Todo ganho sai pelo dobro do preço.

**Proposição (a pasta do meio não tem semiespaço bom).** No mundo dos três discos, todo semiespaço tem erro de pelo menos 20% na pergunta “é trabalho ou não?”, e só chega a exatamente 20% pegando mensagens de trabalho com probabilidade zero.

::: fold A prova, com a figura e a fórmula
[[diagram:ova-trap]]

*Prova.* Os dois filtros constantes, sempre sim e sempre não, têm erros de 80% e 20%, então não contrariam o enunciado. Qualquer outro semiespaço é \(H = \{\mathbf x : \langle \mathbf u, \mathbf x \rangle + b > 0\}\), com \(\mathbf u\) de comprimento 1, e ele diz “trabalho” dentro de \(H\). Uma mensagem da pasta \(i\) é o centro \(\mathbf c_i\) do disco mais um passo \(\mathbf z\), uniforme no disco unitário. Ela cai em \(H\) quando \(\langle \mathbf u, \mathbf z \rangle + t_i > 0\), em que \(t_i = \langle \mathbf u, \mathbf c_i \rangle + b\) é a distância com sinal do centro até a linha. Um disco uniforme é igual em todas as direções, então a chance disso só depende de \(t_i\). Chame de \(g(t_i)\). Um \(t\) maior só aumenta o evento, então \(g\) nunca diminui, e \(0 \le g \le 1\). Agora some os erros:

::: formula
\[ \part{err}{\operatorname{err}(H)} = \part{left}{0.4\, \part{g}{g(t_1)}} + \part{right}{0.4\, g(t_3)} + \part{miss}{0.2\,\bigl(1 - g(t_2)\bigr)}. \]

```python
import math

cap = lambda t: math.acos(t) - t * math.sqrt(1 - t * t)
<<g|g = lambda t: 1 - cap(t) / math.pi>>
t1 = t2 = t3 = -0.5
<<err|err>> = <<left|0.4 * g(t1)>> + <<right|0.4 * g(t3)>> + <<miss|0.2 * (1 - g(t2))>>
print(round(g(-0.5), 3), round(err, 3))
```

```text
0.196 0.317
```

- g: A fatia do disco de uma pasta que fica dentro de \(H\), quando o centro está \(t\) para dentro (negativo: para fora).
  Here: a linha \(x_2 = 5.5\) com o “sim” acima deixa todo centro 0,5 para fora, e \(g(-0.5) = 0.196\).
- left: Mensagens pessoais chamadas de trabalho por engano: os 40% delas vezes a fatia de dentro.
  Here: \(0.4 \times 0.196\).
- right: O mesmo para as promoções.
  Here: \(0.4 \times 0.196\).
- miss: Mensagens de trabalho deixadas de fora.
  Here: \(0.2 \times 0.804\).
- err: O erro do semiespaço.
  Here: 0,317, pior que dizer não.
- all: O que ele deixa entrar por engano, mais as mensagens de trabalho que deixa de fora. (No Python, os decimais levam ponto no lugar da vírgula.)
  Here: `0.196 0.317`.
:::

Agora a geometria. O centro do trabalho é o ponto médio dos outros dois, \(\mathbf c_2 = (\mathbf c_1 + \mathbf c_3)/2\), e \(t\) depende do centro por um produto interno e um deslocamento, então \(t_2 = (t_1 + t_3)/2\). Uma média não passa dos dois números ao mesmo tempo, logo \(\max(t_1, t_3) \ge t_2\). E \(g\) nunca diminui, logo \(g(t_1) + g(t_3) \ge g(\max(t_1, t_3)) \ge g(t_2)\). Ponha isso no erro:

\[ \operatorname{err}(H) \ge 0.4\, g(t_2) + 0.2 - 0.2\, g(t_2) = 0.2 + 0.2\, g(t_2) \ge 0.2. \]
Tip: Os dois termos dos vizinhos somam pelo menos 0,4 g(t₂). Junte os dois termos com g(t₂) (0,4 menos 0,2) e depois jogue fora o que sobra, que nunca é negativo.

A igualdade obriga \(g(t_2) = 0\): o semiespaço pega mensagens de trabalho com probabilidade zero. \(\blacksquare\)

Com a linha \(x_2 = 5.5\): o erro, 0,317, é pelo menos \(0.2 + 0.2 \times 0.196 = 0.239\), que é pelo menos 0,2.
:::

::: fold O mesmo experimento com dados: 360 direções, todos os limiares
```python
import math
import random

rng, centers = random.Random(1), [(-5, 5), (0, 5), (5, 5)]
def draw():
    y = rng.choices([0, 1, 2], weights=[4, 2, 4])[0]
    a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())
    x = (centers[y][0] + r * math.cos(a),
         centers[y][1] + r * math.sin(a))
    return x, (1 if y == 1 else -1)
S = [draw() for _ in range(2_000)]
best = len(S)
for t in (math.radians(deg) for deg in range(360)):
    err = sum(y == -1 for _, y in S)
    c, s = math.cos(t), math.sin(t)
    for _, y in sorted((c * x[0] + s * x[1], y) for x, y in S):
        err += 1 if y == 1 else -1
        best = min(best, err)
work = sum(y == 1 for _, y in S)
print(f"{best / len(S):.3f} {work / len(S):.3f}")
```

Ele imprime `0.210 0.210`: nesta amostra, a melhor linha encontrada erra exatamente a fatia que é de trabalho, que é o quanto custa dizer não.
:::

Agora junte os três filtros. Numa mensagem de trabalho, o pessoal diz não, o de promoções diz não, e o melhor filtro de trabalho diz não. É um empate de três nãos, e a regra da “primeira pasta” arquiva a mensagem em pessoal. **Com essa regra de desempate, toda mensagem de trabalho vai para a pasta errada: 20% de todas as mensagens, com três filtros que são, cada um, o melhor possível.**

A sua colega já tem um remendo pronto: “Desempate no sorteio. É justo com todo mundo.”

::: guess
Com desempate ao acaso, que fatia de todas as mensagens o um contra todos arquiva errado?

- Continua 20%: Uma mensagem de trabalho é um empate entre três pastas, e um sorteio acerta de vez em quando.
+ Cerca de 13%: Isso. O sorteio cai em trabalho uma vez em três, então dois terços das mensagens de trabalho continuam perdidas.
- Cerca de 7%: Isso é um terço das mensagens de trabalho. Um terço é a fatia que se perde ou a que se salva?
- Perto de 0%: Os três filtros continuam dizendo a mesma coisa sobre toda mensagem de trabalho. Com que frequência um sorteio justo entre três cai em trabalho?

---

\(\tfrac23 \times 20\% = 13.3\%\). Mensagens pessoais e promoções levam um sim cada e nunca empatam. Um desempate mais justo só espalha o estrago: duas em cada três mensagens de trabalho continuam perdidas.
:::

Ou então seja esperto: quando os três disserem não, mande a mensagem para trabalho. Nestes discos, isso não erra nada! Mas é sorte do desenho: só uma pasta fica sem dono, e você sabe qual porque olhou. Agora ponha duas pastas pequenas no meio da fila, com 35%, 15%, 15% e 35% das mensagens. Pelo mesmo argumento, os dois filtros do meio dizem não para tudo. As duas pastas recebem os mesmos quatro nãos, então, seja qual for a escolhida pela sua regra de reserva, a outra se perde: pelo menos 15% de todas as mensagens, com qualquer desempate. Os filtros é que têm que mudar.

## Um score por pasta

Será que linhas retas simplesmente não conseguem separar este mundo? Pare de fazer quatro perguntas de sim ou não. Dê a cada pasta a própria lista de pesos, \(\mathbf w_{\text{trabalho}}\), \(\mathbf w_{\text{pessoal}}\) e assim por diante, deixe cada uma dar um **score** à mensagem e arquive onde o score for o maior. Na figura, cada lista é uma seta. Leve a fatia arquivada errado a 0%.

[[lab-arrows]]

Com as três setas certas, toda mensagem cai no lugar. As regras estavam lá o tempo todo: na língua da lição 5, o erro de aproximação de “ganha o maior score” é zero aqui. O um contra todos, com um aprendiz binário perfeito e empates indo para pessoal, nunca acha essas regras. **O defeito está em como as peças são treinadas, e não no que elas conseguem dizer.** Cada filtro tirou nota na própria pergunta, e ninguém deu nota à combinação.

::: fold Três setas que funcionam, conferidas na mão e em 10.000 mensagens
\[ \mathbf w_{\text{pessoal}} = \left(-\tfrac{1}{\sqrt 2}, \tfrac{1}{\sqrt 2}\right), \quad \mathbf w_{\text{trabalho}} = (0, 1), \quad \mathbf w_{\text{promoções}} = \left(\tfrac{1}{\sqrt 2}, \tfrac{1}{\sqrt 2}\right). \]
Tip: Três setas de comprimento 1: para cima e à esquerda, direto para cima, para cima e à direita.

Uma mensagem de trabalho \((x_1, x_2)\) fica com score \(x_2\) em trabalho, \((x_2 - x_1)/\sqrt 2\) em pessoal e \((x_1 + x_2)/\sqrt 2\) em promoções. Trabalho ganha das duas exatamente quando \((\sqrt 2 - 1)\, x_2 > |x_1|\). No disco do trabalho, \(x_2 \ge 4\) e \(|x_1| \le 1\), e \(0.414 \times 4 = 1.66 > 1\), então trabalho sempre ganha. Uma mensagem pessoal tem \(x_1 \le -4\) e \(x_2 \le 6\): ela ganha de trabalho porque \(-x_1 \ge 4 > 0.414 \times 6\), e ganha de promoções porque \(x_1 < 0\). Promoções é a imagem no espelho. Nenhum erro.

Aqui estão os três aprendizes nas mesmas 10.000 mensagens. As pastas são 0, 1, 2, da esquerda para a direita.

```python
import math
import random

rng, centers = random.Random(0), [(-5, 5), (0, 5), (5, 5)]
def draw():
    y = rng.choices([0, 1, 2], weights=[4, 2, 4])[0]
    a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())
    return (centers[y][0] + r * math.cos(a),
            centers[y][1] + r * math.sin(a)), y
S = [draw() for _ in range(10_000)]
h = [lambda x: x[0] < -2.5, lambda x: False, lambda x: x[0] > 2.5]
ova = lambda x: max(range(3), key=lambda i: (h[i](x), -i))
pair = {(0, 1): -2.5, (0, 2): 0.0, (1, 2): 2.5}
wins = lambda x, i: sum((x[0] < c) == (i == a) for (a, b), c
                        in pair.items() if i in (a, b))
allpairs = lambda x: max(range(3), key=lambda i: wins(x, i))
s = 1 / math.sqrt(2)
W = [(-s, s), (0, 1), (s, s)]
mv = lambda x: max(range(3), key=lambda i: W[i][0] * x[0]
                   + W[i][1] * x[1])
for p in (ova, allpairs, mv):
    print(f"{sum(p(x) != y for x, y in S) / len(S):.3f}")
```

Ele imprime `0.200`, `0.000` e `0.000`: um contra todos, todos os pares, uma seta por pasta. O todos os pares sobrevive neste mundo porque cada par de discos pode ser separado por uma linha. Em geral, ele tem o mesmo ponto cego: cada filtro dele vê duas pastas e nunca fica sabendo como o voto é contado.
:::

Então o remédio é treinar todas as listas **juntas**, com um objetivo só: a pasta certa tem que ter o maior score.

::: formula
\[ \part{h}{h_{\mathbf w}(\mathbf x)} = \part{argmax}{\operatorname*{argmax}_{y \in \mathcal Y}} \part{score}{\langle \mathbf w_y, \mathbf x \rangle}. \]

```python
w = [(2, 0, -1), (0, 3, 0), (-1, 0, 2), (-2, -1, 3)]
x = (1, 2, 0)
<<score|scores = [sum(a * b for a, b in zip(w_y, x)) for w_y in w]>>
<<h|folder>> = <<argmax|scores.index(max(scores)) + 1>>
print(scores, folder)
```

```text
[2, 6, -1, -4] 2
```

- score: Os pesos da pasta \(y\) contra a mensagem: multiplique as entradas que se correspondem e some. Um número por pasta.
  Here: a pasta 2 fica com \(0 \cdot 1 + 3 \cdot 2 + 0 \cdot 0 = 6\).
- argmax: Qual pasta tem o maior número.
  Here: a segunda.
- h: A resposta do separador. O \(\mathbf w\) pequenininho diz que pesos ele usa.
  Here: pasta 2.
- all: Dê score a toda pasta e fique com a melhor.
  Here: scores 2, 6, \(-1\), \(-4\), então pasta 2.
:::

Você já conhece a versão de duas pastas: um semiespaço escolhe \(+1\) ou \(-1\), o que tiver o maior score. A novidade é que os scores são comparados entre si, então o aprendiz precisa acertar uns *em relação aos outros*.

::: fold A receita geral: mapeamentos de features sensíveis à classe
Empilhe as \(k\) listas num vetor comprido \(\mathbf w\), e fica assim.

[[diagram:multivector]]

Essa figura tem uma descrição bem arrumada. **Um mapeamento de features sensível à classe é uma função \(\Psi: \mathcal X \times \mathcal Y \to \mathbb R^d\)**: ela recebe uma mensagem *e* uma pasta candidata e devolve uma lista de \(d\) números que dizem o quanto aquela pasta combina com aquela mensagem.

**Definição (preditor linear multiclasse).** Dados \(\Psi\) e um vetor de pesos \(\mathbf w \in \mathbb R^d\), o preditor linear multiclasse devolve

::: formula
\[ h_{\mathbf w}(\mathbf x) = \part{argmax}{\operatorname*{argmax}_{y \in \mathcal Y}} \part{score}{\langle \mathbf w, \part{psi}{\Psi(\mathbf x, y)} \rangle}. \]

```python
<<psi|psi = {"work": (2, 0), "personal": (0, 1), "promotions": (1, 1)}>>
w = (1, 3)
<<score|score = {y: w[0] * v[0] + w[1] * v[1] for y, v in psi.items()}>>
print(score, <<argmax|max(score, key=score.get)>>)
```

```text
{'work': 2, 'personal': 3, 'promotions': 4} promotions
```

- psi: Os números de uma mensagem junto com uma pasta candidata.
  Here: três candidatas, dois números cada.
- score: O mesmo \(\mathbf w\) transforma a lista de cada candidata num número só.
  Here: 2, 3 e 4.
- argmax: A candidata com o maior score.
  Here: promoções.
- all: Um score por pasta, ganha o mais alto.
  Here: promoções.
:::

**A construção multivetorial.** Pegue \(\mathbf x \in \mathbb R^n\), pastas de \(1\) a \(k\) e \(d = nk\). Corte as \(d\) posições em \(k\) blocos de \(n\), copie a mensagem no bloco \(y\) e ponha zeros em todo o resto:

::: formula
\[ \Psi(\mathbf x, y) = [\, \part{before}{\underbrace{0, \dots, 0}_{(y-1)n}},\ \part{msg}{\underbrace{x_1, \dots, x_n}_{n}},\ \part{after}{\underbrace{0, \dots, 0}_{(k-y)n}} \,]. \]

```python
k, n, x, y = 4, 3, (1, 2, 0), 2
psi = <<before|[0] * ((y - 1) * n)>> + <<msg|list(x)>> + <<after|[0] * ((k - y) * n)>>
print(psi, len(psi))
```

```text
[0, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 0] 12
```

- before: Um bloco de \(n\) zeros para cada pasta antes de \(y\).
  Here: \(y = 2\), então um bloco de três.
- msg: A própria mensagem.
  Here: \((1, 2, 0)\) no bloco 2.
- after: Um bloco de zeros para cada pasta depois de \(y\).
  Here: dois blocos.
- all: \(k\) vagas, com a mensagem na vaga \(y\). No total, \(kn\) números.
  Here: 12 números.
:::

Corte \(\mathbf w\) nos mesmos blocos, \(\mathbf w = [\mathbf w_1; \dots; \mathbf w_k]\). Só o bloco \(y\) encontra alguma coisa que não é zero, então

\[ \langle \mathbf w, \Psi(\mathbf x, y) \rangle = \langle \mathbf w_y, \mathbf x \rangle. \]
Tip: O produto interno comprido, nas kn entradas, é igual ao curto, entre os pesos da pasta y e a mensagem, porque todas as outras entradas de Ψ são zero.

É a regra de “uma lista por pasta”, e o nome vem da pilha de vetores.

**Um semiespaço é o caso de dois rótulos.** Com \(\mathcal Y = \{\pm 1\}\) e \(\Psi(\mathbf x, y) = y\mathbf x\):

::: formula
\[ h(\mathbf x) = \part{argmax}{\operatorname*{argmax}_{y \in \{\pm 1\}}} \part{score}{\langle \mathbf w, \part{flip}{y\mathbf x} \rangle}. \]

```python
w, x = (2, -1), (1, 1)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
score = {y: <<score|dot(w, <<flip|[y * xi for xi in x]>>)>> for y in (1, -1)}
print(score, <<argmax|max(score, key=score.get)>>)
```

```text
{1: 1, -1: -1} 1
```

- flip: A mensagem para \(+1\), a imagem dela no espelho para \(-1\).
  Here: \((1, 1)\) e \((-1, -1)\).
- score: \(y \langle \mathbf w, \mathbf x \rangle\): os dois scores são opostos.
  Here: 1 e \(-1\).
- argmax: Ganha o positivo, que é o sinal de \(\langle \mathbf w, \mathbf x \rangle\). Com score 0 os dois empatam, o caso de fronteira da lição 9a.
  Here: \(+1\).
- all: O semiespaço, escrito como uma disputa entre dois rótulos.
  Here: 1.
:::

**A classe de hipóteses.** Deixe os pesos num conjunto \(W\), por exemplo a bola \(W = \{\mathbf w : \|\mathbf w\| \le B\}\) dos vetores de comprimento no máximo \(B\).

::: formula
\[ \part{class}{\mathcal H_{\Psi, W}} = \left\{ \part{pred}{\mathbf x \mapsto \operatorname*{argmax}_{y \in \mathcal Y} \langle \mathbf w, \Psi(\mathbf x, y) \rangle} \;:\; \part{allowed}{\mathbf w \in W} \right\}. \]

```python
import math

psi = {"work": (2, 0), "personal": (0, 1), "promotions": (1, 1)}
def predictor(w):
    <<pred|s = {y: w[0] * v[0] + w[1] * v[1] for y, v in psi.items()}>>
    <<pred|return max(s, key=s.get)>>
<<class|H>> = {w: predictor(w) for w in ((1, 0), (0, 1), (1, 3))
     <<allowed|if math.hypot(*w) <= 1>>}
print(H)
```

```text
{(1, 0): 'work', (0, 1): 'personal'}
```

- pred: A função que manda uma mensagem para a pasta de maior score. (\(\mapsto\) se lê “é levado a”.)
  Here: um preditor por vetor de pesos.
- allowed: Só valem pesos em \(W\). Os dois-pontos se leem “tal que”.
  Here: com \(B = 1\), \((1, 3)\) tem comprimento 3,16 e não entra.
- class: O conjunto de todos esses preditores.
  Here: dois dos três candidatos. (\((0, 1)\) empata pessoal e promoções; a primeira ganha.)
- all: Todo separador que sai ao encaixar pesos permitidos. Com \(\Psi = y\mathbf x\) e \(W = \mathbb R^d\), são os semiespaços homogêneos.
  Here: dois separadores.
:::

É na escolha de \(\Psi\) que entra o que você já sabe: o viés indutivo da lição 1, de roupa nova.
:::

::: fold Um Ψ que entende de palavras: TF-IDF
O mapa multivetorial não supõe nada. Aqui está um que conhece texto. Fixe um dicionário. \(\mathrm{TF}(j, \mathbf x)\), a **frequência do termo**, é quantas vezes a palavra \(j\) aparece na mensagem. \(\mathrm{DF}(j, y)\), a **frequência de documento**, é quantas vezes ela aparece nas mensagens de treino que *não* são do assunto \(y\). Com \(m\) mensagens de treino, a entrada \(j\) de \(\Psi(\mathbf x, y)\) é

::: formula
\[ \part{psi}{\Psi_j(\mathbf x, y)} = \part{tf}{\mathrm{TF}(j, \mathbf x)} \part{idf}{\log\left( \frac{m}{\part{df}{\mathrm{DF}(j, y)}} \right)}. \]

```python
import math

S = [("meeting agenda meeting", "work"), ("agenda sale", "work"),
     ("dinner with mom", "personal"),
     ("dinner meeting", "personal"),
     ("sale sale agenda", "promo"), ("dinner sale", "promo")]
words, m = ["meeting", "agenda", "dinner", "sale"], len(S)
def DF(word, y):
    return <<df|sum(t.split().count(word) for t, c in S if c != y)>>
x = "agenda for the meeting about the meeting room"
for y in ("work", "personal", "promo"):
    print(y, <<psi|[round(<<tf|x.split().count(word)>>
                    * <<idf|math.log(m / DF(word, y))>>, 2)
              for word in words]>>)
```

```text
work [3.58, 1.79, 0.0, 0.0]
personal [2.2, 0.69, 0.0, 0.0]
promo [1.39, 1.1, 0.0, 0.0]
```

- tf: Quantas vezes a palavra está nesta mensagem.
  Here: “meeting” duas vezes.
- df: O quanto a palavra é comum fora do assunto \(y\).
  Here: “meeting” aparece uma vez fora de trabalho, três vezes fora de promoções.
- idf: Grande quando a palavra é rara fora de \(y\). O logaritmo natural não deixa uma palavra rara tomar conta.
  Here: \(\log 6\) para trabalho, \(\log 2\) para promoções.
- psi: Uma entrada por palavra do dicionário.
  Here: \(2 \log 6 = 3.58\) como indício de trabalho, \(2 \log 2 = 1.39\) de promoções.
- all: “Quantas vezes a palavra está nesta mensagem” vezes “o quanto ela é rara fora deste assunto”.
  Here: com quaisquer pesos positivos, trabalho ganha.
:::

Isso é a **frequência do termo vezes o inverso da frequência de documento**, TF-IDF. O tamanho é o do dicionário, sejam quantos forem os assuntos. A fórmula precisa de \(\mathrm{DF}(j, y) > 0\): uma palavra que nunca aparece fora de um assunto ganharia uma entrada infinita, então sistemas de verdade tratam esse caso à parte.
:::

## Um erro com etiqueta de preço

Até aqui, um erro é um erro, mas a Ana discorda. Uma mensagem de trabalho em pessoal é um incômodo, uma mensagem de trabalho no spam é um prazo perdido, e uma newsletter na pasta errada é um “tanto faz”.

Então os usuários preencheram uma tabela de preços:

[[diagram:cost]]

**Definição (perda sensível a custo).** Um **custo** é uma função \(\Delta(y', y) \ge 0\), a perda de prever a pasta \(y'\) quando a certa é \(y\), com \(\Delta(y, y) = 0\). Contar erros é o caso especial em que toda pasta errada custa 1.

(\(\Delta\) é o delta maiúsculo do grego.) Para que se dar ao trabalho? Pegue dois separadores que erram 4 mensagens em 100 cada um. Um joga quatro mensagens de trabalho no spam, uma conta de 4. O outro arquiva quatro newsletters em pessoal, uma conta de 0,8. O número de erros é o mesmo, e a conta é cinco vezes menor.

O risco empírico agora é o **custo médio** nas suas mensagens rotuladas, e o risco verdadeiro é o custo médio na próxima mensagem que chegar.

::: fold Os dois riscos por extenso
::: formula
\[ \part{emp}{L_S(h)} = \frac{1}{m} \sum_{i=1}^m \part{cost}{\Delta(h(\mathbf x_i), y_i)}, \qquad \part{true}{L^\Delta_{\mathcal D}(h)} = \part{expect}{\mathbb E_{(\mathbf x, y) \sim \mathcal D}}\left[ \Delta(h(\mathbf x), y) \right]. \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
<<cost|delta = lambda yp, y: C[y][yp]>>
pairs = [(0, 0), (3, 0), (1, 2)]
<<emp|L_S>> = sum(delta(yp, y) for yp, y in pairs) / len(pairs)
D = [(0.5, (0, 0)), (0.3, (1, 2)), (0.2, (3, 0))]
<<true|L_D>> = <<expect|sum(p * delta(yp, y) for p, (yp, y) in D)>>
print(round(L_S, 3), round(L_D, 3))
```

```text
0.4 0.26
```

- cost: Quanto custa a resposta de \(h\), dada a pasta certa. No código, as pastas são 0 trabalho, 1 pessoal, 2 promoções, 3 spam, em pares (prevista, certa).
  Here: trabalho arquivado como spam custa 1.
- emp: Some os custos nas suas \(m\) mensagens rotuladas e divida por \(m\).
  Here: \((0 + 1 + 0.2)/3 = 0.4\).
- expect: A média numa mensagem nova, cada mensagem possível pesada pela frequência com que chega.
  Here: 50% arquivadas certo, 30% promoções arquivadas como pessoais, 20% trabalho arquivado como spam.
- true: O que os usuários sentem. O \(\Delta\) em cima diz de que custo se tira a média.
  Here: \(0.5 \times 0 + 0.3 \times 0.2 + 0.2 \times 1 = 0.26\).
- all: A mesma média, uma vez nas suas mensagens e outra em todas as futuras.
  Here: `0.4 0.26`.
:::
:::

## Faça a pasta certa ganhar por uma boa distância

Esta parte é mais difícil. Ela tem uma ideia só, e os blocos dobrados podem esperar.

O plano óbvio é o ERM: escolher os pesos com o menor custo médio nas mensagens de treino. Quando nenhum peso acerta todas, achar esses pesos é, em geral, computacionalmente difícil, igual com os semiespaços. Então faça o que a [lição 12b](../../12b-convex-learnability/3-page/3-page.html) fez: minimize uma função **substituta**, mais amigável, que nunca fica abaixo do custo.

::: fold Se algum peso acerta tudo: um programa linear, e um Perceptron
Digamos que os pesos possam ser qualquer vetor (\(W = \mathbb R^d\)) e que algum \(\mathbf w\) arquive certo toda mensagem de treino, como único vencedor. Achar um desses é resolver estas desigualdades:

::: formula
\[ \part{every}{\forall i \in [m],\ \forall y \in \mathcal Y \setminus \{y_i\}}: \quad \part{right}{\langle \mathbf w, \Psi(\mathbf x_i, y_i) \rangle} > \part{other}{\langle \mathbf w, \Psi(\mathbf x_i, y) \rangle}. \]

```python
k, n = 4, 5
w = [int(i == y) for y in range(k) for i in range(n)]
sc = lambda x, y: sum(w[y * n + j] * x[j] for j in range(n))
for x, yi in [((2, 0, 0, 0, 1), 0), ((1, 1, 0, 0, 1), 1)]:
    print([<<right|sc(x, yi)>> > <<other|sc(x, y)>> <<every|for y in range(k) if y != yi>>])
print(12 * (k - 1))
```

```text
[True, True, True]
[False, True, True]
36
```

- every: \(\forall\) se lê “para todo”, e \(\mathcal Y \setminus \{y_i\}\) é “toda pasta menos a certa”.
  Here: três rivais por mensagem.
- right: O score da pasta certa. Aqui \(\Psi\) é o mapa multivetorial, e cada pasta escuta a própria contagem de palavra.
  Here: 2 na primeira mensagem.
- other: O score de uma rival.
  Here: na segunda mensagem, uma pessoal, trabalho empata com pessoal em 1.
- all: Toda mensagem, toda rival: a pasta certa fica com um score estritamente maior.
  Here: um conjunto de doze mensagens e quatro pastas daria \(12 \times 3 = 36\) desigualdades.
:::

São \(m(k - 1)\) desigualdades lineares. O sinal estrito não atrapalha, pela mudança de escala da lição 9a: se algum \(\mathbf w\) satisfaz todas, seja \(\gamma > 0\) a menor das diferenças, que são em número finito, e \(\mathbf w / \gamma\) ganha em todo lugar por pelo menos 1. Então é um **programa linear**. Existe também um Perceptron multiclasse, com uma cota de erros como a da lição 9a: você vai provar isso nos problemas.
:::

O que a substituta deve exigir? Mais do que “a pasta certa em primeiro”. Exija que a pasta certa ganhe de cada rival **por pelo menos o quanto custaria confundir as duas**. Trabalho tem que ganhar de spam por 1, e promoções só precisa ganhar das outras por 0,2. Essa distância de score entre a pasta certa e uma rival é a **margem**, a palavra da lição 15a.

O que os preços mudam? Pegue uma newsletter (pasta certa: promoções) em que promoções fica com score 1, spam com 0,5 e as outras com 0. Com todo erro custando 1, ainda faltam \(1 + 0.5 - 1 = 0.5\), e o treino continua empurrando. Com a tabela de preços, a conta é \(0.2 + 0.5 - 1\), abaixo de zero: o treino deixa a newsletter em paz e gasta os empurrões em outro lugar. Uma mensagem de trabalho em que a pasta trabalho passa o spam por essa mesma diferença é cobrada em 0,5 com a tabela ou sem ela.

A predição nunca olha os preços: ganha o maior score. Os preços agem no treino e na nota.

[[diagram:hinge-margin]]

Quando uma rival chega perto demais, a gente cobra o que faltou, e cobra pela pior rival. Isso é a **perda hinge generalizada**. Aqui está ela com uma lista de pesos por pasta, numa mensagem de trabalho que fala “prize” (prêmio) duas vezes. Ela fica com score 1 em trabalho, 0 em pessoal e em promoções e 2 em spam.

::: formula
\[ \part{loss}{\ell(\mathbf w, (\mathbf x, y))} = \part{worst}{\max_{y' \in \mathcal Y}} \Bigl( \part{cost}{\Delta(y', y)} + \part{lead}{\langle \mathbf w_{y'}, \mathbf x \rangle - \langle \mathbf w_y, \mathbf x \rangle} \Bigr). \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
scores = [1, 0, 0, 2]
y = 0
terms = [<<cost|C[y][yp]>> + <<lead|scores[yp] - scores[y]>>
         <<worst|for yp in range(4)>>]
<<loss|loss>> = <<worst|max(terms)>>
print(terms, loss)
```

```text
[0, -0.5, -0.5, 2] 2
```

- lead: Quanto a rival \(y'\) passa da pasta certa. Negativo quando fica atrás.
  Here: spam passa trabalho por \(2 - 1 = 1\).
- cost: Quanto custaria arquivar ali, pela tabela de preços.
  Here: 1 para spam, 0,5 para pessoal e para promoções.
- worst: Teste toda pasta e fique com a maior. A própria pasta certa dá \(0 + 0\), então a perda nunca é negativa.
  Here: os quatro termos são 0, \(-0.5\), \(-0.5\) e 2.
- loss: A perda hinge generalizada nesta mensagem.
  Here: 2, enquanto o custo de arquivar como spam é 1.
- all: O custo da pior rival mais a vantagem dela sobre a pasta certa.
  Here: `[0, -0.5, -0.5, 2] 2`.
:::

Por que é seguro minimizar isso? **A perda nunca é menor que o custo da pasta que o separador escolhe de fato.** A pasta escolhida fica com pelo menos o mesmo score que a certa, então o termo dela já é pelo menos o custo dela, e o máximo é pelo menos esse termo. E a perda é zero exatamente quando toda margem é larga o bastante.

Ela também é convexa em \(\mathbf w\), e é isso que permite o treino. Assim, as quatro perguntas separadas do um contra todos viram **uma pergunta só, sobre todas as pastas de uma vez**.

::: fold A definição geral, e a prova de que ela é um teto para o custo
**Definição (perda hinge generalizada).** Para um mapa sensível à classe \(\Psi\) e um custo \(\Delta\):

::: formula
\[ \part{loss}{\ell(\mathbf w, (\mathbf x, y))} = \part{worst}{\max_{y' \in \mathcal Y}} \left( \part{cost}{\Delta(y', y)} + \part{lead}{\langle \mathbf w, \Psi(\mathbf x, y') - \Psi(\mathbf x, y) \rangle} \right). \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
k, n = 4, 5
def psi(x, y):
    return [0] * (y * n) + list(x) + [0] * ((k - 1 - y) * n)
w = [int(i == y) for y in range(k) for i in range(n)]
x, y = (1, 0, 0, 2, 1), 0
def lead(yp):
    return <<lead|sum(a * (b - c) for a, b, c
               in zip(w, psi(x, yp), psi(x, y)))>>
<<loss|loss>> = <<worst|max(<<cost|C[y][yp]>> + lead(yp) for yp in range(k))>>
print(loss)
```

```text
2
```

- lead: O score de \(y'\) menos o score de \(y\), escrito como um produto interno só.
  Here: 1 para spam.
- cost: O preço de responder \(y'\).
  Here: 1 para spam.
- worst: O maior entre todas as pastas.
  Here: ganha o termo do spam.
- loss: Chame de \(\ell\).
  Here: 2, a mesma mensagem de cima.
- all: A mesma fórmula de cima, para qualquer \(\Psi\).
  Here: `2`.
:::

*Prova de que \(\ell \ge \Delta(h_{\mathbf w}(\mathbf x), y)\).*

::: steps
**A escolhida fica com pelo menos o score da verdadeira.** \(\langle \mathbf w, \Psi(\mathbf x, y) \rangle \le \langle \mathbf w, \Psi(\mathbf x, h_{\mathbf w}(\mathbf x)) \rangle\).
Why: o preditor devolve uma pasta com o maior score, seja qual for o desempate.

**Então somar a diferença só pode aumentar.** \(\Delta(h_{\mathbf w}(\mathbf x), y) \le \Delta(h_{\mathbf w}(\mathbf x), y) + \langle \mathbf w, \Psi(\mathbf x, h_{\mathbf w}(\mathbf x)) - \Psi(\mathbf x, y) \rangle\).
Why: somamos um número que, pelo passo 1, não é negativo.

**O máximo é pelo menos cada um dos termos.** O lado direito é o termo \(y' = h_{\mathbf w}(\mathbf x)\), então é no máximo \(\ell(\mathbf w, (\mathbf x, y))\). \(\blacksquare\)
Why: um máximo sobre todas as pastas inclui essa.
:::

O termo \(y' = y\) é \(0\), então \(\ell \ge 0\). E \(\ell = 0\) exatamente quando todos os outros termos são no máximo 0:

::: formula
\[ \part{every}{\forall y' \neq y}: \quad \part{right}{\langle \mathbf w, \Psi(\mathbf x, y) \rangle} \ge \part{rival}{\langle \mathbf w, \Psi(\mathbf x, y') \rangle} + \part{cost}{\Delta(y', y)}. \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
scores, y = [2, 0, 0, 0], 0
ok = [<<right|scores[y]>> >= <<rival|scores[yp]>> + <<cost|C[y][yp]>>
      <<every|for yp in range(4) if yp != y>>]
print(ok)
```

```text
[True, True, True]
```

- every: Toda pasta rival.
  Here: pessoal, promoções, spam.
- right: O score da pasta certa.
  Here: 2.
- rival: O score da rival.
  Here: 0 cada.
- cost: A margem que aquela rival exige.
  Here: 0,5, 0,5 e 1.
- all: A pasta certa ganha de cada rival por pelo menos o custo da confusão.
  Here: as três valem, então a perda é 0.
:::

E aí o teto também é justo: \(0 \le \Delta(h_{\mathbf w}(\mathbf x), y) \le \ell = 0\). Com uma tabela de preços em que toda pasta errada custa alguma coisa, como a sua, toda margem é positiva, então \(h_{\mathbf w}(\mathbf x) = y\).

Uma conferência em quatro mensagens, com cada pasta escutando a própria palavra (contagens de “meeting”, “mom”, “sale”, “prize” e um 1 constante; pastas 0 trabalho, 1 pessoal, 2 promoções, 3 spam):

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1],
     [.2, .2, 0, .2], [.5, .5, .2, 0]]
k, n = 4, 5
w = [int(i == y) for y in range(k) for i in range(n)]
score = lambda x, y: sum(w[y * n + j] * x[j] for j in range(n))
h = lambda x: max(range(k), key=lambda y: score(x, y))
def hinge(x, y):
    return max(C[y][yp] + score(x, yp) - score(x, y)
               for yp in range(k))
S = [((2, 0, 0, 0, 1), 0), ((1, 1, 0, 0, 1), 1),
     ((0, 0, 1, 1, 1), 3), ((1, 0, 0, 2, 1), 0)]
for x, y in S:
    print(h(x), C[y][h(x)], round(hinge(x, y), 2))
```

Cada linha impressa é predição, custo, perda: `0 0 0`, `0 0.5 0.5`, `2 0.2 0.2`, `3 1 2`. A segunda é uma mensagem pessoal que empata com trabalho e vai para trabalho. A última é uma mensagem de trabalho com “prize” duas vezes, arquivada como spam: custo 1, perda 2, porque a perda também conta o quanto spam passou na frente.
:::

::: fold Convexa e Lipschitz (o que o treino precisa), e por que se chama hinge
Da lição 12a: uma função é **convexa** quando o segmento de reta entre dois pontos do gráfico nunca passa por baixo do gráfico, e **\(\rho\)-Lipschitz** quando mover a entrada de uma certa distância move a saída no máximo \(\rho\) vezes essa distância.

**Proposição (convexa e Lipschitz).** Para uma mensagem e uma pasta fixas, \(\mathbf w \mapsto \ell(\mathbf w, (\mathbf x, y))\) é convexa e \(\rho\)-Lipschitz, com \(\rho = \max_{y' \in \mathcal Y} \|\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\|\).

*Prova.* Para cada \(y'\), o termo \(f_{y'}(\mathbf w) = \Delta(y', y) + \langle \mathbf w, \Psi(\mathbf x, y') - \Psi(\mathbf x, y) \rangle\) é afim em \(\mathbf w\) (uma constante mais um produto interno), logo convexo. \(\ell\) é o máximo desses termos, e a lição 12a mostrou que o máximo de funções convexas é convexo.

Para a parte Lipschitz, cada \(f_{y'}\) muda no máximo \(\rho\) vezes a distância percorrida, por Cauchy-Schwarz. Para o máximo, seja \(y^*\) uma pasta com \(\ell(\mathbf u) = f_{y^*}(\mathbf u)\). Então

\[ \ell(\mathbf u) - \ell(\mathbf v) \le f_{y^*}(\mathbf u) - f_{y^*}(\mathbf v) \le \rho\, \|\mathbf u - \mathbf v\|. \]
Tip: Em v, o máximo é pelo menos o termo de y*, então subtrair esse termo no lugar do máximo só pode aumentar a diferença; depois use a cota Lipschitz desse termo afim.

Troque \(\mathbf u\) com \(\mathbf v\) para o outro sentido. \(\blacksquare\)

No mapa multivetorial, \(\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\) tem \(\mathbf x\) num bloco e \(-\mathbf x\) em outro, então \(\rho = \sqrt 2\, \|\mathbf x\|\). Na mensagem do “prize”, isso é \(\sqrt{2 \times 6} = 3.464\). Uma conferência com dois vetores de pesos aleatórios, imprimindo os três números da cadeia:

```python
import math
import random

rng, k, n = random.Random(1), 4, 5
x, y = (1, 0, 0, 2, 1), 0
sc = lambda w, yy: sum(w[yy * n + j] * x[j] for j in range(n))
f = lambda w, yp: int(yp != y) + sc(w, yp) - sc(w, y)
ell = lambda w: max(f(w, yp) for yp in range(k))
u, v = ([rng.gauss(0, 1) for _ in range(k * n)] for _ in "uv")
ys = max(range(k), key=lambda yp: f(u, yp))
rho = math.sqrt(2) * math.hypot(*x)
print(round(ell(u) - ell(v), 3), round(f(u, ys) - f(v, ys), 3),
      round(rho * math.dist(u, v), 3))
```

Ele imprime `0.65 3.954 19.433`.

**O caso de dois rótulos é a hinge da lição 15b.** Tome \(\mathcal Y = \{\pm 1\}\), custo 1 por erro e \(\Psi(\mathbf x, y) = y\mathbf x / 2\). O termo \(y' = y\) é 0. O termo \(y' = -y\) é \(1 - y\langle \mathbf w, \mathbf x \rangle\). O maior dos dois é \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\). (O \(1/2\) deixa a diferença entre os dois scores em \(y \langle \mathbf w, \mathbf x \rangle\), e não no dobro.)

```python
import random

rng = random.Random(0)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
psi = lambda x, y: [y * xi / 2 for xi in x]
def g_hinge(w, x, y):
    s = lambda yp: dot(w, psi(x, yp))
    return max(int(yp != y) + s(yp) - s(y) for yp in (-1, 1))
gap = 0.0
for _ in range(10_000):
    w = [rng.gauss(0, 1) for _ in range(3)]
    x = [rng.gauss(0, 1) for _ in range(3)]
    y = rng.choice((-1, 1))
    hinge = max(0, 1 - y * dot(w, x))
    gap = max(gap, abs(g_hinge(w, x, y) - hinge))
print(f"{gap:.1e}")
```

Ele imprime `8.9e-16`, poeira de ponto flutuante: as duas perdas concordam.
:::

## Treine todas as pastas juntas

A perda é convexa e Lipschitz, então daqui em diante o serviço é do [SGD](../../14a-gradient-descent/3-page/3-page.html) da lição 14a, uma mensagem de cada vez:

1. Ache a pior rival, a pasta \(\hat y\) que ganha o máximo.
2. Se for a pasta certa, não faça nada.
3. Se não for, empurre os pesos da pasta certa na direção da mensagem e os pesos de \(\hat y\) para longe dela.

É o instinto do Perceptron, com a tabela de preços decidindo quem é a pior rival. Um empurrão na mão, na mensagem do “prize” (um “meeting”, dois “prize”, o 1 constante: comprimento ao quadrado 6), com passo 0,1. A pior rival é spam, então os pesos de trabalho ganham um décimo da mensagem e os de spam perdem esse tanto. O score de trabalho sobe de 1 para 1,6, o de spam cai de 2 para 1,4, e a perda cai de 2 para \(1 + 1.4 - 1.6 = 0.8\).

E existe uma promessa, como na lição 14a, sobre a **média** de todos os pesos pelo caminho: **com mensagens novas suficientes, e um passo escolhido de acordo, o custo esperado dessa média nas mensagens novas fica no máximo um pouco acima da melhor perda hinge generalizada esperada que pesos até um comprimento escolhido alcançam, e você escolhe quão pouco.** (A promessa é na média das execuções de treino.) Com mensagens de comprimento no máximo 1 e pesos no máximo 5, 10.000 mensagens bastam para esse pouco ser 0,1. O número de pastas não entra nessa conta.

::: fold Veja o treino em doze mensagens
Três por pasta, contagens de “meeting”, “mom”, “sale”, “prize” e um 1 constante (a constante deixa uma pasta largar na frente):

```python
import random

X = [(2, 0, 0, 0), (3, 0, 1, 0), (1, 0, 0, 0), (0, 2, 0, 0),
     (1, 1, 0, 0), (0, 3, 1, 0), (0, 0, 2, 0), (0, 0, 3, 1),
     (1, 0, 2, 0), (0, 0, 0, 2), (0, 0, 1, 3), (0, 1, 0, 2)]
S = [(x + (1,), i // 3) for i, x in enumerate(X)]
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
k, n, eta, T = 4, 5, 0.05, 5_000
sc = lambda w, x, y: sum(w[y * n + j] * x[j] for j in range(n))
loss = lambda w, x, y, yp: C[y][yp] + sc(w, x, yp) - sc(w, x, y)
w, wbar, rng = [0.0] * (k * n), [0.0] * (k * n), random.Random(0)
for t in range(T):
    wbar = [a + b / T for a, b in zip(wbar, w)]
    x, y = rng.choice(S)
    yh = max(range(k), key=lambda yp: loss(w, x, y, yp))
    for j in range(n):
        w[yh * n + j] -= eta * x[j]
        w[y * n + j] += eta * x[j]
h = lambda x: max(range(k), key=lambda y: sc(wbar, x, y))
hinge = sum(max(loss(wbar, x, y, yp) for yp in range(k))
            for x, y in S) / len(S)
cost = sum(C[y][h(x)] for x, y in S) / len(S)
mistakes = sum(h(x) != y for x, y in S)
print(mistakes, round(cost, 3), round(hinge, 3))
```

Ele imprime `0 0.0 0.0`: nenhum erro, nenhum custo, e toda mensagem ganha pela margem inteira, nestas doze. (`wbar` é a média de todos os pesos pelo caminho, o costume da lição 14a.)
:::

::: fold O algoritmo de SGD, a garantia e o custo
```
MulticlassSGD(η, T, Δ, Ψ):
  w(1) ← 0 in R^d
  for t = 1, ..., T:
    sorteie (x, y) ~ D
    ŷ ← argmax em y' de Δ(y', y) + <w(t), Ψ(x, y') − Ψ(x, y)>
    v_t ← Ψ(x, ŷ) − Ψ(x, y)
    w(t+1) ← w(t) − η v_t
  return w̄ = (1/T) Σ_{t=1..T} w(t)
```

Um **subgradiente** é a inclinação de uma peça plana que encosta na função no seu ponto e fica abaixo dela em todo lugar. A lição 14a mostrou que, para um máximo, o gradiente de qualquer termo que alcança o máximo serve. O termo de \(y'\) tem gradiente \(\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\), daí o \(\mathbf v_t\).

**Teorema (SGD multiclasse).** Seja \(\|\Psi(\mathbf x, y)\| \le \rho/2\) para todos os \(\mathbf x, y\), sejam \(B > 0\) e \(\varepsilon > 0\), e escreva \(L^{\text{g-hinge}}_{\mathcal D}(\mathbf w)\) para a perda hinge generalizada esperada. Rode o MulticlassSGD com

::: formula
\[ \part{steps}{T \ge \frac{\part{size}{B^2 \rho^2}}{\part{acc}{\varepsilon^2}}} \quad \text{e} \quad \part{eta}{\eta = \sqrt{\frac{B^2}{\rho^2 T}}}. \]

```python
import math

<<size|B, rho = 5, 2>>
for <<acc|eps in (0.1, 0.05)>>:
    <<steps|T = math.ceil(B**2 * rho**2 / eps**2)>>
    <<eta|eta = math.sqrt(B**2 / (rho**2 * T))>>
    print(eps, T, round(eta, 4))
```

```text
0.1 10000 0.025
0.05 40000 0.0125
```

- size: Uma bola de pesos maior, ou features maiores, pedem mais passos.
  Here: \(B = 5\), \(\rho = 2\).
- acc: Quanto acima do melhor você aceita ficar.
  Here: 0,1 e depois 0,05.
- steps: O número de passos, uma mensagem nova cada.
  Here: 10.000, e quatro vezes isso para a metade do \(\varepsilon\).
- eta: O tamanho do passo, que encolhe como \(1/\sqrt T\).
  Here: 0,025 e depois 0,0125.
- all: Passos suficientes, e o tamanho de passo correspondente.
  Here: `0.1 10000 0.025`.
:::

Então \(\mathbb E\left[ L^\Delta_{\mathcal D}(h_{\bar{\mathbf w}}) \right] \le \mathbb E\left[ L^{\text{g-hinge}}_{\mathcal D}(\bar{\mathbf w}) \right] \le \min_{\|\mathbf u\| \le B} L^{\text{g-hinge}}_{\mathcal D}(\mathbf u) + \varepsilon\).

*Prova.* Pela desigualdade triangular, \(\|\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\| \le \rho/2 + \rho/2\), então a perda é convexa e \(\rho\)-Lipschitz pela proposição sobre a perda hinge generalizada, e \(\mathbf v_t\) é um subgradiente dela em \(\mathbf w^{(t)}\). Essas são as condições da garantia da lição 14a para SGD em problemas convexos, Lipschitz e limitados, que dá a desigualdade da direita. A da esquerda é \(\Delta \le \ell\), tomada em esperança. \(\blacksquare\)

**Custo.** Um passo calcula um score para cada pasta: tempo \(O(|\mathcal Y|\, d)\) para um \(\Psi\) geral, mais \(O(d)\) para a atualização. Com o mapa multivetorial, são \(O(kn)\) para os scores e \(O(n)\) para a atualização, que mexe em dois blocos. A memória é \(O(d)\), e prever é um argmax, \(O(|\mathcal Y|\, d)\).
:::

::: fold O outro aprendiz: o SVM multiclasse e a garantia dele
A minimização da perda regularizada da lição 13a, aplicada a esta perda, é o **SVM multiclasse**:

```
MulticlassSVM(S, λ, Δ, Ψ):
  entrada: (x_1, y_1), ..., (x_m, y_m)
  parâmetros: λ > 0, custo Δ, mapa sensível à classe Ψ
  resolva:
    w = argmin em w de R^d de
        λ ||w||^2 + (1/m) Σ_i max em y' de
            ( Δ(y', y_i) + <w, Ψ(x_i, y') − Ψ(x_i, y_i)> )
  saída: h_w(x) = argmax em y de <w, Ψ(x, y)>
```

O objetivo é convexo, então qualquer otimizador convexo resolve. Sobre a qualidade, a desigualdade de oráculo da lição 13b diz que, para uma perda convexa e \(\rho\)-Lipschitz, a regra \(A\) que minimiza \(L_S(\mathbf w) + \lambda\|\mathbf w\|^2\) satisfaz, para todo \(\mathbf w^*\) fixo,

::: formula
\[ \part{left}{\mathbb E_{S \sim \mathcal D^m}\left[ L_{\mathcal D}(A(S)) \right]} \le \part{best}{L_{\mathcal D}(\mathbf w^*)} + \part{len}{\lambda \|\mathbf w^*\|^2} + \part{data}{\frac{2\rho^2}{\lambda m}}. \]

```python
import math

L_star, norm, rho, m = 0.05, 5, 2, 10_000
lam = math.sqrt(2 * rho**2 / (norm**2 * m))
terms = [<<best|L_star>>, <<len|lam * norm**2>>, <<data|2 * rho**2 / (lam * m)>>]
<<left|bound>> = sum(terms)
print([round(t, 3) for t in terms], round(bound, 3))
```

```text
[0.05, 0.141, 0.141] 0.333
```

- best: A perda de quaisquer pesos fixos que você quiser, escolhidos antes de ver os dados.
  Here: 0,05.
- len: O preço do comprimento deles.
  Here: 0,141, com o \(\lambda\) que o teorema abaixo escolhe.
- data: O preço de ter só \(m\) exemplos.
  Here: 0,141.
- left: A perda verdadeira esperada do aprendiz, na média das amostras de treino.
  Here: no máximo 0,333.
- all: Em média, tão bom quanto quaisquer pesos fixos, a menos de uma multa pelo comprimento e uma pela amostra.
  Here: 0,333.
:::

**Teorema (SVM multiclasse).** Seja \(\|\Psi(\mathbf x, y)\| \le \rho/2\) para todos os \(\mathbf x, y\), seja \(B > 0\), e rode o SVM multiclasse com \(\lambda = \sqrt{2\rho^2/(B^2 m)}\) em \(S \sim \mathcal D^m\), obtendo \(\mathbf w = A(S)\). Então

::: formula
\[ \part{cost}{\mathbb E_{S}\left[ L^\Delta_{\mathcal D}(h_{\mathbf w}) \right]} \le \part{hinge}{\mathbb E_{S}\left[ L^{\text{g-hinge}}_{\mathcal D}(\mathbf w) \right]} \le \part{best}{\min_{\mathbf u: \|\mathbf u\| \le B} L^{\text{g-hinge}}_{\mathcal D}(\mathbf u)} + \part{price}{\sqrt{\frac{8\rho^2 B^2}{m}}}. \]

```python
import math

rho, B, m, <<best|best>> = 2, 5, 10_000, 0.05
<<price|price = math.sqrt(8 * rho**2 * B**2 / m)>>
print(round(price, 3), round(best + price, 3))
```

```text
0.283 0.333
```

- cost (no code): O que os usuários sentem: o custo esperado nas mensagens novas.
  Here: o número que a gente quer limitar.
- hinge (no code): A perda hinge esperada dos mesmos pesos, que é em cima dela que o aprendiz trabalha.
  Here: ela fica acima do custo.
- best: O melhor risco hinge dentro da bola.
  Here: digamos 0,05.
- price: O preço de aprender com \(m\) exemplos.
  Here: 0,283, os dois termos de 0,141 de cima.
- all: Custo esperado no máximo igual à perda hinge esperada, que é no máximo a melhor da bola mais o preço.
  Here: no máximo 0,333.
:::

*Prova.* A perda é convexa e \(\rho\)-Lipschitz, pela desigualdade triangular e pela proposição de cima. **Desigualdade da esquerda:** \(\Delta(h_{\mathbf w}(\mathbf x), y) \le \ell\) em toda mensagem, então vale depois da média em \(\mathcal D\), e depois em \(S\). **Desigualdade da direita:** use a desigualdade de oráculo com qualquer \(\mathbf u\) com \(\|\mathbf u\| \le B\) no lugar de \(\mathbf w^*\). Então \(\lambda\|\mathbf u\|^2 \le \lambda B^2\), e este \(\lambda\) deixa as duas multas iguais:

\[ \lambda B^2 = \sqrt{\frac{2\rho^2 B^2}{m}}, \qquad \frac{2\rho^2}{\lambda m} = \frac{2\rho^2}{m} \sqrt{\frac{B^2 m}{2\rho^2}} = \sqrt{\frac{2\rho^2 B^2}{m}}. \]
Tip: Substitua λ. À esquerda, B² vai para dentro da raiz e cancela em parte; à direita, dividir por λ inverte a fração, e sai a mesma raiz.

A soma das duas é \(\sqrt{8\rho^2 B^2/m}\), e isso vale para todo \(\mathbf u\) assim, logo para o melhor. \(\blacksquare\)

(Os números servem para mensagens em escala tal que \(\|\mathbf x\| \le 1\): aí o mapa multivetorial tem \(\|\Psi\| \le 1\), então \(\rho = 2\).)
:::

## Conserte o bug

Hora de colocar as pastas no ar. Esta sala de correio é um pouco mais real que os discos: quatro nuvens de pontos que se sobrepõem, dois scores por mensagem, com o spam, a menor pasta, espremido entre trabalho e promoções.

O time também deu um upgrade no um contra todos: arquiva pelo score mais alto, e não pelo primeiro sim. Você pode entregar esse, ou o SGD multiclasse treinado para contar erros, ou o SGD multiclasse treinado na tabela de preços (nestas mensagens, os dois últimos quase empatam: a tabela de preços quase não ajuda aqui). Entregue o que entregar, os usuários querem por escrito: **com 95% de confiança, um custo de no máximo 0,06**. Para provar isso, você usa mensagens novas, rotuladas na mão, que o separador nunca viu, e cada rótulo custa dinheiro.

Você sabe como isso funciona desde a [lição 11](../../11-model-selection/3-page/3-page.html). Congele o separador e depois teste. Um custo fica entre 0 e 1, então, com probabilidade de pelo menos \(1 - \delta\), o custo verdadeiro é no máximo

::: formula
\[ \part{cert}{\text{certificado}} = \part{meas}{\text{custo médio nas mensagens novas}} + \part{margin}{\sqrt{\frac{\log(2/\part{delta}{\delta})}{2\, \part{m}{m_t}}}}. \]

```python
import math

<<delta|delta = 0.05>>
for <<m|m in (500, 2_000, 3_000)>>:
    <<margin|margin = math.sqrt(math.log(2 / delta) / (2 * m))>>
    print(m, round(margin, 4))
```

```text
500 0.0607
2000 0.0304
3000 0.0248
```

- delta: A chance que você aceita de a promessa estar errada.
  Here: 0,05.
- m: Quantos rótulos novos você compra. Escolha antes de olhar para eles.
  Here: 500, 2.000 ou 3.000.
- margin: A faixa de segurança, a folga, que encolhe como um sobre a raiz quadrada de \(m_t\). \(\log\) é o logaritmo natural.
  Here: 0,030 com 2.000 rótulos.
- meas (no code): Quanto o separador congelado custou de fato, em média, nesses rótulos.
  Here: o laboratório mede.
- cert (no code): O número que você pode assinar.
  Here: tem que ser no máximo 0,06.
- all: Custo medido mais uma folga que rótulos novos encolhem.
  Here: o código imprime a folga para três tamanhos.
:::

[[lab-act2]]

## Resumindo, e o próximo bug

Com o certificado assinado, é isto que você leva da sala.

::: recap
- O um contra todos dá nota a cada filtro na própria pergunta, então o time de filtros pode falhar onde existe um separador perfeito. A pasta do meio, de três, mostrou isso.
- Dê a cada pasta os próprios pesos e treine todas juntas: ganha o maior score.
- Quando os erros custam diferente, exija uma margem tão larga quanto o custo. A perda hinge generalizada cobra pela pior falta, nunca fica abaixo do custo e é convexa, então o SGD consegue treinar nela.
- O número de pastas não aparece por si só na garantia.
:::

Com as pastas no ar, sobrou um pedido. A Ana tinha feito no primeiro dia: as mensagens importantes no topo da caixa de entrada. O time já tinha tentado. Treinaram mais um filtro de sim ou não, “é importante?”, e puseram os sins dele primeiro. O relatório é glorioso: **98% das respostas dele estão certas.** Aí você repara que 2% das mensagens são importantes, e que o filtro aprendeu a dizer não para cada uma delas. Ele é inútil, e está orgulhoso. Com o que se deve treinar e avaliar uma *ordem*? É a lição 17b.

## Ainda com fôlego?

O que vem agora é assunto novo, grande o bastante para você encarar só depois de descansar.

### Uma pasta para cada linha

O time de produto de novo: mensagens compridas devem aparecer com a saudação e a assinatura recolhidas. Então o filtro precisa marcar *cada linha* como saudação, corpo ou assinatura. Agora o rótulo de uma mensagem de \(r\) linhas é uma sequência inteira de \(r\) marcas. Com 3 marcas, uma mensagem de 5 linhas tem 243 rótulos possíveis, e uma de 20 linhas, mais de três bilhões.

Isso é **predição de saída estruturada**: predição multiclasse em que \(\mathcal Y\) é enorme, mas tem um formato que dá para aproveitar. São três preocupações. Overfitting com bilhões de rótulos? Já está resolvido: as garantias nunca pedem \(|\mathcal Y|\), só que \(\Psi\) continue limitado e que pesos de comprimento modesto possam se sair bem. E prever e treinar, que fazem um argmax sobre todas essas sequências? Isso pede um \(\Psi\), e um custo, montados com peças **locais**. (Ler uma palavra escrita à mão, uma letra por imagem, é o exemplo clássico do mesmo problema.)

Descreva a linha \(t\) com \(n\) features de sim ou não (começa com “Oi”? termina com vírgula?), a coluna \(t\) de uma tabela \(\mathbf x\). O rótulo é \(\mathbf y = (y_1, \dots, y_r)\), cada \(y_t\) uma de \(q\) marcas. O custo é a fração das linhas marcadas errado, \(\Delta(\mathbf y', \mathbf y) = \frac1r \sum_{t=1}^r \mathbb 1[y_t \neq y'_t]\).

A nossa mensagem de sempre tem cinco linhas: “Hi Ana,” / “The budget is attached.” / “Numbers are final.” / “Thanks,” / “Ben” (ou seja: um oi para a Ana, o orçamento vai anexo, os números são definitivos, um obrigado e o nome). Uma tabela pequena acha a melhor marcação sem testar as 243:

[[diagram:trellis]]

Confira uma célula: corpo na linha 2. O melhor caminho até ela vem de “saudação” na linha 1, que vale 3. A linha 2 como corpo soma 4 (2 porque tem três palavras ou mais, 2 porque corpo gosta de vir depois de saudação), e dá 7.

::: fold O que as features contam
O mapa \(\Psi\) tem \(nq + q^2\) entradas de dois tipos. O **tipo 1** soma a feature \(i\) nas linhas marcadas \(j\) (pode aprender que “começa com Hi” sugere saudação). O **tipo 2** conta quantas vezes a marca \(i\) vem depois da marca \(j\) (pode aprender que uma saudação nunca vem depois de uma assinatura). Os dois são divididos pelo número de linhas:

::: formula
\[ \part{one}{\Psi_{i,j,1}(\mathbf x, \mathbf y)} = \frac{1}{r} \sum_{t=1}^r \part{feat}{x_{i,t}}\, \part{tag}{\mathbb 1[y_t = j]}, \qquad \part{two}{\Psi_{i,j,2}(\mathbf x, \mathbf y)} = \frac{1}{r} \sum_{t=2}^r \part{pair}{\mathbb 1[y_t = i]\, \mathbb 1[y_{t-1} = j]}. \]

```python
<<feat|comma = [1, 0, 0, 1, 0]>>
tags = [0, 1, 1, 2, 2]
r = len(tags)
<<one|type1>> = [sum(comma[t] * <<tag|(tags[t] == j)>> for t in range(r)) / r
         for j in range(3)]
<<pair|pairs = [(tags[t], tags[t - 1]) for t in range(1, r)]>>
<<two|print(type1, pairs.count((1, 1)) / r, pairs.count((2, 1)) / r)>>
```

```text
[0.2, 0.0, 0.2] 0.2 0.2
```

- feat: A feature \(i\) da linha \(t\). No código, as marcas são 0 saudação, 1 corpo, 2 assinatura.
  Here: “termina com vírgula” vale nas linhas 1 e 4.
- tag: 1 quando a linha \(t\) tem a marca \(j\).
  Here: linhas marcadas saudação, corpo, corpo, assinatura, assinatura.
- one: Quanto da feature está em linhas com aquela marca, por linha.
  Here: 0,2 para saudação, 0 para corpo, 0,2 para assinatura.
- pair: 1 quando a linha \(t\) tem a marca \(i\) e a linha anterior tem a marca \(j\). A soma começa na linha 2.
  Here: corpo depois de corpo acontece uma vez.
- two: Quantas vezes a marca \(i\) vem depois da marca \(j\), por linha.
  Here: corpo depois de corpo 0,2, assinatura depois de corpo 0,2.
- all: O que cada marca recebe, e que marcas vêm depois de quais.
  Here: `[0.2, 0.0, 0.2] 0.2 0.2`.
:::

Cada termo olha uma linha e, no máximo, a marca anterior. Dê a essa peça de uma linha o nome \(\phi\), com \(y_0 = 0\) como um símbolo de início que não é marca:

::: formula
\[ \part{one}{\phi_{i,j,1}(\mathbf x, y_t, y_{t-1}) = x_{i,t}\, \mathbb 1[y_t = j]}, \qquad \part{two}{\phi_{i,j,2}(\mathbf x, y_t, y_{t-1}) = \mathbb 1[y_t = i]\, \mathbb 1[y_{t-1} = j]}. \]

```python
comma, tags, r = [1, 0, 0, 1, 0], [0, 1, 1, 2, 2], 5
<<one|phi = [comma[t] * (tags[t] == 0) for t in range(r)]>>
<<two|follows = [int(t > 0 and tags[t] == 1 and tags[t - 1] == 1)
           for t in range(r)]>>
print(phi, sum(phi) / r, follows)
```

```text
[1, 0, 0, 0, 0] 0.2 [0, 0, 1, 0, 0]
```

- one: A parte de uma linha numa entrada do tipo 1.
  Here: a peça vírgula-em-saudação é 1 só na linha 1.
- two: A parte de uma linha numa entrada do tipo 2. Em \(t = 1\) é 0, já que nenhuma marca é igual ao símbolo de início.
  Here: corpo depois de corpo acontece na linha 3.
- all: A contribuição de uma linha. (\(\phi\) também precisa saber para qual linha \(t\) está olhando; a gente não escreve isso.) A média nas linhas dá \(\Psi\).
  Here: a soma sobre 5, 0,2, bate com a entrada de cima.
:::

Então \(\Psi(\mathbf x, \mathbf y) = \frac1r \sum_{t=1}^r \phi(\mathbf x, y_t, y_{t-1})\), e, como \(1/r\) não muda quem ganha,

::: formula
\[ h_{\mathbf w}(\mathbf x) = \part{argmax}{\operatorname*{argmax}_{\mathbf y \in \mathcal Y}} \part{sum}{\sum_{t=1}^r} \part{line}{\langle \mathbf w, \phi(\mathbf x, y_t, y_{t-1}) \rangle}. \]

```python
import itertools

LINES = ["Hi Ana,", "The budget is attached.",
         "Numbers are final.", "Thanks,", "Ben"]
F = [lambda s: s.startswith(("Hi", "Dear")),
     lambda s: s.endswith(","), lambda s: len(s.split()) >= 3,
     lambda s: s.istitle() and len(s.split()) == 1]
x = [[int(f(s)) for s in LINES] for f in F]
w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]
def line(t, s, p):
    <<line|emit = sum(w1[i][s] * x[i][t] for i in range(4))>>
    <<line|return emit + (w2[s][p] if t > 0 else 0)>>
total = lambda y: <<sum|sum(line(t, y[t], y[t - 1]) for t in range(5))>>
best = <<argmax|max(itertools.product(range(3), repeat=5), key=total)>>
print(best, total(best), total((1, 1, 1, 1, 1)))
```

```text
(0, 1, 1, 2, 2) 17 3
```

- line: O score de uma linha, dadas a marca dela e a anterior. `w1` pontua features contra marcas, `w2`, marca depois de marca.
  Here: os pesos foram postos na mão para este exemplo.
- sum: O score de uma sequência inteira de marcas.
  Here: tudo corpo soma 3.
- argmax: A melhor de todas as \(q^r\) sequências. O código testa as 243, que é o que a gente quer evitar.
  Here: saudação, corpo, corpo, assinatura, assinatura, com 17.
- all: A sequência de marcas cujos scores de linha somam mais.
  Here: `(0, 1, 1, 2, 2) 17 3`.
:::
:::

::: fold A tabela que acha a melhor marcação: programação dinâmica
Para uma marca \(s\) e uma linha \(u\), seja \(M_{s,u}\) o melhor score de qualquer jeito de marcar as primeiras \(u\) linhas terminando em \(s\):

::: formula
\[ \part{m}{M_{s,u}} = \part{max}{\max_{(y_1, \dots, y_u):\, \part{last}{y_u = s}}} \part{sum}{\sum_{t=1}^u \langle \mathbf w, \phi(\mathbf x, y_t, y_{t-1}) \rangle}. \]

```python
x = [[1, 0, 0, 0, 0], [1, 0, 0, 1, 0], [0, 1, 1, 0, 0],
     [0, 0, 0, 1, 1]]
w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]
emit = lambda t, s: sum(w1[i][s] * x[i][t] for i in range(4))
prefix = {y1: <<sum|emit(0, y1) + emit(1, 1) + w2[1][y1]>>
          <<max|for y1 in range(3)>>}
<<m|M>> = <<max|max(prefix.values())>>
<<last|print>>(prefix, M)
```

```text
{0: 7, 1: 1, 2: 1} 7
```

- sum: O score das primeiras \(u\) linhas com uma escolha de marcas.
  Here: \(u = 2\), um score para cada marca da linha 1.
- last: Só entram as sequências cuja última marca é \(s\).
  Here: a linha 2 está fixa em corpo, e o dicionário impresso é indexado pela marca da linha 1.
- max: A melhor delas.
  Here: saudação e depois corpo, 7.
- m: Uma célula da tabela.
  Here: \(M_{\text{corpo},2} = 7\).
- all: O melhor que dá para fazer nas primeiras \(u\) linhas se a linha \(u\) tem que ser \(s\).
  Here: 7.
:::

O melhor score completo é \(\max_s M_{s,r}\), e cada coluna sai da anterior:

::: formula
\[ \part{m}{M_{s,u}} = \part{max}{\max_{s'}} \left( \part{prev}{M_{s',u-1}} + \part{step}{\langle \mathbf w, \phi(\mathbf x, s, s') \rangle} \right). \]

```python
<<prev|M1 = [3, -2, 0]>>
x2 = [0, 0, 1, 0]
w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]
<<step|step = [sum(w1[i][1] * x2[i] for i in range(4)) + w2[1][p]
        for p in range(3)]>>
<<m|M>> = <<max|max(M1[p] + step[p] for p in range(3))>>
print(M1, step, M)
```

```text
[3, -2, 0] [4, 3, 1] 7
```

- prev: O melhor score das linhas anteriores, terminando em cada marca.
  Here: a coluna 1 é 3, \(-2\), 0.
- step: O score desta linha com a marca \(s\) depois da marca \(s'\).
  Here: para entrar em corpo: 4, 3 e 1.
- max: Teste toda marca anterior.
  Here: \(3 + 4 = 7\) ganha.
- m: A célula nova, o mesmo 7 de antes, com três somas.
  Here: 7.
- all: Melhor jeito de terminar aqui: melhor jeito de terminar uma linha antes, mais um passo.
  Here: `[3, -2, 0] [4, 3, 1] 7`.
:::

*Por que vale.* Divida uma sequência terminada em \(s\) nas primeiras \(u - 1\) marcas, que terminam em algum \(s'\), e no último termo \(\langle \mathbf w, \phi(\mathbf x, s, s') \rangle\). O último termo só depende das marcas anteriores por meio de \(s'\). Então, para um \(s'\) fixo, o melhor total é o melhor prefixo terminado em \(s'\), que é \(M_{s',u-1}\), mais o último termo. O máximo sobre \(s'\) cobre toda sequência. Para \(u = 1\) não há prefixo: \(M_{s,1} = \langle \mathbf w, \phi(\mathbf x, s, 0) \rangle\). Lembre qual \(s'\) ganhou, e dá para refazer a melhor sequência de trás para a frente.

```
TagLines(x, w):
  for s in marcas:  M[s, 1] ← <w, φ(x, s, 0)>
  for u = 2, ..., r:
    for s in marcas:
      I[s, u] ← argmax em s' de M[s', u−1] + <w, φ(x, s, s')>
      M[s, u] ← M[I[s, u], u−1] + <w, φ(x, s, I[s, u])>
  y_r ← argmax em s de M[s, r]
  for u = r, r−1, ..., 2:  y_{u−1} ← I[y_u, u]
  return (y_1, ..., y_r)
```

**Custo.** São \(qr\) células, cada uma um máximo sobre \(q\) marcas anteriores: \(O(rq^2)\) avaliações. A parte das features, \(\sum_i w_{i,s,1} x_{i,t}\), custa \(O(n)\) uma vez por célula, então são \(O(rqn + rq^2)\) de tempo e \(O(qr)\) de memória, contra \(O(q^r \, r(n+q))\) para testar toda sequência. Uma conferência contra a força bruta, com pesos aleatórios:

```python
import itertools
import random

rng, q, r, n = random.Random(3), 3, 6, 4
x = [[rng.randint(0, 3) for _ in range(r)] for _ in range(n)]
w1 = [[rng.gauss(0, 1) for _ in range(q)] for _ in range(n)]
w2 = [[rng.gauss(0, 1) for _ in range(q)] for _ in range(q)]
def phi(t, s, sp):
    emit = sum(w1[i][s] * x[i][t] for i in range(n))
    return emit + (w2[s][sp] if t > 0 else 0)
score = lambda y: sum(phi(t, y[t], y[t - 1]) for t in range(r))
brute = max(itertools.product(range(q), repeat=r), key=score)
M, I = [[phi(0, s, None) for s in range(q)]], []
for t in range(1, r):
    via = lambda s, p: M[-1][p] + phi(t, s, p)
    arg = lambda s: max(range(q), key=lambda p: via(s, p))
    I.append([arg(s) for s in range(q)])
    M.append([via(s, I[-1][s]) for s in range(q)])
y = [max(range(q), key=lambda s: M[-1][s])]
for t in range(r - 2, -1, -1):
    y.insert(0, I[t][y[0]])
print(tuple(y) == brute, brute, round(score(brute), 3))
```

Ele imprime `True (2, 1, 2, 1, 2, 1) 24.458`: depois da primeira coluna, \(5 \times 3 \times 3\) passinhos acham o mesmo vencedor que as 729 sequências.

O **treino** precisa do outro argmax, o de dentro do SGD: \(\operatorname{argmax}_{\mathbf y'} \Delta(\mathbf y', \mathbf y) + \langle \mathbf w, \Psi(\mathbf x, \mathbf y') \rangle\). O nosso custo também é uma soma nas linhas, então a mesma tabela resolve, com um termo a mais por célula.
:::

### Mão na massa

::: fold Desafio 1: as pastas
```python
import math
import random

def draw(rng):
    centers = [(-5, 5), (0, 5), (5, 5)]
    y = rng.choices([0, 1, 2], weights=[4, 2, 4])[0]
    a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())
    return (centers[y][0] + r * math.cos(a),
            centers[y][1] + r * math.sin(a)), y

X = [(2, 0, 0, 0), (3, 0, 1, 0), (1, 0, 0, 0), (0, 2, 0, 0),
     (1, 1, 0, 0), (0, 3, 1, 0), (0, 0, 2, 0), (0, 0, 3, 1),
     (1, 0, 2, 0), (0, 0, 0, 2), (0, 0, 1, 3), (0, 1, 0, 2)]
MAIL = [(x + (1,), i // 3) for i, x in enumerate(X)]
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
delta = lambda yp, y: C[y][yp]

def best_halfspace(S): ...
def one_versus_all(S, k, A): ...
def all_pairs(S, k, A): ...
def multivector_psi(x, y, k): ...
def predict(w, x, psi, k): ...
def generalized_hinge(w, x, y, psi, delta, k): ...
def multiclass_sgd(S, psi, delta, k, d, eta, T, rng): ...

if __name__ == "__main__":
    rng = random.Random(0)
    S = [draw(rng) for _ in range(600)]
    fresh = [draw(rng) for _ in range(3000)]
    err = lambda h: sum(h(x) != y for x, y in fresh) / len(fresh)
    assert 0.15 < err(one_versus_all(S, 3, best_halfspace)) < 0.25
    assert err(all_pairs(S, 3, best_halfspace)) < 0.01
    assert multivector_psi((1, 2), 1, 3) == [0, 0, 1, 2, 0, 0]
    psi = lambda x, y: multivector_psi(x, y, 4)
    w = [int(i == j) for j in range(4) for i in range(5)]
    four = [((2, 0, 0, 0, 1), 0), ((1, 1, 0, 0, 1), 1),
            ((0, 0, 1, 1, 1), 3), ((1, 0, 0, 2, 1), 0)]
    hinges = [generalized_hinge(w, x, y, psi, delta, 4)
              for x, y in four]
    assert [round(h, 9) for h in hinges] == [0, 0.5, 0.2, 2]
    wbar = multiclass_sgd(MAIL, psi, delta, 4, 20, 0.05, 5000,
                          random.Random(0))
    assert all(predict(wbar, x, psi, 4) == y for x, y in MAIL)
    avg = sum(generalized_hinge(wbar, x, y, psi, delta, 4)
              for x, y in MAIL) / len(MAIL)
    assert avg < 0.01
    print("ok")
```

- `best_halfspace(S)` recebe pontos rotulados \(\pm 1\), testa 360 direções e todos os limiares e devolve o filtro com menos erros.
- `one_versus_all` e `all_pairs` seguem as duas reduções, com empates para a menor pasta.
- `multiclass_sgd` segue o MulticlassSGD a partir de \(\mathbf w = \mathbf 0\), sorteia com `rng.choice` e devolve a média \(\bar{\mathbf w}\).

Depois rode o seu SGD em `MAIL` com todo erro custando 1, em vez da tabela de preços, e compare as margens que ele deixa entre trabalho e spam.
:::

::: fold Desafio 2: marcando linhas
```python
import random

LINES = ["Hi Ana,", "The budget is attached.",
         "Numbers are final.", "Thanks,", "Ben"]
FEATURES = [lambda s: s.startswith(("Hi", "Dear")),
            lambda s: s.endswith(","),
            lambda s: len(s.split()) >= 3,
            lambda s: s.istitle() and len(s.split()) == 1]
x = [[int(f(s)) for s in LINES] for f in FEATURES]
w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]

def score(y, x, w1, w2): ...
def brute_force(x, w1, w2, q): ...
def viterbi(x, w1, w2, q): ...

if __name__ == "__main__":
    assert viterbi(x, w1, w2, 3) == (0, 1, 1, 2, 2)
    assert viterbi(x, w1, w2, 3) == brute_force(x, w1, w2, 3)
    print(viterbi(x, w1, w2, 3))
    rng = random.Random(0)
    for _ in range(200):
        q, r, n = rng.randint(2, 4), rng.randint(1, 6), 3
        g = lambda rows, cols: [[rng.gauss(0, 1)
                                 for _ in range(cols)]
                                for _ in range(rows)]
        xs = [[rng.randint(0, 3) for _ in range(r)]
              for _ in range(n)]
        a, b = g(n, q), g(q, q)
        assert viterbi(xs, a, b, q) == brute_force(xs, a, b, q)
    print("ok")
```

As marcas são 0 saudação, 1 corpo, 2 assinatura. `x[i][t]` é a feature \(i\) da linha \(t\), `w1[i][s]`, o peso da feature \(i\) para a marca \(s\), e `w2[s][p]`, o peso da marca \(s\) depois da marca \(p\). `score` soma os scores das linhas, sem o \(1/r\). (`viterbi` é o nome usual desse método de tabela.) Depois escreva a versão de que o SGD precisa: o custo é \(1/r\) por linha errada, e essas somas não têm \(1/r\), então some 1 à célula cuja marca está errada. Confira também contra a força bruta.
:::

### Perguntas que podem ter ficado

::: questions
**Se todo filtro de sim ou não é ótimo, a combinação não é?** Não. No mundo dos discos, os três eram os melhores semiespaços para as próprias perguntas, e juntos, com empates indo para pessoal, perderam todas as mensagens de trabalho, enquanto três setas não perderam nenhuma.

**Empate não é caso raro?** Com filtros de sim ou não, era o caso principal: toda mensagem de trabalho era um empate de três. Comparar scores deixa os empates raros, mas os scores precisam ser treinados para serem comparados.

**A hinge generalizada é uma hinge por pasta, somadas?** Não. É um máximo só, sobre todas as pastas, com uma margem que cresce com o custo de cada confusão. É essa ligação entre as pastas que falta no um contra todos.

**Muitos rótulos não pedem muitos exemplos?** As duas garantias dependem de quão compridas as listas de Ψ podem ficar e de quão compridos os pesos precisam ser, e não do número de rótulos em si, e é por isso que dá para aprender sequências de marcas. O preço ainda pode entrar por qualquer uma dessas duas coisas.
:::

### Teste o que ficou

Escreva as suas respostas antes, com os motivos.

**1.** Tome \(\mathbf w = \mathbf 0\), com quaisquer \(\Psi\) e custo \(\Delta\). O que \(h_{\mathbf 0}\) prevê, e quanto é \(\ell(\mathbf 0, (\mathbf x, y))\)? Por que isso é pelo menos o custo da predição, seja qual for o desempate? Com a sua tabela de preços, quanto é numa mensagem de trabalho e numa promoção?

::: fold Confira a resposta da pergunta 1
Todo score é 0, então todas as pastas empatam e \(h_{\mathbf 0}\) devolve o que o desempate escolher. Toda vantagem é 0, logo \(\ell = \max_{y'} \Delta(y', y)\), o pior custo para aquela pasta certa. Isso é pelo menos o custo de qualquer escolha, e o primeiro passo da prova vale (com igualdade) para toda pasta. Numa mensagem de trabalho dá 1, numa promoção, 0,2. Ou seja, o SGD começa com uma perda que cobra de toda mensagem o pior caso.
:::

**2.** Na prova da pasta do meio (no bloco dobrado abaixo da linha que você traçou), o disco do trabalho ficava no meio dos vizinhos e tinha 20% das mensagens contra 40% de cada um. (a) Mude o disco do trabalho para \((-2, 5)\), ainda entre os dois, mas fora do centro. Que linha da prova muda, e a conclusão sobrevive? (b) Mantenha as posições, mas dê 50% ao trabalho e 25% a cada um dos outros. Ache um semiespaço para “é trabalho ou não” com erro abaixo de 50%. O que a prova precisa mesmo das três fatias?

::: fold Confira a resposta da pergunta 2
(a) \((-2, 5) = 0.7(-5, 5) + 0.3(5, 5)\), então \(t_2 = 0.7 t_1 + 0.3 t_3\). Continua sendo uma média ponderada, logo \(\max(t_1, t_3) \ge t_2\), e a conclusão sobrevive. Os discos continuam sem se sobrepor (os centros ficam a 3 um do outro). (b) Diga sim quando \(x_1 > -2.5\): pega todo o trabalho e as promoções e só erra nas promoções, 25%. O passo que usava as fatias era \(0.4 (g(t_1) + g(t_3)) \ge 0.2\, g(t_2)\): basta que *cada* vizinho tenha pelo menos tantas mensagens quanto o trabalho.
:::

### Dois problemas

**1. Pastas bem separadas.** Suponha que existam pontos \(\boldsymbol\mu_1, \dots, \boldsymbol\mu_k\) tais que toda mensagem da pasta \(y\) fica a uma distância de no máximo \(r \ge 1\) de \(\boldsymbol\mu_y\), e \(\|\boldsymbol\mu_i - \boldsymbol\mu_j\| \ge 4r\) para \(i \ne j\). Acrescente um 1 a cada mensagem e use o mapa multivetorial, com custo 1 por erro. Mostre que algum \(\mathbf w\) tem perda hinge generalizada zero em toda mensagem.

::: fold Uma dica para o problema 1
Tente \(\mathbf w_i = (\boldsymbol\mu_i, -\|\boldsymbol\mu_i\|^2/2)\) e complete o quadrado.
:::

::: fold Uma solução para o problema 1
\(\langle \mathbf w_i, (\mathbf x, 1) \rangle = \langle \boldsymbol\mu_i, \mathbf x \rangle - \|\boldsymbol\mu_i\|^2/2 = \tfrac12\|\mathbf x\|^2 - \tfrac12\|\mathbf x - \boldsymbol\mu_i\|^2\). Então a pasta \(y\) fica à frente da pasta \(i\) por \(\tfrac12 (\|\mathbf x - \boldsymbol\mu_i\|^2 - \|\mathbf x - \boldsymbol\mu_y\|^2)\). Agora, \(\|\mathbf x - \boldsymbol\mu_y\| \le r\), e, pela desigualdade triangular, \(\|\mathbf x - \boldsymbol\mu_i\| \ge 4r - r = 3r\). A vantagem é pelo menos \((9r^2 - r^2)/2 = 4r^2 \ge 1\), que cobre o custo 1. Então todo termo do máximo é no máximo 0, e a perda é 0.
:::

**2. O Perceptron multiclasse.**

```
MulticlassPerceptron((x_1, y_1), ..., (x_m, y_m), Ψ):
  w(1) ← 0 in R^d
  for t = 1, 2, ...:
    if algum i e y ≠ y_i têm
       <w(t), Ψ(x_i, y_i)> ≤ <w(t), Ψ(x_i, y)>:
      w(t+1) ← w(t) + Ψ(x_i, y_i) − Ψ(x_i, y)
    else:
      return w(t)
```

Suponha que algum \(\mathbf w^\star\) tenha \(\langle \mathbf w^\star, \Psi(\mathbf x_i, y_i) \rangle \ge \langle \mathbf w^\star, \Psi(\mathbf x_i, y) \rangle + 1\) para todo \(i\) e \(y \ne y_i\), e seja \(R = \max_{i,y} \|\Psi(\mathbf x_i, y_i) - \Psi(\mathbf x_i, y)\|\). Prove que ele para depois de no máximo \((R\|\mathbf w^\star\|)^2\) atualizações, e que aí arquiva certo toda mensagem de treino.

::: fold Uma dica para o problema 2
Siga a lição 9a: veja \(\langle \mathbf w^\star, \mathbf w^{(t)} \rangle\) crescer e \(\|\mathbf w^{(t)}\|^2\) crescer devagar.
:::

::: fold Uma solução para o problema 2
Cada atualização soma \(\langle \mathbf w^\star, \Psi(\mathbf x_i, y_i) - \Psi(\mathbf x_i, y) \rangle \ge 1\) a \(\langle \mathbf w^\star, \mathbf w \rangle\), então, depois de \(T\) atualizações, esse valor é pelo menos \(T\). O comprimento ao quadrado cresce o passo ao quadrado, no máximo \(R^2\), mais duas vezes \(\langle \mathbf w^{(t)}, \Psi(\mathbf x_i, y_i) - \Psi(\mathbf x_i, y) \rangle \le 0\) (foi por isso que atualizamos). Então \(\|\mathbf w\|^2 \le TR^2\). Por Cauchy-Schwarz, \(T \le \|\mathbf w^\star\| \sqrt T R\), logo \(T \le (R \|\mathbf w^\star\|)^2\). Quando ele para, nenhuma rival alcança o score da pasta certa, então \(y_i\) é o único argmax para todo \(i\).
:::
