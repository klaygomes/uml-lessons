# Compressed sensing

## Desesprema

O pessoal de conformidade continua esperando. Um cliente está contestando uma mensagem posta em quarentena, e eles precisam mostrar exatamente quais palavras da lista de vigilância ela continha, e quantas vezes. O arquivo só guardou uns poucos números espremidos.

Vamos encolher o problema deles até caber num post-it. A lista de vigilância tem seis palavras. Uma mensagem são seis contagens, nenhuma abaixo de zero, e você só pode guardar três números. Pense em três caixas, A, B e C. Cada vez que uma palavra aparece numa mensagem, ela deixa um 1 nas caixas listadas ao lado dela:

| palavra | caixas |
|---|---|
| free | A |
| prize | B |
| winner | C |
| urgent | A e B |
| claim | A e C |
| wire | B e C |

Assim, uma mensagem que diz “claim” duas vezes guarda 2 em A, nada em B e 2 em C, o que a gente escreve (2, 0, 2). Você recebe os três totais, mas não recebe a mensagem. É com você, detetive.

::: pencil
O pessoal de conformidade entrega a você (0, 4, 4) e uma pista: **só uma palavra da lista foi usada**. Qual palavra, e quantas vezes?

:::: answer Confira
“wire”, quatro vezes. É a única palavra que enche B e C e deixa A vazia. Você acabou de rodar um aperto de trás para a frente, de três números para seis contagens.
::::
:::

Fácil demais? Aqui vai o próximo caso.

::: guess
As caixas marcam (5, 3, 0), e agora a pista é mais fraca: a mensagem usou **uma ou duas** das palavras. Quantas mensagens se encaixam?

- Exatamente uma: Você deve ter achado um suspeito e parado de procurar. A caixa C está vazia, então só “free”, “prize” e “urgent” podem estar envolvidas. Experimente cada par delas.
+ Duas: Isso, e as duas são versões perfeitamente convincentes.
- Nenhuma: Comece só com “free” e “prize” e conte o que cai em A e em B.

---

“free” 5 vezes e “prize” 3 vezes dão (5, 3, 0). “free” duas vezes e “urgent” 3 vezes também. (O terceiro par, “prize” e “urgent”, precisaria de “prize” −2 vezes.) Três caixas resolveram todos os casos de uma palavra, mas não conseguem resolver este de duas.

Agora subtraia um suspeito do outro, palavra por palavra: “free” 3, “prize” 3, “urgent” −3. Passe isso pelas caixas, e as três continuam em zero. Você conheceu isso na [lição 23a](../../23a-pca-random-projections/3-page/3-page.html): uma lista no **núcleo**, uma mudança que o aperto não enxerga. Guarde essa lista, porque ela volta.
:::

Olhe o que você fez. Você em nenhum momento virou as caixas ao contrário com alguma tabela inversa. Você perguntou: **que lista curta de suspeitos explica estes totais?** Essa pergunta é a lição inteira. Ela tem nome, **compressed sensing**, e levanta mais três. Quando é que a lista curta é a única? Um computador consegue achá-la sem testar todos os conjuntos de palavras? E em que apertos você pode confiar, em vez de só torcer?

## O decodificador que borra

Primeiro, conheça o decodificador que o pessoal de conformidade já tem. A engenheira que o fez não usou a sua tabela de caixas. Ela espreme cada mensagem \(x\) com uma **matriz de compressão** \(W\), uma tabela de três linhas e seis colunas, e guarda \({y = Wx}\): três somas ponderadas das seis contagens, com uma coluna de \(W\) por palavra.

Por que não as suas caixas? Duas palavras com colunas parecidas são difíceis de distinguir, então ela quis seis colunas que apontassem para os lados mais diferentes possíveis. Em três dimensões, as seis direções mais espalhadas saem do centro de um icosaedro (o sólido de vinte faces) para seis dos cantos dele, um de cada par de cantos opostos. Os números são feios, cada coluna tem comprimento 1, e você nunca faz conta com eles na mão.

Para ter uma mensagem de volta, ela faz o que a [lição 23a](../../23a-pca-random-projections/3-page/3-page.html) sugere: entre todas as mensagens que, espremidas, dão o \(y\) guardado, devolve a de menor comprimento, \(\|x\| = \sqrt{x_1^2 + \dots + x_6^2}\). Tem uma fórmula de uma linha para isso (no bloco dobrado aqui embaixo). A gente vai chamar de **decodificador do menor comprimento**, e a resposta dele, \(\tilde x\), de mensagem recuperada.

Experimente numa mensagem que diz “urgent” duas vezes e meia e mais nada.

[[diagram:smear]]

São seis palavras, e três delas aparecem um número negativo de vezes. E o que dá raiva é que o decodificador não é desleixado.

::: talk
**Engenheira:** Esprema a minha resposta de novo e você tem os números guardados de volta, até a última casa. O meu decodificador concorda com todos os dados que recebeu.

**Auditora:** Ele também diz que o cliente escreveu “prize” menos meia vez.

**Engenheira:** Os números permitem.

**Auditora:** Os números permitem um monte de coisas. Eu tenho que assinar uma.
:::

::: fold O borrão em código, se você quiser rodar
Para esta \(W\), a mensagem de menor comprimento que bate com os números é \({\tilde x = \tfrac12 W^\top y}\), em que \(W^\top\) é a tabela deitada de lado, com linhas viradas em colunas. O \(\tfrac12\) está ali porque cada uma das três linhas de \(W\) tem quadrado do comprimento 2. A última linha do programa confere o que a engenheira afirmou.

```python
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
words = ["free", "prize", "winner", "urgent", "claim", "wire"]
x = [0, 0, 0, 2.5, 0, 0]
y = [sum(cols[j][r] * x[j] for j in range(6)) for r in range(3)]
x_back = [sum(cols[j][r] * y[r] for r in range(3)) / 2
          for j in range(6)]
back = [sum(cols[j][r] * x_back[j] for j in range(6))
        for r in range(3)]
print([round(t, 3) for t in y])
for w, t in zip(words, x_back):
    print(w, round(t, 3))
print(max(abs(a - b) for a, b in zip(back, y)) < 1e-9)
```

Ele imprime

```
[-1.314, 2.127, 0.0]
free 0.559
prize -0.559
winner 0.559
urgent 1.25
claim -0.559
wire -0.559
True
```
:::

## Nenhuma tabela desfaz um aperto

Vai ver ela só escolheu um caminho de volta ruim. Será que existe uma **matriz de recuperação** \(U\) melhor, uma tabela que transforme os três números nas seis contagens certas, \(\tilde x = Uy\), pelo menos em mensagens de uma palavra só?

Digamos que você achou uma: \({UWx = x}\) para toda mensagem de uma palavra. Entre elas estão as seis mensagens com uma única contagem igual a 1, uma por palavra. Qualquer mensagem é uma soma de múltiplos dessas seis, e uma matriz respeita somas e múltiplos. Então \(UWx = x\) valeria para **toda** mensagem.

E isso não pode acontecer. Com \(n\) números guardados para \(d\) palavras e \(n < d\) (aqui, 3 e 6), alguma lista não nula \(v\) tem \(Wv = 0\). Então \(UWv = U0 = 0\), que não é \(v\). Na \(W\) da engenheira, uma dessas listas invisíveis é \({v = (1, -\varphi, -\varphi, 0, 1, 0)}\), em que \(\varphi \approx 1.618\) é a razão áurea.

**Então uma tabela que acertasse toda mensagem de uma palavra acertaria toda mensagem, e o núcleo não deixa. O decodificador que você quer não pode ser matriz nenhuma.**

::: fold Veja a mensagem invisível sumir
O programa imprime a maior entrada de \(Wv\) e depois o tamanho de cada entrada de \(UWv\) para o decodificador da engenheira.

```python
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
v = [1, -phi, -phi, 0, 1, 0]
Wv = [sum(cols[j][r] * v[j] for j in range(6)) for r in range(3)]
UWv = [sum(cols[j][r] * Wv[r] for r in range(3)) / 2
       for j in range(6)]
print(round(max(abs(t) for t in Wv), 9))
print([round(abs(t), 9) for t in UWv])
```

Ele imprime

```
0.0
[0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
```
:::

Só que você resolveu dois casos um minuto atrás. Você não é uma matriz: usou um fato que a matriz ignora, o de que quase nenhuma palavra estava em jogo.

::: fold Seis coisas da lição 23a, se você quiser relembrar
- **Espremer.** Uma mensagem é um vetor \(x \in \mathbb R^d\) de contagens de palavras, e uma matriz de compressão \(W \in \mathbb R^{n,d}\) (uma tabela com \(n\) linhas e \(d\) colunas) espreme a mensagem em \({y = Wx}\). Com as seis palavras e os três números do nosso caso, \(d = 6\) e \(n = 3\).
- **Comprimento.** \(\|v\|\) é o comprimento euclidiano \(\sqrt{v_1^2 + \dots + v_d^2}\), e \(\|v\|^2\) é a soma dos quadrados das entradas. O vetor \((3, 4)\) tem comprimento 5.
- **O núcleo.** Com \(n < d\), algum \(v\) não nulo tem \(Wv = 0\), e aí \(x\) e \(x + v\) são espremidos no mesmo \(y\). Na lição 23a, \((3, 2, 0)\) e \((2, 3, 0)\) viraram os dois \((5, 0)\), porque \(v = (1, -1, 0)\) é invisível.
- **Ortonormais.** Vetores são ortonormais quando cada um tem comprimento 1 e quaisquer dois são perpendiculares. Se as colunas de uma matriz \(U\) são ortonormais, então \(U\alpha\) tem o mesmo comprimento que \(\alpha\): a matriz de colunas \((1, 0)\) e \((0, 1)\) manda \((3, 4)\) para ele mesmo, e um giro dos eixos manda para outro vetor de comprimento 5.
- **A cota da união** ([lição 2](../../02-a-gentle-start/3-page/3-page.html)). A chance de acontecer pelo menos um entre vários eventos ruins é no máximo a soma das chances deles: dois eventos de chance 0,01 cada deixam no máximo 0,02.
- **Projeções aleatórias e o lema de Johnson-Lindenstrauss.** Uma projeção aleatória é o aperto \(x \mapsto Wx\) em que toda entrada de \(W\) é sorteada de forma independente de \(N(0, 1/n)\), uma curva do sino de média 0 e variância \(1/n\). O lema diz o seguinte: seja \(Q\) um conjunto finito de vetores não nulos fixado antes de \(W\) ser sorteada, seja \(\delta \in (0, 1)\) e seja \(n\) tal que \(\varepsilon = \sqrt{6 \ln(2|Q|/\delta)/n} \le \tfrac12\). Então, com probabilidade de pelo menos \(1 - \delta\),

::: formula
\[ \part{sup}{\sup_{x \in Q}} \part{dist}{\left| \part{ratio}{\frac{\|Wx\|^2}{\|x\|^2}} - 1 \right|} \le \part{eps}{\varepsilon} \]

```python
import math
import random
rng = random.Random(1)
n, d, delta = 2000, 50, 0.05
W = [[rng.gauss(0, n ** -0.5) for _ in range(d)]
     for _ in range(n)]
Q = [[1] + [0] * 49, [0] * 48 + [3, 4], [1] * 50]
sq = lambda v: sum(t * t for t in v)
<<eps|eps = math.sqrt(6 * math.log(2 * len(Q) / delta) / n)>>
apply = lambda x: [sum(a * b for a, b in zip(row, x)) for row in W]
worst = <<sup|max(>><<dist|abs(>><<ratio|sq(apply(x)) / sq(x)>> <<dist|- 1)>>
            <<sup|for x in Q)>>
print(round(eps, 3), worst <= eps)
```

```text
0.12 True
```

- ratio: O quanto o aperto estica o quadrado do comprimento de \(x\). É o esticamento.
  Here: um número para cada um dos três vetores.
- dist: A distância desse esticamento até um 1 perfeito, para qualquer dos lados.
  Here: um esticamento de 0,9 e um de 1,1 estão os dois a 0,1.
- sup: O pior caso entre todos os vetores de \(Q\).
  Here: o maior dos três.
- eps: A folga, \(\sqrt{6\ln(2|Q|/\delta)/n}\), em que \(|Q|\) conta os vetores e \(\delta\) é a chance que você aceita de a promessa inteira falhar.
  Here: três vetores, \(n = 2{,}000\), \(\delta = 0.05\), e a folga é 0,12.
- all: Com probabilidade de pelo menos \(1 - \delta\) sobre o sorteio de \(W\), todo quadrado de comprimento num conjunto finito fixo fica a menos de uma fração \(\varepsilon\), seja qual for \(d\).
:::

Com os números da lição 23a, \(|Q| = 19{,}900\), \(\delta = 0.05\) e \(n = 906\), a folga é \(\varepsilon = 0.3\).
:::

## Ganha quem usa menos palavras

O seu método tem uma forma precisa, e a gente precisa de uma notação para “quantas palavras foram usadas”. Para \(x \in \mathbb R^d\),

\[ \|x\|_0 = \big|\{\, i : x_i \neq 0 \,\}\big| \]
Tip: Junte as posições em que a contagem não é zero e conte quantas são: o número de palavras diferentes na mensagem.

Para as contagens \((3, 1, 0, 2, 0, 0)\), dá 3.

Uma mensagem é **s-esparsa** quando \(\|x\|_0 \le s\): ela usa no máximo \(s\) palavras diferentes. (O 0 pequenininho é uma convenção. Isso não é um comprimento de verdade, já que dobrar a mensagem não dobra o número.) O caso da lista de vigilância é 1-esparso. No e-mail de verdade, uma mensagem usa cerca de 60 das 50.000 palavras, então é 60-esparsa, e anotar 50.000 contagens para registrar 60 delas é bobagem.

Então por que não guardar os 60 pares (palavra, contagem)? Pode, se você vê a mensagem inteira antes de decidir o que guardar. Só que isso não é um aperto. Compressed sensing pede uma coisa mais estranha: fixe **uma** \(W\) antes de existir mensagem alguma, guarde \({y = Wx}\) e ainda assim recupere exatamente todo \(x\) s-esparso.

[[diagram:sparse]]

Um aperto linear fixo dá para calcular na hora: o parser lê uma palavra e soma a coluna dela em \(W\) num total acumulado. Uma câmera ou um aparelho de exame médico pode fazer o mesmo truque no hardware, medindo umas poucas somas ponderadas em vez de registrar tudo e jogar fora a maior parte.

::: fold Mensagens esparsas em outra base
O mesmo vale para uma mensagem que só é esparsa depois de uma mudança de base fixa, \(x = B\alpha\) com \(B\) ortonormal e \(\alpha\) esparso, porque \(Wx = (WB)\alpha\): espremer \(x\) com \(W\) é espremer o \(\alpha\) esparso com \(WB\).
:::

E o seu método, escrito como decodificador: entre todas as mensagens que, espremidas, dão os números guardados, pegue uma com o menor número de palavras. A gente vai chamar esse de **decodificador de menos palavras**. Aqui está essa frase em símbolos.

::: formula
\[ \part{out}{\tilde x} \in \part{argmin}{\operatorname*{argmin}_{\part{match}{v \,:\, Wv = y}}} \part{zero}{\|v\|_0} \]

```python
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
y = [2.5 * t for t in cols[3]]
def fits(w):
    c = sum(a * b for a, b in zip(y, w))
    <<match|ok = max(abs(a - c * b) for a, b in zip(y, w)) < 1e-9>>
    return ok, c

lists = [(0, None, 0.0)] if max(map(abs, y)) < 1e-9 else []
for j, w in enumerate(cols):
    ok, c = fits(w)
    if ok:
        lists.append((<<zero|1>>, j, round(c, 6)))
<<out|best>> = <<argmin|min(lists, key=lambda item: item[0])>>
print(best)
```

```text
(1, 3, 2.5)
```

- match: Os candidatos: toda lista \(v\) que, espremida, dá exatamente o \(y\) guardado. Os dois-pontos se leem “tal que”.
  Here: cada palavra sozinha, com a contagem que couber (a lista vazia só conta quando \(y\) é todo zero).
- zero: Dê nota a cada candidato pelo número de palavras.
  Here: 0 para a lista vazia, 1 para uma palavra sozinha.
- argmin: Escolha o candidato em que a nota é menor. O \(\operatorname{argmin}\) devolve a própria lista, e não a nota.
  Here: um candidato serve.
- out: A mensagem recuperada. O \(\in\) avisa que pode haver empate, e \(\tilde x\) é qualquer um dos vencedores.
  Here: a palavra 3, “urgent”, 2,5 vezes. O borrão sumiu.
- all: De todas as mensagens que batem com os números guardados, devolva uma com o menor número de palavras.
:::

Quando é que isso pode dar errado? Justamente quando sobram dois suspeitos: duas listas de poucas palavras com os mesmos totais. A diferença entre elas é espremida em zero, e usa no máximo \(s + s = 2s\) palavras. Então o aperto não pode apagar nenhuma lista de \(2s\) palavras. Para o próximo resultado, a gente pede um pouco mais: que o aperto preserve mais ou menos o comprimento de toda lista dessas. Uma projeção aleatória preserva os comprimentos de um conjunto finito de vetores. Isto aqui pede **todo** vetor esparso, infinitos deles.

**Definição (propriedade da isometria restrita).** Uma matriz \(W \in \mathbb R^{n,d}\) é \((\varepsilon, s)\)-RIP (de *restricted isometry property*) se, para todo \(x \neq 0\) com \(\|x\|_0 \le s\),

::: formula
\[ \part{dist}{\left| \part{ratio}{\frac{\part{after}{\|Wx\|^2}}{\part{before}{\|x\|^2}}} - 1 \right|} \le \part{eps}{\varepsilon} . \]

- before: O quadrado do comprimento da mensagem.
  Here: “urgent” uma vez e “claim” uma vez, então 2.
- after: O quadrado do comprimento dos números guardados.
  Here: cerca de 1,106.
- ratio: O esticamento, como em Johnson-Lindenstrauss.
  Here: 0,553, então este par foi amassado.
- dist: A distância do esticamento até 1.
  Here: 0,447.
- eps: A folga. Ela tem que valer para todo \(x\) s-esparso não nulo, e não só para o que você testou. Este exemplo confere um.
  Here: 0,448 basta para este par.
- all: \(W\) é \((\varepsilon, s)\)-RIP quando acerta o quadrado do comprimento de todo vetor s-esparso a menos de uma fração \(\varepsilon\).
:::

::: fold Confira esse par em código
```python
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
x = [0, 0, 0, 1, 1, 0]
sq = lambda v: sum(t * t for t in v)
y = [sum(c[r] * t for c, t in zip(cols, x)) for r in range(3)]
after = sq(y)
before = sq(x)
ratio = after / before
eps = 0.448
off = abs(ratio - 1)
print(round(ratio, 3), round(off, 3), off <= eps)
```

Ele imprime

```
0.553 0.447 True
```
:::

Uma **isometria** preserva todos os comprimentos. “Restrita” quer dizer que a gente só pergunta dos vetores esparsos, e só a menos de \(\varepsilon\). O menor \(\varepsilon\) que serve para uma \(W\) e um \(s\) é a **constante RIP**.

Para cravar as mensagens de uma palavra, o teorema que vem aí precisa dessa constante para listas de **duas** palavras (\(2s = 2\)). Com colunas de comprimento 1, como as da engenheira, dá para ler direto na matriz. Pegue as palavras \(i\) e \(j\), cujas colunas \(w_i\) e \(w_j\) têm produto escalar \(c\). A tabela dos produtos escalares do par é

\[ \begin{pmatrix} 1 & c \\ c & 1 \end{pmatrix}, \]
Tip: Cada coluna com ela mesma dá 1 na diagonal; as duas colunas entre si dão \(c\) fora dela.

com autovalores \(1 + |c|\) e \(1 - |c|\) (autovetores \((1, 1)\) e \((1, -1)\)). Então toda mensagem nessas duas palavras tem um esticamento entre esses dois números. Olhando todos os pares:

::: formula
\[ \part{const}{\varepsilon} = \part{max}{\max_{i \neq j}} \part{abs}{|\part{dot}{w_i \cdot w_j}|} \]

- dot: O quanto duas colunas apontam para o mesmo lado.
  Here: para quaisquer duas colunas da engenheira, cerca de ±0,447.
- abs: O sinal não importa, porque uma contagem pode entrar com qualquer sinal.
  Here: 0,447 em todos.
- max: Quem decide é o pior par.
  Here: os 15 pares são igualmente ruins.
- const: A constante RIP para \(2s = 2\), com colunas de comprimento 1.
  Here: 0,447.
- all: Com colunas unitárias, a constante de que você precisa para mensagens de uma palavra (a das listas de duas palavras) é o maior produto escalar, sem o sinal, entre duas colunas diferentes.
:::

::: fold Os 15 pares em código
```python
from itertools import combinations
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
eps = max(abs(dot(u, v)) for u, v in combinations(cols, 2))
print(round(eps, 3))
```

Ele imprime

```
0.447
```
:::

Todo par do icosaedro faz o mesmo ângulo, então a matriz da engenheira é \({(0.447, 2)}\)-RIP.

E as suas caixas? Encolha cada coluna de duas caixas para o comprimento 1 (divida por \(\sqrt 2\), o que só muda a unidade em que a contagem é medida, e não quais palavras são usadas). Aí o par mais parecido é “free” e “urgent”, com \(1/\sqrt 2 \approx 0.707\). Isso está abaixo de 1. Guarde esse número e veja agora o seu trabalho de detetive ganhar uma prova.

**Teorema (mensagens esparsas são determinadas pelo aperto).** Tome um \(x\) s-esparso qualquer e guarde só \({y = Wx}\). Se \(W\) é \({(\varepsilon, 2s)}\)-RIP com \(\varepsilon < 1\), então todo \({\tilde x \in \operatorname{argmin}_{v : Wv = y} \|v\|_0}\), ou seja, toda mensagem que bate com o menor número de palavras, é o próprio \(x\).

Em palavras: **se \(W\) é RIP para o dobro da esparsidade, então, entre as mensagens que batem com os números, a que usa menos palavras é a verdadeira.**

*Prova.* É a história dos dois suspeitos de novo.

::: steps
**Suponha que o decodificador errou:** \(\tilde x \ne x\).
Why: a gente vai mostrar que isso é impossível.

**O vencedor é curto:** \(\|\tilde x\|_0 \le \|x\|_0 \le s\).
Why: o \(x\) verdadeiro tem \(Wx = y\), então ele era candidato, e o vencedor não pode usar mais palavras que ele.

**A diferença também é curta:** \(\|x - \tilde x\|_0 \le 2s\), e ela não é zero.
Why: ela só pode ser diferente de zero onde \(x\) ou \(\tilde x\) é.

**Mesmo assim, ela some:** \(W(x - \tilde x) = y - y = 0\).
Why: os dois suspeitos batem com os números guardados.

**Contradição.** O esticamento de \(x - \tilde x\) é 0, e a RIP diz que \(|0 - 1| \le \varepsilon\), então \(1 \le \varepsilon\).
Why: a gente supôs \(\varepsilon < 1\).
:::

\(\blacksquare\)

Ou seja, a matriz da engenheira nunca foi o problema: com \(\varepsilon = 0.447 < 1\) e \(s = 1\), toda mensagem de uma palavra fica cravada pelos três números dela. O “urgent” contestado dá para recuperar. O problema era o decodificador.

Tem um porém, e ele é grande. Para achar a lista com o menor número de palavras, você testa conjuntos de palavras: nenhum, depois cada palavra sozinha, depois cada par, e assim por diante. Com seis palavras e uma delas em uso, são seis tentativas. No e-mail de verdade, é todo conjunto de 60 palavras entre 50.000, \({\binom{50000}{60}}\) deles (combinação de 50.000 tomadas 60 a 60), cerca de \(10^{200}\).

::: fold Conte os conjuntos na mão
```python
import math
print(math.comb(6, 1), f"{math.comb(50000, 60):.1e}")
```

Ele imprime

```
6 1.0e+200
```
:::

Computador nenhum termina isso. Você precisa de um decodificador que ache essas poucas palavras sem sair procurando.

## Em vez disso, some as contagens

Aqui vai a parte surpreendente. Não conte as palavras. **Some as contagens**, sem os sinais, e pegue a mensagem que bate com o menor total. Esse total é a **norma \(\ell_1\)**, \({\|v\|_1 = \sum_{i=1}^d |v_i|}\). Para a mensagem com contagens 3, 1 e 2, dá 6, enquanto \(\|v\|_0 = 3\) e o comprimento comum, \(\|v\|\) (também escrito \(\|v\|_2\)), é \(\sqrt{14}\).

Por que uma soma acharia uma mensagem com poucas palavras, se o quadrado do comprimento borrou tudo? Imagine três palavras e dois números guardados. Todas as mensagens que batem com um \(y\) guardado ficam numa reta no espaço. Encha um balão em volta da origem até ele encostar nessa reta. Se o balão mede o comprimento com quadrados, é uma bola redonda, e ela pode encostar em qualquer lugar, em geral num ponto em que as três palavras estão em uso. Se ele mede o total \(\ell_1\), ele tem bicos, e todo bico fica em cima de um eixo: uma palavra, as outras duas em zero. Qual dos dois acerta um ponto esparso? Vá lá ver.

Ao contrário de contar palavras, somar contagens é uma coisa que um computador faz depressa, porque dá para escrever como um **programa linear** (a [lição 9a](../../09a-halfspaces-perceptron/3-page/3-page.html) usou um para achar um semiespaço que separa): o menor ou o maior valor de uma soma ponderada, sob igualdades e desigualdades. O valor absoluto não é linear, então dê a cada palavra um segundo número \(t_i\), um teto para a contagem dela:

::: formula
\[ \begin{gathered} \part{min}{\min_{v,\, t \in \mathbb R^d}} \; \part{total}{\sum_{i=1}^d t_i} \quad\text{tal que}\\ \part{match}{Wv = y},\;\; \part{ceil}{-t_i \le v_i \le t_i} \text{ para todo } i \end{gathered} \]

- match: A mensagem ainda tem que ser espremida nos números guardados.
  Here: pegue um \(v = (3, -1, 2)\) que bate e veja o que os tetos fazem.
- ceil: Cada teto \(t_i\) tem que cobrir a contagem dos dois lados, então \(t_i \ge |v_i|\).
  Here: pelo menos 3, 1 e 2.
- total: O que se quer pequeno é a soma dos tetos, que é linear.
  Here: \(3 + 1 + 2 = 6\).
- min: Empurrados para baixo até onde dá, os tetos se apoiam em \(|v_i|\), e a soma deles é \(\|v\|_1\). O programa linear deixa \(v\) se mexer também, por tudo o que bate com \(y\).
  Here: os melhores tetos são (3, 1, 2).
- all: Minimizar o total \(\ell_1\) entre todas as mensagens que batem é um programa linear, que se resolve em tempo polinomial.
:::

Agora brinque. O balão vem primeiro. Depois você pode cutucar o borrão da engenheira e botar as menos palavras contra o menor total.

[[lab]]

Viu onde o menor total foi cair, detetive? Em cima de um eixo, na mensagem esparsa, enquanto a bola redonda parou em algum lugar no meio do caminho. Na figura, é um bico que chega primeiro na reta. Só que figura não é promessa: incline a reta de outro jeito, e ela pode ficar deitada numa aresta da forma bicuda, com muitos vencedores. Se o menor total é a mensagem verdadeira ou não depende do que a matriz preserva.

### Quando dá para confiar na soma das contagens

Somar contagens parece simples demais para vir com garantia. Mas vem, e o motivo você consegue levar no bolso em três jogadas. A mensagem verdadeira \(x\) usa no máximo \(s\) palavras. O programa linear responde \(x^\star\). Chame o erro de \(h = x^\star - x\), um número por palavra. A gente quer que ele seja todo zero.

[[diagram:moves]]

**Jogada 1: uma resposta errada tem que compensar o que custa.** \(x^\star\) tem o menor total, então não sai mais caro que a verdade. Nas palavras que \(x\) nunca usou, cada pedacinho de \(h\) é puro custo a mais. O único jeito de pagar por isso é economizar nas palavras do próprio \(x\), e a economia em cada uma não passa do tamanho da mudança. Então **o total de \(h\) em todas as palavras que \(x\) não usa é no máximo o total dele nas palavras de \(x\).** (Total quer dizer sem os sinais, \(\ell_1\).)

**Jogada 2: o erro é invisível.** \(x^\star\) e \(x\) guardam os mesmos números, então \(Wh = 0\). Chame de importantes as palavras de \(x\) mais as \(s\) outras em que \(h\) é maior. O que a parte de \(h\) nelas guarda tem que ser cancelado exatamente pelo que todo o resto guarda. Mas um aperto RIP não consegue encolher muito a parte importante, e listas que usam palavras diferentes continuam quase perpendiculares, e por isso uma quase não consegue cancelar a outra. Corte o resto em grupos de \(s\), os maiores primeiro, some o que cada grupo consegue cancelar, e sai que **o comprimento de \(h\) nas palavras importantes é no máximo \(\rho/\sqrt s\) vezes o total de \(h\) em todas as palavras que \(x\) não usa**, em que \(\rho = \sqrt 2\, \varepsilon / (1 - \varepsilon)\) é pequeno quando \(\varepsilon\) é pequeno.

**Jogada 3: junte as duas.** Pela jogada 1, o total nas palavras que \(x\) não usa é no máximo o total nas \(s\) palavras de \(x\). Um total em \(s\) palavras é no máximo \(\sqrt s\) vezes o comprimento delas, e o comprimento delas é no máximo o comprimento em todas as importantes. Ponha isso na jogada 2, o \(\sqrt s\) se cancela, e **o comprimento de \(h\) nas palavras importantes é no máximo \(\rho\) vezes ele mesmo.** Com \(\varepsilon = 0.3\), \(\rho\) é cerca de 0,606. Se esse comprimento fosse 1, teria que ser no máximo 0,606, portanto no máximo 0,37, portanto no máximo 0,22, e assim até sumir. Essas palavras estão limpas, e aí a jogada 1 esvazia todas as outras.

Isso funciona sempre que \(\rho < 1\), que é o mesmo que \(\varepsilon < 1/(1 + \sqrt 2) \approx 0.414\). Então aqui vai a promessa: **se \(W\) é \({(\varepsilon, 2s)}\)-RIP com \(\varepsilon\) abaixo de 0,414, o programa linear devolve exatamente toda mensagem s-esparsa.** E, se uma mensagem é só *quase* s-esparsa, o miúdo (as contagens pequenas que sobram) acrescenta um pouco à jogada 1, e o erro sai no máximo uma constante vezes esse miúdo. O enunciado exato, com as constantes, está no primeiro bloco dobrado aqui embaixo, e a conta inteira no segundo. Na primeira leitura, pode pular os dois.

::: fold O teorema, também para mensagens quase esparsas
Seja \(x_s\) o que fica quando se guardam as \(s\) entradas de \(x\) maiores em tamanho e se zera o resto: a melhor aproximação s-esparsa de \(x\). Então \(\|x - x_s\|_1\) é o total do miúdo que você jogou fora. Para as contagens \((3, 1, 2)\) e \(s = 2\), \(x_s\) guarda o 3 e o 2, e \(\|x - x_s\|_1 = 1\).

**Teorema (recuperação \(\ell_1\)).** Tome uma mensagem \(x\) qualquer, esparsa ou não, e guarde só \({y = Wx}\). Suponha que \(W\) é \({(\varepsilon, 2s)}\)-RIP com \({\varepsilon < \frac{1}{1 + \sqrt 2}}\), e seja \(x^\star\) uma mensagem que bate com o menor total, \({x^\star \in \operatorname{argmin}_{v : Wv = y} \|v\|_1}\). Então

::: formula
\[ \begin{gathered} \part{err}{\|x^\star - x\|_2} \le \part{const}{2\, \frac{1 + \part{rho}{\rho}}{1 - \part{rho}{\rho}}}\, \part{root}{s^{-1/2}}\, \part{tail}{\|x - x_s\|_1}, \\ \part{rho}{\rho = \frac{\sqrt 2\, \varepsilon}{1 - \varepsilon}}. \end{gathered} \]

```python
x, s, eps = [3, 1, 2], 2, 0.3
<<rho|rho = 2 ** 0.5 * eps / (1 - eps)>>
<<const|C = 2 * (1 + rho) / (1 - rho)>>
kept = sorted(x, key=abs, reverse=True)[:s]
<<tail|tail = sum(map(abs, x)) - sum(map(abs, kept))>>
<<root|bound = C * s ** -0.5 * tail>>
print(round(rho, 3), round(C, 2), tail, round(bound, 2))
```

```text
0.606 8.15 1 5.77
```

- err (no code): O comprimento comum do erro de recuperação, entre a saída \(x^\star\) do programa linear e a verdade. É o que está sendo prometido, então o programa só calcula o teto dele.
  Here: no máximo o que vem a seguir.
- tail: O total das entradas pequenas, o quanto \(x\) está longe de ser s-esparso.
  Here: 1, a contagem que a gente descartou.
- rho: Um número montado a partir de \(\varepsilon\). A condição \(\varepsilon < 1/(1+\sqrt 2)\) é exatamente \(\rho < 1\), porque \(\sqrt 2 \varepsilon < 1 - \varepsilon\) diz \(\varepsilon(1 + \sqrt 2) < 1\).
  Here: 0,606 para \(\varepsilon = 0.3\).
- const: O fator de preço. Ele explode quando \(\rho\) chega perto de 1.
  Here: 8,15.
- root: Um sobre \(\sqrt s\).
  Here: \(8.15 \cdot 1 / \sqrt 2 \approx 5.8\).
- all: O erro do programa linear é no máximo uma constante vezes o miúdo, dividido por \(\sqrt s\).
:::

**Numa matriz assim, o programa linear recupera qualquer mensagem com um erro proporcional à parte dela que não é s-esparsa. Então ele recupera exatamente toda mensagem s-esparsa**, porque aí \(x = x_s\) e o lado direito é 0.
:::

::: fold A prova completa, em duas afirmações

Escreva \(h = x^\star - x\) para o erro. Divida as \(d\) posições em blocos de \(s\). Mostre que a parte de \(h\) fora dos dois blocos mais importantes é pequena, usando só o fato de que \(x^\star\) tem a menor norma \(\ell_1\) (Afirmação 1). Mostre que a parte dentro desses dois blocos é pequena, usando a RIP (Afirmação 2). Some.

**Notação.** Para um vetor \(v\) e um conjunto de posições \(I\), \(v_I\) é o vetor igual a \(v\) em \(I\) e 0 no resto. \([d] = \{1, \dots, d\}\) é o conjunto de todas as posições, e \(I^c = [d] \setminus I\) é o conjunto das posições que não estão em \(I\). Para \(v = (5, -1, 2)\) e \(I = \{1, 3\}\), \(v_I = (5, 0, 2)\) e \(v_{I^c} = (0, -1, 0)\). A gente supõe que \(d/s\) é um número inteiro, para os blocos ficarem iguais; fora isso, nada muda, só que o último bloco fica menor.

**Os blocos.** Seja \(T_0\) o conjunto das \(s\) posições em que \(|x_i|\) é maior (empates desfeitos de qualquer jeito), de modo que \(x_{T_0} = x_s\) e \(x_{T_0^c} = x - x_s\). Seja \(T_1\) o das \(s\) posições fora de \(T_0\) em que \(|h_i|\) é maior, \(T_2\) o das \(s\) seguintes por \(|h_i|\) fora de \(T_0 \cup T_1\), e assim por diante até usar todas as posições. Escreva \(T_{0,1} = T_0 \cup T_1\).

**Lema (a RIP deixa quase perpendiculares os vetores esparsos disjuntos).** Seja \(W\) \({(\varepsilon, 2s)}\)-RIP. Para quaisquer dois conjuntos disjuntos \(I, J\), de no máximo \(s\) posições cada, e um vetor \(u\) qualquer,

\[ |\langle W u_I, W u_J \rangle| \le \varepsilon\, \|u_I\|\, \|u_J\| . \]
Tip: Depois do aperto, os dois pedaços podem se sobrepor no máximo ε vezes o produto dos comprimentos deles.

Aqui, \(\langle a, b \rangle = a \cdot b\) é o produto escalar. Antes do aperto, \(u_I\) e \(u_J\) são exatamente perpendiculares, porque não têm posição em comum. Numa frase: **depois de um aperto RIP, vetores em conjuntos disjuntos de palavras continuam quase perpendiculares, com um cosseno no máximo \(\varepsilon\).**

*Prova.* Os dois lados mudam de escala do mesmo jeito, então suponha \(\|u_I\| = \|u_J\| = 1\). Para quaisquer vetores, \(\langle a, b \rangle = \frac14 \big(\|a + b\|^2 - \|a - b\|^2\big)\) (abra os dois quadrados; os termos \(\|a\|^2\) e \(\|b\|^2\) se cancelam). Com \(a = Wu_I\) e \(b = Wu_J\), e como \(u_I \pm u_J\) usa no máximo \(2s\) posições e tem quadrado do comprimento \(\|u_I\|^2 + \|u_J\|^2 = 2\) (suportes disjuntos, então Pitágoras), a RIP dá \(2(1 - \varepsilon) \le \|W(u_I \pm u_J)\|^2 \le 2(1 + \varepsilon)\). Logo,

\[ \begin{gathered} \langle Wu_I, Wu_J\rangle \le \tfrac14\big(2(1 + \varepsilon) - 2(1 - \varepsilon)\big) = \varepsilon, \\ \langle Wu_I, Wu_J\rangle \ge \tfrac14\big(2(1 - \varepsilon) - 2(1 + \varepsilon)\big) = -\varepsilon. \end{gathered} \]
Tip: Ponha os dois limites da RIP na identidade de cima, uma vez pegando o maior e outra o menor: o produto escalar fica preso entre −ε e ε.

\(\blacksquare\)

Na matriz do icosaedro (\(s = 1\), \(\varepsilon = 0.447\)), as colunas de duas palavras têm cosseno exatamente ±0,447, então a cota é atingida com igualdade.

**A divisão.** Pela desigualdade triangular, \(\|h\| = \|h_{T_{0,1}} + h_{T_{0,1}^c}\| \le \|h_{T_{0,1}}\| + \|h_{T_{0,1}^c}\|\). Vamos mostrar

- Afirmação 1: \(\|h_{T_{0,1}^c}\| \le \|h_{T_0}\| + 2 s^{-1/2}\|x - x_s\|_1\);
- Afirmação 2: \(\|h_{T_{0,1}}\| \le \frac{2\rho}{1 - \rho}\, s^{-1/2} \|x - x_s\|_1\).

Admitindo as duas, e usando \(\|h_{T_0}\| \le \|h_{T_{0,1}}\|\) (um vetor restrito a menos posições não fica mais comprido),

\[ \begin{aligned} \|h\| &\le 2\|h_{T_{0,1}}\| + 2 s^{-1/2}\|x - x_s\|_1 \\ &\le \Big(\frac{4\rho}{1 - \rho} + 2\Big) s^{-1/2}\|x - x_s\|_1 \\ &= 2\,\frac{1 + \rho}{1 - \rho}\, s^{-1/2}\|x - x_s\|_1, \end{aligned} \]
Tip: Entram as duas afirmações: primeiro a cauda é trocada pela cabeça mais o miúdo, depois a cabeça pela cota dela, e as frações são somadas.

que é o teorema. (O primeiro passo usa a Afirmação 1 e \(\|h_{T_0}\| \le \|h_{T_{0,1}}\|\), o segundo, a Afirmação 2, e o último põe \(4\rho + 2(1 - \rho) = 2(1 + \rho)\) sobre \(1 - \rho\).)

**Afirmação 1, a cauda é pequena.** Aqui não entra RIP nenhuma, só que \(x^\star\) tem a menor norma \(\ell_1\).

*Passo 1a: cada bloco é limitado pelo anterior.* Tome \(j \ge 2\). Toda entrada de \(h\) em \(T_j\) é, em valor absoluto, no máximo toda entrada em \(T_{j-1}\), porque os blocos foram enchidos em ordem decrescente. Então a maior entrada em \(T_j\) é no máximo a média das entradas em valor absoluto em \(T_{j-1}\): \(\|h_{T_j}\|_\infty \le \|h_{T_{j-1}}\|_1 / s\), em que \(\|v\|_\infty = \max_i |v_i|\) é a maior entrada em valor absoluto. Um vetor com no máximo \(s\) entradas, cada uma no máximo \(M\) em valor absoluto, tem comprimento no máximo \(\sqrt s\, M\). Juntando:

\[ \|h_{T_j}\| \le s^{1/2}\, \|h_{T_j}\|_\infty \le s^{-1/2}\, \|h_{T_{j-1}}\|_1 . \]
Tip: Um bloco não é mais comprido que √s vezes a maior entrada dele, e essa entrada não passa da média do bloco anterior.

*Passo 1b: some os blocos.* Pela desigualdade triangular e pelo passo 1a,

\[ \|h_{T_{0,1}^c}\| \le \sum_{j \ge 2} \|h_{T_j}\| \le s^{-1/2} \sum_{j \ge 1} \|h_{T_j}\|_1 = s^{-1/2}\, \|h_{T_0^c}\|_1 . \]
Tip: A cauda inteira é no máximo a soma dos blocos dela, e cada bloco é pago pelo total do bloco anterior.

A última igualdade vale porque \(T_1, T_2, \dots\) dividem \(T_0^c\). Numa frase: **o comprimento de tudo o que passa dos dois primeiros blocos é no máximo o total \(\ell_1\) fora de \(T_0\), dividido por \(\sqrt s\).** Aqui está essa desigualdade testada em 10.000 vetores aleatórios com \(d = 12\), \(s = 3\) (o código toma as três primeiras posições como \(T_0\) e ordena o resto em blocos). O número impresso é a maior razão entre o lado esquerdo e o direito, então tem que ser no máximo 1.

```python
import random
rng = random.Random(6)
d, s = 12, 3
norm2 = lambda v: sum(t * t for t in v) ** 0.5
worst = 0.0
for _ in range(10000):
    h = [rng.gauss(0, 1) for _ in range(d)]
    rest = sorted(h[s:], key=abs, reverse=True)
    blocks = [rest[k:k + s] for k in range(0, len(rest), s)]
    tail = norm2([t for b in blocks[1:] for t in b])
    l1 = sum(abs(t) for t in rest)
    worst = max(worst, tail / (l1 / s ** 0.5))
print(round(worst, 3))
```

Ele imprime

```
0.453
```

*Passo 1c: a minimalidade em \(\ell_1\) controla \(h\) fora de \(T_0\).* Como o próprio \(x\) cumpre \(Wx = y\), o minimizador tem \(\|x\|_1 \ge \|x^\star\|_1 = \|x + h\|_1\). Separe a soma por \(T_0\) e use \(|a + b| \ge |a| - |b|\) em \(T_0\) e \(|a + b| \ge |b| - |a|\) em \(T_0^c\):

\[ \begin{aligned} \|x\|_1 &\ge \sum_{i \in T_0} |x_i + h_i| + \sum_{i \in T_0^c} |x_i + h_i| \\ &\ge \|x_{T_0}\|_1 - \|h_{T_0}\|_1 \\ &\quad + \|h_{T_0^c}\|_1 - \|x_{T_0^c}\|_1 . \end{aligned} \]
Tip: O total da verdade é pelo menos o do vencedor. Nas palavras grandes de x, h economiza no máximo o próprio tamanho; no resto, custa o tamanho dele, menos o que x tinha ali.

O lado esquerdo é \(\|x_{T_0}\|_1 + \|x_{T_0^c}\|_1\). Cancele \(\|x_{T_0}\|_1\) e rearrume:

\[ \|h_{T_0^c}\|_1 \le \|h_{T_0}\|_1 + 2\,\|x_{T_0^c}\|_1 = \|h_{T_0}\|_1 + 2\,\|x - x_s\|_1 . \]
Tip: Cancele o que os dois lados têm em comum: o erro fora das palavras grandes é no máximo o erro nelas mais duas vezes as entradas pequenas.

Numa frase: **o erro fora das entradas grandes de \(x\) é no máximo o erro nelas, mais duas vezes as entradas pequenas de \(x\).**

*Passo 1d: combine.* Ponha o passo 1c no passo 1b e use \(\|h_{T_0}\|_1 \le \sqrt s\,\|h_{T_0}\|\) (Cauchy-Schwarz para um vetor com \(s\) entradas: \(\sum |v_i| \cdot 1 \le \sqrt{\sum v_i^2}\,\sqrt{s}\)):

\[ \begin{aligned} \|h_{T_{0,1}^c}\| &\le s^{-1/2}\big(\|h_{T_0}\|_1 + 2\|x - x_s\|_1\big) \\ &\le \|h_{T_0}\| + 2 s^{-1/2}\|x - x_s\|_1 . \end{aligned} \]
Tip: O passo 1c entra no passo 1b, e o total em s palavras vira no máximo √s vezes o comprimento delas.

Essa é a Afirmação 1.

**Afirmação 2, a cabeça é pequena.** Agora entra a RIP.

*Passo 2a: o aperto da cabeça é o da cauda com o sinal trocado.* \(Wh = Wx^\star - Wx = y - y = 0\), e \(h = h_{T_{0,1}} + \sum_{j \ge 2} h_{T_j}\), então \(Wh_{T_{0,1}} = -\sum_{j \ge 2} W h_{T_j}\). Portanto,

\[ \begin{aligned} \|Wh_{T_{0,1}}\|^2 &= \Big\langle W h_{T_{0,1}},\; -\sum_{j \ge 2} W h_{T_j} \Big\rangle \\ &= -\sum_{j \ge 2} \big\langle W h_{T_0} + W h_{T_1},\; W h_{T_j} \big\rangle . \end{aligned} \]
Tip: O aperto da cabeça é menos o da cauda, então o quadrado do comprimento dele é um produto escalar com cada bloco da cauda, um de cada vez.

*Passo 2b: a quase perpendicularidade limita cada termo.* Para \(i \in \{0, 1\}\) e \(j \ge 2\), os conjuntos \(T_i\) e \(T_j\) são disjuntos, com no máximo \(s\) posições cada, então o lema dá \(|\langle W h_{T_i}, W h_{T_j}\rangle| \le \varepsilon \|h_{T_i}\|\|h_{T_j}\|\). Além disso, \(\|h_{T_0}\| + \|h_{T_1}\| \le \sqrt 2\, \|h_{T_{0,1}}\|\), porque \((a + b)^2 \le 2(a^2 + b^2)\) e \(\|h_{T_0}\|^2 + \|h_{T_1}\|^2 = \|h_{T_{0,1}}\|^2\). Então

\[ \begin{aligned} \|Wh_{T_{0,1}}\|^2 &\le \varepsilon\,\big(\|h_{T_0}\| + \|h_{T_1}\|\big) \sum_{j\ge 2}\|h_{T_j}\| \\ &\le \sqrt 2\,\varepsilon\, \|h_{T_{0,1}}\| \sum_{j \ge 2} \|h_{T_j}\| \\ &\le \sqrt 2\,\varepsilon\,\|h_{T_{0,1}}\|\, s^{-1/2}\|h_{T_0^c}\|_1, \end{aligned} \]
Tip: Cada produto escalar é pequeno pelo lema, as duas metades da cabeça se juntam a um custo de √2, e o passo 1b soma os blocos.

o último passo pelo passo 1b.

*Passo 2c: a RIP por baixo.* \(h_{T_{0,1}}\) usa no máximo \(2s\) posições, então \((1 - \varepsilon)\|h_{T_{0,1}}\|^2 \le \|Wh_{T_{0,1}}\|^2\). Combine com o passo 2b e divida por \((1-\varepsilon)\|h_{T_{0,1}}\|\) (se ele for 0, a Afirmação 2 vale trivialmente):

\[ \|h_{T_{0,1}}\| \le \frac{\sqrt 2\, \varepsilon}{1 - \varepsilon}\, s^{-1/2}\, \|h_{T_0^c}\|_1 = \rho\, s^{-1/2}\, \|h_{T_0^c}\|_1 . \]
Tip: A RIP diz que a cabeça não pode ser espremida muito abaixo do que ela é. Divida, e a cabeça é no máximo ρ sobre √s vezes o total de h fora das palavras de x.

*Passo 2d: feche o laço.* Pelo passo 1c e por Cauchy-Schwarz outra vez,

\[ \begin{aligned} \|h_{T_{0,1}}\| &\le \rho\, s^{-1/2}\big(\|h_{T_0}\|_1 + 2\|x - x_s\|_1\big) \\ &\le \rho\,\|h_{T_0}\| + 2\rho\, s^{-1/2}\|x - x_s\|_1 \\ &\le \rho\,\|h_{T_{0,1}}\| + 2\rho\, s^{-1/2}\|x - x_s\|_1 . \end{aligned} \]
Tip: Ponha a cota da cauda: a cabeça aparece de novo do lado direito, agora multiplicada por ρ.

A cabeça aparece dos dois lados. Como \(\rho < 1\), passe para a esquerda: \((1 - \rho)\|h_{T_{0,1}}\| \le 2\rho\, s^{-1/2}\|x - x_s\|_1\). Essa é a Afirmação 2, e o teorema está provado. \(\blacksquare\)

É no passo 2d que se precisa de \(\varepsilon < 1/(1 + \sqrt 2)\): com \(\rho \ge 1\), a desigualdade não diz nada.
:::

A matriz da engenheira, com 0,447, fica logo acima do limiar, 0,414. O primeiro teorema cobre essa matriz (0,447 está abaixo de 1), mas esta segunda promessa não cobre. As suas caixas, com 0,707, são a mesma história.

[[diagram:rip]]

Uma condição dessas é suficiente, mas não necessária: o programa linear pode muito bem acertar mensagens numa matriz pela qual o teorema não põe a mão no fogo. E de onde viria uma matriz boa? Jogue os dados. Uma projeção aleatória com uma constante vezes \({s \ln(d/\varepsilon)/\varepsilon^2}\) linhas é RIP com alta probabilidade. Veja o que esse formato quer dizer. Com o dobro de palavras por mensagem, você precisa de cerca do dobro de linhas. Um dicionário cem vezes maior que 50.000, com 60 palavras por mensagem, acrescenta só cerca de 30%. É esse formato que você leva. A constante na frente é grande porque a prova é cautelosa. O enunciado e a prova estão depois do final, para quando você quiser.

## Conserte o bug

A chefe desceu até o pessoal de conformidade e quer uma promessa, e não uma esperança. Hoje, toda mensagem em quarentena usa no máximo uma palavra da lista. Eles precisam receber essa palavra e a contagem dela exatamente, com uma garantia que venha de um resultado desta lição, e não de uma pilha de mensagens de teste. São duas regras da casa. Mais tarde a lista vai crescer para milhares de palavras, e as mensagens vão usar dezenas delas, então construa com um decodificador que sobreviva a isso: o programa linear. Ninguém vai vasculhar todo conjunto de 60. E o armazenamento é apertado, no máximo quatro números por mensagem.

O laboratório oferece três jeitos de espremer as seis palavras e três decodificadores. Os jeitos de espremer são o icosaedro, com três números; um **projeto de quatro linhas**, cujas colunas são \((0, 1, 1, 1)/\sqrt 3\), \((0, 1, 1, -1)/\sqrt 3\), \((0, 1, -1, 1)/\sqrt 3\), \((0, 1, -1, -1)/\sqrt 3\), \((1, 1, 0, 0)/\sqrt 2\) e \((1, -1, 0, 0)/\sqrt 2\); e um **simplex** de cinco linhas, cujas seis colunas apontam para os cantos de um simplex regular. Os decodificadores são o do menor comprimento (o borrão de hoje), o de menos palavras e o programa linear.

Uma mensagem de uma palavra tem \(s = 1\), então os dois resultados precisam que a matriz seja \({(\varepsilon, 2)}\)-RIP, a constante para listas de duas palavras. Toda coluna aqui tem comprimento 1, então essa constante é o maior produto escalar. Leia o valor na tabela do laboratório e coloque no ar uma coisa que você consiga defender.

[[lab-act2]]

Medir não é certificar. O icosaedro com o programa recupera todas as 30 mensagens de teste, mas o teorema do programa precisa de uma constante abaixo de 0,414, e a do icosaedro é 0,447. Seis retas em três dimensões não podem ficar mais espalhadas do que no icosaedro (um fato conhecido, que a gente não prova), então nenhum aperto de três números para seis palavras sai certificado para o programa, seja qual for a escolha das colunas. O decodificador de menos palavras está certificado para ele (0,447 está abaixo de 1), mas as regras da casa proíbem: ele testa todos os conjuntos de palavras, seis aqui e cerca de \(10^{200}\) no e-mail de verdade. O projeto de quatro linhas tem constante 0,408, abaixo do limiar, então o programa recupera exatamente toda mensagem de uma palavra, com quatro números e um resultado para apontar. O simplex de cinco linhas tem constante 0,2 e sai certificado com folga, mas passa do orçamento de armazenamento.

::: fold Leia as três constantes em código
```python
from itertools import combinations
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
a, b = 3 ** -0.5, 2 ** -0.5
four = [(0, a, s * a, t * a) for s in (1, -1) for t in (1, -1)]
four += [(b, b, 0, 0), (b, -b, 0, 0)]
dot = lambda u, v: sum(p * q for p, q in zip(u, v))

def constant(cols):
    return max(abs(dot(u, v)) for u, v in combinations(cols, 2))

limit = 1 / (1 + 2 ** 0.5)
for name, W in [("three", cols), ("four", four)]:
    print(name, round(constant(W), 3), constant(W) < limit)
print("five", 1 / 5, 1 / 5 < limit)
print(round(limit, 3))
```

Ele imprime

```
three 0.447 False
four 0.408 True
five 0.2 True
0.414
```

Quaisquer duas colunas do simplex têm produto escalar \(-1/5\), então a linha dele não precisa de conta.
:::

Seja honesto sobre até onde isso vai. O certificado cobre mensagens de uma palavra, e o projeto de quatro linhas não tem promessa para duas: as quatro primeiras colunas dele ficam num espaço de três dimensões, então são dependentes, e a primeira questão de “Teste o que ficou” mostra quanto isso custa. A garantia para mensagens quase esparsas também é fraca tão perto do limiar, como a segunda mostra com números. E no tamanho do e-mail de verdade, com 60 palavras por mensagem, as constantes do teorema das matrizes aleatórias não dizem nada que uma sala de correio possa certificar. O que você tem é o formato da resposta, \(s \ln d\) em vez de \(d\), e um jeito de conferir exatamente um caso pequeno.

## As palavras voltam

::: recap
1. Nenhuma matriz de recuperação desfaz um aperto, nem nas mensagens de uma palavra. O decodificador tem que usar a esparsidade, e por isso não é uma matriz.
2. Se \(W\) é \({(\varepsilon, 2s)}\)-RIP com \(\varepsilon < 1\), a mensagem que usa menos palavras, entre as que batem com os números, é a própria mensagem. Achar essa mensagem quer dizer vasculhar todos os conjuntos de palavras.
3. Se \({\varepsilon < 1/(1+\sqrt 2)}\), o programa linear que minimiza o total \(\ell_1\) acha exatamente toda mensagem s-esparsa, e erra uma quase esparsa em no máximo uma constante vezes o miúdo dela sobre \(\sqrt s\).
4. Uma matriz aleatória com linhas da ordem de \(s \ln(d/\varepsilon)/\varepsilon^2\) é RIP com alta probabilidade, com constantes grandes demais para certificar uma sala de correio.
5. Teste não é certificado. O certificado saiu de uma constante abaixo de 0,414, e não de trinta mensagens de teste que voltaram.
6. O PCA aposta que as mensagens ficam perto de um subespaço pequeno, e o compressed sensing, que elas são esparsas. Contagens de palavras são esparsas.
:::

O pessoal de conformidade consegue ler as palavras de volta, e o filtro está rápido. Na revisão de sexta, porém, a Ines, da equipe de estatística, olha tudo o que você construiu neste período e franze a testa. “Todo aprendiz até agora”, ela diz, “desenha uma fronteira entre spam e ok: um semiespaço, uma árvore, uma vizinhança. Nenhum deles diz como uma mensagem de spam é **escrita**. Pare de desenhar fronteiras. Descreva como o spam é produzido, palavra por palavra, e como o e-mail normal é produzido, aprenda as duas descrições a partir do arquivo e pergunte qual das duas tem mais cara de ter escrito a mensagem nova.”

Isso é melhor que uma fronteira, ou pior? Essa é a próxima lição: modelos generativos.

## Ainda com fôlego?

Nada daqui para baixo faz falta na próxima lição. Aqui está o último resultado grande, então volte a ele num dia de cabeça fresca.

### De onde vêm os bons apertos: jogue os dados

Conferir se uma matriz dada é RIP quer dizer conferir todo conjunto de \(2s\) colunas, que é a mesma busca impossível de antes. Então não confira. Sorteie \(W\) e prove que ela sai certa com alta probabilidade.

O truque é assim. Johnson-Lindenstrauss dá conta de um conjunto finito de vetores, mas as mensagens num conjunto fixo de \(s\) palavras formam um espaço inteiro de dimensão \(s\). Então escolha uma **rede** finita de vetores unitários, tão densa que todo vetor unitário do espaço fique perto de um deles. Preserve os comprimentos dos pontos da rede e depois argumente que o que vale na rede vale em todo lugar. Por fim, some as chances de falha em todos os conjuntos de \(s\) palavras.

[[diagram:net]]

**Lema (uma rede finita da esfera).** Para todo \(\varepsilon \in (0, 1]\) e todo \(s\), existe um conjunto \(N\) de vetores unitários em \(\mathbb R^s\) com \(|N| \le (1 + 2/\varepsilon)^s\) tal que todo vetor unitário de \(\mathbb R^s\) está a uma distância no máximo \(\varepsilon\) de algum ponto de \(N\).

Em palavras: **cerca de \((3/\varepsilon)^s\) pontos chegam a menos de \(\varepsilon\) de qualquer direção.** Em duas dimensões, com \(\varepsilon = 0.25\), a cota permite 81.

::: fold Por que tão poucos pontos bastam

*Prova.* Monte \(N\) de forma gulosa: vá acrescentando um vetor unitário a uma distância maior que \(\varepsilon\) de todos os pontos já escolhidos, até não sobrar nenhum. Se algum vetor unitário estivesse a mais de \(\varepsilon\) de todo ponto de \(N\), daria para acrescentá-lo, então, quando o processo para, \(N\) tem a propriedade de cobertura. Ele para, e a contagem é limitada, por um argumento de volume: os pontos de \(N\) estão a mais de \(\varepsilon\) uns dos outros, então as bolas de raio \(\varepsilon/2\) em volta deles não se sobrepõem; e, como os centros têm comprimento 1, todas essas bolas ficam dentro da bola de raio \(1 + \varepsilon/2\) em volta da origem. Uma bola de raio \(r\) em \(\mathbb R^s\) tem volume \(c_s r^s\), para uma constante \(c_s\). Comparando volumes, \(|N|\, c_s (\varepsilon/2)^s \le c_s (1 + \varepsilon/2)^s\), então \(|N| \le (1 + 2/\varepsilon)^s\). \(\blacksquare\)

A construção gulosa no círculo:

```python
import math
eps = 0.25
net = []
for k in range(100000):
    t = 2 * math.pi * k / 100000
    p = (math.cos(t), math.sin(t))
    if all(math.dist(p, q) > eps for q in net):
        net.append(p)
far = max(min(math.dist((math.cos(t), math.sin(t)), q)
              for q in net)
          for t in [2 * math.pi * k / 997 for k in range(997)])
print(len(net), round((1 + 2 / eps) ** 2), far <= eps)
```

Ele imprime

```
25 81 True
```

São 25 pontos cobrindo o círculo a menos de 0,25, bem abaixo da cota de 81.

:::

**Lema (um subespaço esparso).** Seja \(B\) uma matriz ortonormal \(d \times d\), seja \(I\) um conjunto de \(s\) posições e seja \(S\) o espaço gerado pelas colunas \(B_i\), \(i \in I\) (todo vetor \(B_I\alpha\) com \(\alpha \in \mathbb R^s\), em que \(B_I\) tem só essas colunas; com \(B\) igual à identidade, são as mensagens que só usam as palavras de \(I\)). Sejam \(\delta, \varepsilon \in (0, 1)\). Então, com probabilidade de pelo menos \(1 - \delta\) sobre uma projeção aleatória \(W \in \mathbb R^{n,d}\), todo \(x \in S\) não nulo tem \(\big|\, \|Wx\|/\|x\| - 1 \big| \le \varepsilon\). Tudo isso vale desde que

::: formula
\[ n \ge \part{front}{24}\, \frac{\part{conf}{\ln(2/\delta)} + \part{net}{s \ln(12/\varepsilon)}}{\part{acc}{\varepsilon^2}} . \]

```python
import math
s, eps, delta = 2, 0.5, 0.01
<<conf|conf = math.log(2 / delta)>>
<<net|net = s * math.log(12 / eps)>>
<<acc|acc = eps ** 2>>
n = <<front|24>> * (conf + net) / acc
print(math.ceil(n))
```

```text
1119
```

- conf: O preço da confiança: uma chance de falha \(\delta\) menor custa linhas, mas só através de um logaritmo.
  Here: \(\ln 200 \approx 5.3\).
- net: O preço da rede: ela tem no máximo \((12/\varepsilon)^s\) pontos, e Johnson-Lindenstrauss paga o logaritmo dessa contagem.
  Here: \(2 \ln 24 \approx 6.4\).
- acc: Uma acurácia mais apertada custa o inverso do quadrado dela.
  Here: 0,25.
- front: A constante. É o 6 de Johnson-Lindenstrauss vezes 4, porque a rede é conferida com acurácia \(\varepsilon/2\).
  Here: cerca de 1.119 linhas.
- all: Um múltiplo de \(s \ln(1/\varepsilon)/\varepsilon^2\) linhas preserva todo comprimento num espaço fixo de dimensão \(s\).
:::


Ou seja, cerca de mil e cem linhas cravam um plano de mensagens, com \(\varepsilon = 0.5\) e \(\delta = 0.01\).

::: fold A prova: primeiro a rede, depois tudo

*Prova.* Basta tratar os vetores unitários, \(x = B_I\alpha\) com \(\|\alpha\| = 1\); repare que \(\|B_I \alpha\| = \|\alpha\|\), porque as colunas de \(B_I\) são ortonormais.

*A rede.* Tome uma rede \(N\) da esfera unitária de \(\mathbb R^s\) com distância \(\varepsilon/4\). Pelo lema anterior, \(|N| \le (1 + 8/\varepsilon)^s \le (9/\varepsilon)^s \le (12/\varepsilon)^s\), usando \(\varepsilon \le 1\). Como \(B_I\) preserva comprimentos, todo \(x \in S\) unitário está a menos de \(\varepsilon/4\) de algum ponto \(B_I v\), \(v \in N\).

*A rede sobrevive.* Aplique o lema de Johnson-Lindenstrauss ao conjunto finito \(\{B_I v : v \in N\}\), com confiança \(\delta\). A hipótese sobre \(n\) faz a acurácia dele, \(\sqrt{6\ln(2|N|/\delta)/n}\), ser no máximo \(\varepsilon/2 \le 1/2\). Então, com probabilidade de pelo menos \(1 - \delta\), todo ponto da rede tem \(\big|\|WB_Iv\|^2 - 1\big| \le \varepsilon/2\). Para um número \(t \in [0, 1]\), \(\sqrt{1 + t} \le 1 + t\) e \(\sqrt{1 - t} \ge 1 - t\), então vale também \(1 - \varepsilon/2 \le \|WB_Iv\| \le 1 + \varepsilon/2\).

*O bootstrap* (usar a própria cota para apertar a cota). Quanto \(W\) consegue esticar um vetor de \(S\)? Escreva \(1 + a\) para o maior fator: \(a\) é o menor número com \(\|Wx\| \le (1 + a)\|x\|\) em todo o \(S\). Ele é finito porque \(W\) restrita a \(S\) é uma transformação linear num espaço de dimensão finita. Tome um \(x \in S\) unitário e um ponto da rede com \(\|x - B_Iv\| \le \varepsilon/4\). A diferença \(x - B_I v\) também está em \(S\), então

\[ \begin{aligned} \|Wx\| &\le \|WB_Iv\| + \|W(x - B_Iv)\| \\ &\le 1 + \frac\varepsilon2 + (1 + a)\frac\varepsilon4 . \end{aligned} \]
Tip: Vá até o ponto mais próximo da rede e pague o passo que sobrou com o pior crescimento do subespaço.

Isso vale para todo \(x \in S\) unitário, e \(a\) era o menor número que serve, então \(a \le \frac\varepsilon2 + (1 + a)\frac\varepsilon4\). Isole \(a\): \(a\,(1 - \varepsilon/4) \le 3\varepsilon/4\), então \(a \le \frac{3\varepsilon/4}{1 - \varepsilon/4} \le \varepsilon\), em que o último passo é \(3/4 \le 1 - \varepsilon/4\), verdade para \(\varepsilon \le 1\). Numa frase: **o crescimento \(a\) no subespaço inteiro é no máximo o crescimento na rede mais \(\varepsilon/4\) vezes \((1 + a)\), o que prende \(a\) em \(\varepsilon\) ou menos.** Agora que nenhum comprimento cresce mais que \(\varepsilon\), o lado de baixo é rápido:

\[ \begin{aligned} \|Wx\| &\ge \|WB_Iv\| - \|W(x - B_Iv)\| \\ &\ge 1 - \frac\varepsilon2 - (1 + \varepsilon)\frac\varepsilon4 \ge 1 - \varepsilon, \end{aligned} \]
Tip: O comprimento do ponto da rede, menos o que o passo que sobrou consegue tirar, ainda é pelo menos 1 − ε.

o último passo porque \(\frac\varepsilon2 + \frac\varepsilon4 + \frac{\varepsilon^2}4 \le \varepsilon\) é \(\varepsilon^2 \le \varepsilon\). \(\blacksquare\)

A última desigualdade do bootstrap, conferida numa grade fina de \(\varepsilon\) em \((0, 1]\):

```python
grid = [k / 1000 for k in range(1, 1001)]
ok = all((3 * e / 4) / (1 - e / 4) <= e for e in grid)
print(ok)
```

Ele imprime

```
True
```

:::

**Teorema (matrizes aleatórias são RIP).** Seja \(B\) uma matriz ortonormal \(d \times d\) fixa, sejam \(\varepsilon, \delta \in (0, 1)\) e seja \(s \in [d] = \{1, \dots, d\}\). Então, com probabilidade de pelo menos \(1 - \delta\) sobre uma projeção aleatória \(W \in \mathbb R^{n,d}\), a matriz \(WB\) é \((\varepsilon, s)\)-RIP. Tudo isso vale desde que

::: formula
\[ n \ge \part{front}{216}\, \frac{\part{conf}{\ln(2/\delta)} + \part{sets}{s\ln(36\, d/\varepsilon)}}{\part{acc}{\varepsilon^2}} . \]

```python
import math
d, s, eps, delta = 50000, 120, 0.4, 0.01
<<conf|conf = math.log(2 / delta)>>
<<sets|sets = s * math.log(36 * d / eps)>>
<<acc|acc = eps ** 2>>
n = <<front|216>> * (conf + sets) / acc
print(f"{n:.2e}", round(n / d))
```

```text
2.49e+06 50
```

- conf: O preço da confiança.
  Here: \(\ln 200 \approx 5.3\), minúsculo perto do resto.
- sets: O preço de não saber quais \(s\) palavras estão em uso. O vocabulário \(d\) fica dentro do logaritmo.
  Here: \(120 \cdot \ln(4{,}500{,}000) \approx 1{,}838\).
- acc: A acurácia, ao quadrado, no denominador.
  Here: 0,16.
- front: A constante: o 24 do lema do subespaço vezes 9, porque ele roda com acurácia \(\varepsilon/3\).
  Here: dois milhões e meio de linhas.
- all: Linhas da ordem de \(s \ln d\), e não de \(d\).
:::


Em palavras: **uma projeção aleatória com uma constante vezes \(s \ln(d/\varepsilon)/\varepsilon^2\) linhas é RIP para a esparsidade \(s\), na base canônica e em qualquer outra base ortonormal fixa.** Para recuperar mensagens de 60 palavras com o programa linear, você precisa de \({(\varepsilon, 2s)}\)-RIP com \(\varepsilon < 0.414\), então o \(s\) do teorema é 120. A leitura guiada dentro do teorema roda exatamente esse caso.

São dois milhões e meio de linhas, cinquenta vezes mais que as 50.000 contagens com que você começou. Ai. O formato, \(s \ln d\), é o fenômeno de verdade. O 216 é o preço de uma prova montada com uma rede grosseira e uma cota da união sobre cerca de \(10^{365}\) conjuntos de 120 palavras, e é grande demais para certificar qualquer coisa neste tamanho. Existem análises mais finas, com constantes muito menores, que ficam fora desta lição. É por isso que o conserto rodou num caso pequeno o bastante para conferir exatamente.

::: fold A prova: um lema por conjunto de palavras, depois soma

*Prova.* Aplique o lema do subespaço a todo conjunto \(I\) de exatamente \(s\) posições, com acurácia \(\varepsilon/3\) e confiança \(\delta/\binom ds\). Existem \(\binom ds \le d^s\) conjuntos desses, então o lema precisa de \(n \ge 24 \cdot 9\, \big(\ln(2\binom ds/\delta) + s\ln(36/\varepsilon)\big)/\varepsilon^2\), e, como \(\ln \binom ds \le s\ln d\), a hipótese basta. Pela cota da união, com probabilidade de pelo menos \(1 - \delta\), todos os subespaços dão certo ao mesmo tempo. Todo \(\alpha \ne 0\) s-esparso tem as entradas não nulas dentro de algum \(I\) de tamanho \(s\), então \(WB\alpha\) fica nesse subespaço e \(1 - \varepsilon/3 \le \|WB\alpha\|/\|\alpha\| \le 1 + \varepsilon/3\). Elevando ao quadrado, a razão ao quadrado fica entre \(1 - 2\varepsilon/3 + \varepsilon^2/9 \ge 1 - \varepsilon\) e \(1 + 2\varepsilon/3 + \varepsilon^2/9 \le 1 + \varepsilon\) (a última porque \(\varepsilon^2/9 \le \varepsilon/3\)). Isso é a RIP. \(\blacksquare\)

:::

### PCA ou compressed sensing?

Agora você tem dois jeitos de espremer com promessa de recuperação, e eles apostam em coisas diferentes.

| | PCA (lição 23a) | Compressed sensing |
|---|---|---|
| Supõe | as mensagens ficam perto de um subespaço de poucas dimensões | as mensagens são esparsas numa base conhecida |
| Recupera perfeitamente | um arquivo que fica exatamente num subespaço de dimensão \(n\) | toda mensagem s-esparsa, com cerca de \(s \ln d\) números |
| Decodificador | linear | não linear |

O PCA é também o melhor aperto linear com recuperação linear para o arquivo em que você ajusta. Cada um ganha onde a premissa do outro falha. As mensagens de uma palavra são 1-esparsas, então o compressed sensing recupera todas elas com números da ordem de \(\ln d\), enquanto o PCA, com tão poucos números, perde a maioria na média. No sentido contrário, pegue mensagens que ficam exatamente num subespaço de dimensão \(n\). O PCA recupera essas mensagens com \(n\) números. Escolha uma base ortonormal que comece com \(n\) vetores gerando esse subespaço: nela, cada mensagem tem no máximo \(n\) entradas não nulas, então o compressed sensing também se aplica. Só que ele precisa de números da ordem de \(n \ln d\), e com exatamente \(n\) pode falhar. Na sala de correio, as contagens de palavras são esparsas e não ficam perto de um subespaço pequeno, então o compressed sensing é o certo para ter as mensagens de volta, e uma projeção aleatória, para preservar distâncias. Se tudo o que você quer é o melhor resumo de um arquivo fixo, para desenhar o arquivo ou achar os temas principais, use o PCA.

::: questions
**Uma matriz de recuperação mais esperta não consertaria o borrão?** Matriz nenhuma consegue. Acertar toda mensagem de uma palavra quer dizer acertar toda mensagem, e o núcleo não deixa.

**Então recuperar exatamente uma mensagem espremida é impossível, ou não?** Impossível para toda mensagem. Possível para toda mensagem esparsa, quando o aperto não apaga nenhuma lista de \(2s\) palavras, o que a RIP para \(2s\), com \(\varepsilon\) abaixo de 1, garante.

**O programa linear acertou todas as minhas mensagens de teste. A matriz não está boa?** Nessas, está. No exercício Mão na massa aqui embaixo, o programa recupera uma mensagem de duas palavras com três números, mas outras mensagens de duas palavras são indistinguíveis nesse tamanho, então nenhum decodificador consegue acertar todas.

**As constantes do teorema dizem quantos números eu preciso?** Elas dizem um número que basta, a não ser com probabilidade \(\delta\) no sorteio, a partir de uma prova grosseira. Fique com o \(s \ln d\), e não com o 216.
:::

### Código e custo

::: fold O pseudocódigo, e quanto ele custa

```
Encode(W, x):
  W é n × d, sorteada uma vez
  saída: y ← W x

DecodeFewestWords(W, y, s):
  exato quando W é (ε, 2s)-RIP com ε < 1
  for k = 0, 1, …, s:
    for todo conjunto I de k posições:
      if algum v com suporte em I tem W v = y: return v

DecodeL1(W, y):
  exato quando W é (ε, 2s)-RIP com ε < 1/(1+√2)
  resolva o programa linear
    minimize Σ_i t_i  sobre v, t ∈ ℝ^d
    sujeito a W v = y,  −t_i ≤ v_i ≤ t_i  para todo i
  saída: v
```

**Custo.** Codificar custa \(O(nd)\), ou \(O(ns)\) para uma mensagem s-esparsa. `DecodeFewestWords` testa até \(\sum_{k \le s}\binom dk\) suportes, cada um um pequeno problema de mínimos quadrados de custo \(O(nk^2)\): exponencial em \(s\). `DecodeL1` é um programa linear com \(2d\) variáveis e \(n + 2d\) restrições, que se resolve em tempo polinomial em \(n\) e \(d\). Ou seja, espremer é tão barato quanto uma projeção aleatória, e o preço todo está no decodificador, uma troca que compensa quando você espreme muito mais vezes do que decodifica.

:::

::: fold Mão na massa: seis palavras, três números

A matriz do icosaedro, seis palavras, três números guardados. Para o `decode_l1`, use um fato da teoria de programas lineares: quando o mínimo existe, ele é atingido numa solução com no máximo \(n\) entradas não nulas cujas colunas são linearmente independentes. Então, neste problema minúsculo, dá para enumerar todo conjunto de \(n = 3\) colunas, resolver o sistema \(3 \times 3\) e ficar com a solução de menor norma \(\ell_1\).

```python
from itertools import combinations

phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]

def measure(cols, x):
    return [sum(cols[j][r] * x[j] for j in range(len(cols)))
            for r in range(len(cols[0]))]

def l0_norm(x): ...
def rip_constant_pairs(cols): ...
def solve(M, y): ...
def decode_l0(cols, y, s): ...
def decode_l1(cols, y): ...

def close(a, b):
    return max(abs(p - q) for p, q in zip(a, b)) < 1e-9

if __name__ == "__main__":
    assert l0_norm([0, 2.5, 0, -1, 0, 0]) == 2
    assert round(rip_constant_pairs(cols), 3) == 0.447
    for j in range(6):
        for c in (2.5, -1, 7):
            x = [0.0] * 6
            x[j] = c
            y = measure(cols, x)
            assert close(decode_l0(cols, y, 1), x)
            assert close(decode_l1(cols, y), x)
    print("all asserts pass")
```

1. Implemente `l0_norm` e `rip_constant_pairs`, a constante RIP para \(2s = 2\), a partir dos autovalores de cada tabela \(2 \times 2\) de produtos escalares das colunas.
2. Implemente `solve(M, y)`, eliminação de Gauss com pivoteamento parcial, que devolve `None` num sistema singular.
3. Implemente `decode_l0` (teste suportes de tamanho 1 até \(s\), resolva mínimos quadrados em cada um e aceite o que bater exatamente) e `decode_l1` (a enumeração de cima). Os asserts conferem as 18 mensagens de uma palavra.
4. Agora pegue uma mensagem de duas palavras, \(x = (1, 0, 0, 2, 0, 0)\). A matriz é \((\varepsilon, 4)\)-RIP para algum \(\varepsilon < 1\)? (Pense em quatro vetores em \(\mathbb R^3\).) Ache duas mensagens diferentes de duas palavras com os mesmos três números guardados e depois veja o que o `decode_l1` devolve para \(x\). O que isso diz sobre uma recuperação que funciona numa mensagem mas não tem garantia?

:::

### Teste o que ficou

::: pencil
**1.** A constante do projeto de quatro linhas para \(2s = 2\) é a que você leu no laboratório, abaixo de 1. Para que esparsidade \(s\) o teorema de menos palavras promete recuperação exata com ele? Do que precisaria \(s = 2\), e o desenho tem isso? Na ordem free, prize, winner, urgent, claim, wire, ache duas mensagens diferentes de duas palavras, cada palavra usada uma vez, que dão os mesmos quatro números guardados. O que isso faz com qualquer decodificador?

:::: answer Confira
Ele promete \(s = 1\). Para \(s = 2\), precisa de \((\varepsilon, 4)\)-RIP com \(\varepsilon < 1\). As quatro primeiras colunas começam todas com 0, então moram em três dimensões e são dependentes: chamando essas colunas de \(w_1, \dots, w_4\), \(w_1 - w_2 - w_3 + w_4 = 0\). Então \(v = (1, -1, -1, 1, 0, 0)\) é espremido em nada, e a constante para quatro palavras é exatamente 1. “free” e “urgent” uma vez cada, e “prize” e “winner” uma vez cada, guardam os dois \((0, 2/\sqrt 3, 0, 0)\). Um decodificador só vê os números guardados, então dá a mesma resposta para os dois e erra em pelo menos um.
::::
:::

::: pencil
**2.** Uma mensagem usa “free” uma vez e “urgent” cinco vezes. Tome \(s = 1\): quanto valem \(x_s\) e \(\|x - x_s\|_1\)? O que o teorema \(\ell_1\) promete sobre \(\|x^\star - x\|_2\) para uma matriz de constante 0,408 e para uma de 0,2? A primeira promessa serve para alguma coisa?

:::: answer Confira
\(x_s\) guarda o 5 de “urgent”, e \(\|x - x_s\|_1 = 1\). Com \(\varepsilon = 0.408\), \(\rho \approx 0.975\) e o fator \(2(1+\rho)/(1-\rho)\) é cerca de 156 (cerca de 162 com o \(1/\sqrt 6\) sem arredondar: perto do limiar, a conta é sensível). A mensagem tem comprimento \(\sqrt{26} \approx 5.1\), então a promessa é verdadeira e inútil. Com \(\varepsilon = 0.2\), \(\rho \approx 0.354\) e o fator é cerca de 4,19: ainda fraco, mas diz alguma coisa.
::::
:::

::: pencil
**3.** Uma colega roda a matriz do icosaedro com o programa linear em 2.000 mensagens aleatórias de uma palavra e não vê erro nenhum. Outra diz que o resultado desta lição não cobre essa matriz. O que há de verdade em cada afirmação, e o que você mudaria para colocar no ar com certificado?

:::: answer Confira
As duas são verdade. Os testes mostram que o programa funcionou no que foi testado. O teorema \(\ell_1\) precisa de \((\varepsilon, 2)\)-RIP com \(\varepsilon < 0.414\), e o icosaedro tem 0,447, então o teorema não diz nada nem a favor nem contra, por mais mensagens que você teste. Ele não diz que a matriz falha. Em mensagens de duas palavras, alguns pares guardam os mesmos números, então ali nenhum decodificador é exato. Para colocar no ar com certificado, use uma matriz com constante abaixo de 0,414, como o projeto de quatro linhas.
::::
:::

### Um problema

**Problema 1 (de quantos números a recuperação esparsa precisa?).** Seja \(W \in \mathbb R^{n,d}\) com \(n < 2s \le d\). Mostre que existem dois vetores s-esparsos diferentes com os mesmos números guardados \(Wx\), de modo que nenhum decodificador consegue recuperar toda mensagem s-esparsa a partir de \(W\). Confira com a matriz do icosaedro, em que \(n = 3\) e \(s = 2\).

::: fold Dicas para o problema 1
Primeira: olhe \(2s\) colunas quaisquer de \(W\). Em quantas dimensões elas moram?

Segunda: elas são dependentes, então algum \(v\) não nulo nessas posições tem \(Wv = 0\).

Terceira: corte \(v\) em duas metades de \(s\) posições cada, \(v = v_I + v_J\). O que \(v_I\) e \(-v_J\) guardam?
:::

::: fold Solução do problema 1
Tome \(2s\) posições quaisquer. As colunas delas são \(2s > n\) vetores em \(\mathbb R^n\), portanto dependentes: algum \(v \ne 0\) apoiado ali tem \(Wv = 0\). Divida as posições em conjuntos \(I\) e \(J\) de tamanho \(s\) e faça \(a = v_I\), \(b = -v_J\). Os dois são s-esparsos, e \(Wa - Wb = Wv = 0\). Eles são diferentes: os suportes são disjuntos, então \(a = b\) faria os dois serem zero e \(v = 0\). Um decodificador devolve um vetor só para o \(Wa = Wb\) guardado, e erra em \(a\) ou em \(b\). No icosaedro, “free” uma vez mais “claim” uma vez, e “prize” \(\varphi\) vezes mais “winner” \(\varphi\) vezes, guardam os mesmos três números.
:::
