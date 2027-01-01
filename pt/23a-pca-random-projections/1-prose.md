# PCA e projeções aleatórias

## Esprema o e-mail

A equipe de dados quis ajudar e trocou os seus dois scores por uma coisa mais rica: para cada mensagem, quantas vezes aparece nela cada uma de 50.000 palavras. Um 3 em “free”, um 1 em “prize” e zero em quase todo o resto. Cada um desses números é uma **contagem de palavra**.

Na quarta-feira, tudo estava lento. Uma mensagem eram dois números e agora são 50.000. O filtro de vizinho mais próximo da [lição 19](../../19-nearest-neighbor/3-page/3-page.html) compara uma mensagem nova com todas as 200.000 guardadas, o que agora dá dez bilhões de multiplicações a cada mensagem que chega. Guardado como lista simples, com 4 bytes por número, o arquivo ocupa 40 gigabytes, e os montinhos da lição 22 saem embolados. A lição 19 até avisou que mais números podem piorar um filtro.

Alguém da equipe tem a ideia óbvia. “Esprema cada mensagem em algumas centenas de números. Ninguém precisa de cinquenta mil.” (Sim, daria para guardar só as contagens diferentes de zero. Espremer vale a pena quando as listas precisam ser curtas e todas do mesmo tamanho.)

Ótimo. Quais centenas? E, quando você terminar, duas mensagens que estavam longe uma da outra vão continuar longe? O vizinho mais próximo e o k-means funcionam à base de distâncias, então, se o aperto entortar as distâncias, você terá construído um filtro rápido e errado.

Esta lição tem duas respostas, e elas não podiam ser mais diferentes. Uma estuda o seu e-mail e fica com as melhores direções. A outra nunca olha mensagem nenhuma, joga dados e mesmo assim preserva todas as distâncias, com alta probabilidade. Antes de você acreditar nisso, vamos espremer umas mensagens na mão.

## Três palavras, dois números

Encolha o vocabulário para “free”, “prize” e “meeting” (grátis, prêmio e reunião). Uma mensagem agora são três contagens, e você só pode guardar dois números. Tente a regra óbvia: o primeiro número é free mais prize, e o segundo é meeting.

::: pencil
Esprema estas três mensagens: A, com contagens (3, 2, 0), B, com (2, 3, 0), e C, com (0, 1, 3). Depois veja a distância entre elas, antes e depois. A distância entre duas listas é a raiz quadrada da soma dos quadrados das diferenças.

:::: answer Confira
A vira (5, 0), B vira (5, 0), e C vira (1, 3).

A e B estavam a \(\sqrt{1 + 1} \approx 1.41\) uma da outra. Agora estão a 0: idênticas. A e C estavam a \(\sqrt{9 + 1 + 9} \approx 4.36\), e agora estão a \(\sqrt{16 + 9} = 5\). Uma distância sumiu e outra cresceu.
::::
:::

O que você acabou de fazer na mão é uma matriz. Uma **matriz de compressão** \(W\) tem \(n\) linhas, uma para cada número que você guarda, e \(d\) colunas, uma por palavra, com \(n < d\). Na matemática isso se escreve \(W \in \mathbb R^{n,d}\). A lista guardada é \(y = Wx\): cada entrada é uma linha de \(W\) vezes a mensagem, entrada por entrada, tudo somado. A sua regra é

\[ W = \begin{pmatrix} 1 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix}. \]
Tip: A linha de cima soma as contagens de “free” e “prize”, e a de baixo fica com a contagem de “meeting”.

Para ter uma mensagem de volta, você usa uma segunda matriz, a **matriz de recuperação** \(U \in \mathbb R^{d,n}\). Ela transforma \(y\) na **mensagem recuperada**, \(\tilde x = Uy\), outra vez com \(d\) entradas. Para um (5, 0) guardado, um chute justo é dividir o 5 ao meio: (2,5; 2,5; 0). O til quer dizer “mais ou menos \(x\)”. O estrago é o **erro quadrático** \(\|x - \tilde x\|^2\), em que \(\|v\|\) é o comprimento da lista \(v\) e \(\|v\|^2\) é a soma dos quadrados das entradas dela. Para A, dá \(0.5^2 + 0.5^2 = 0.5\).

B também volta como (2,5; 2,5; 0). Não há \(U\) mais esperta, nem outro procedimento, que resolva, porque A e B são guardadas como a mesma coisa. Elas diferem por \(v = (1, -1, 0)\), e \(Wv = 0\), então

\[ W(x + v) = Wx + Wv = Wx. \]
Tip: Somar a uma mensagem a diferença invisível \(v\) não muda nada no que é guardado, porque \(W\) transforma \(v\) em zeros.

Sempre que \(n < d\), existe um \(v \ne 0\) invisível desses: as equações \(Wv = 0\) são só \(n\) equações com \(d\) incógnitas, e um sistema assim sempre tem solução além do zero. O conjunto de todos os \(v\) com \(Wv = 0\) é o **núcleo** de \(W\). **Portanto, nenhum aperto deixa você recuperar toda mensagem.**

[[diagram:squeeze]]

Todo aperto perde alguma coisa. O jogo é escolher o quê.

## Seis mensagens, um número

Aqui vai um arquivo pequeno com as mesmas três palavras. As três de cima têm cara de spam, e as três de baixo, de notas de reunião.

| mensagem | free | prize | meeting |
|---|---|---|---|
| \(x_1\) | 3 | 2 | 0 |
| \(x_2\) | 2 | 2 | 1 |
| \(x_3\) | 4 | 3 | 0 |
| \(x_4\) | 0 | 1 | 3 |
| \(x_5\) | 1 | 0 | 4 |
| \(x_6\) | 0 | 0 | 2 |

Agora você só pode guardar **um** número de cada. Imagine as mensagens como seis pontos no espaço. Escolha uma reta que passe pela origem e guarde até onde, ao longo dela, cai a sombra de cada ponto. Para recuperar, volte para a sombra. O erro quadrático total é a soma, nos seis pontos, do quadrado da distância de cada ponto até a sombra dele.

[[diagram:shadow]]

Uma sombra parte a mensagem num pedaço que você guarda e num pedaço que você perde, em ângulo reto. Então vale Pitágoras: comprimento ao quadrado = guardado + perdido. O comprimento ao quadrado não quer saber que reta você escolheu, então **perder o mínimo é o mesmo que guardar o máximo**.

- Escolha o eixo do “free”: você guarda a contagem de free e perde o resto. Erro quadrático total: 48.
- Escolha o eixo do “meeting”: também dá 48, por coincidência.
- Escolha a “direção do spam”, a meio caminho entre free e prize: 32.

Será que uma reta inclinada ganha do 32? Gire a reta e veja. Depois se dê o direito a dois números, o que quer dizer um plano no lugar de uma reta.

[[lab]]

Agora olhe a reta que você achou. Os seis pontos formam uma nuvem esticada, que vai das mensagens de spam até as notas de reunião.

::: guess
A sua melhor reta corre na direção em que essa nuvem é mais comprida?

- Sim, a direção mais comprida tem que guardar mais: Um chute natural, e essa é a armadilha. Aqui as retas têm que partir da origem. Ponha os controles em 36,5° e −38,5°, perto da direção comprida da nuvem, e leia a perda.
+ Não, ela sai da origem em direção ao meio da nuvem: Isso. As sombras são medidas a partir da origem.

---

Uma reta pela origem que aponta para onde a nuvem está esticada perde cerca de 45, bem pior que os 32 da direção do spam. A sua melhor reta perde 28,13. O comprimento da nuvem é só uma parte da história. A reta ganha, por cada ponto, o quanto a sombra dele se afasta da origem, e aqui a maior parte disso vem de apontar para onde os pontos estão.
:::

Um plano se sai muito melhor que uma reta. O melhor perde 1,19, menos que a sua regra feita na mão, de free mais prize e meeting, que perde 2.

## PCA: as direções que guardam mais

Você achou a melhor reta e o melhor plano girando controles. Com 50.000 palavras, não há controles no mundo que deem conta. O método que acha essas direções é a **análise de componentes principais**, ou **PCA**, e cada palavra de que ele precisa dá nome a uma coisa que você acabou de ver.

Primeiro, a tarefa posta no papel. Você tem \(m\) mensagens. Escolha uma \(W\) e uma \(U\), as mesmas para todas as mensagens, de modo que o erro quadrático total seja o menor possível:

::: formula
\[ \part{best}{\operatorname*{argmin}_{W \in \mathbb R^{n,d},\, U \in \mathbb R^{d,n}}} \; \part{sum}{\sum_{i=1}^{m}} \part{err}{\| \part{msg}{x_i} - \part{trip}{U W x_i} \|^2} \]

```python
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]
def mul(M, v):
    return [sum(a * b for a, b in zip(row, v)) for row in M]
r = 0.5 ** 0.5
W, U = [[r, r, 0]], [[r], [r], [0]]

total = 0
for <<msg|x in X>>:
    back = <<trip|mul(U, mul(W, x))>>
    <<sum|total +=>> <<err|sum((a - b) ** 2 for a, b in zip(x, back))>>
print(round(total, 2))
```

```text
32.0
```

- msg: \(x_i\) é a mensagem número \(i\) das \(m\).
  Here: as seis linhas da tabela.
- trip: Esprema com \(W\) e depois recupere com \(U\). É a viagem de ida e volta.
  Here: na direção do spam, \(x_1 = (3, 2, 0)\) volta como (2,5; 2,5; 0).
- err: O erro quadrático dessa única ida e volta.
  Here: 0,5 para \(x_1\).
- sum: Some em todas as mensagens.
  Here: 32.
- best (no code): “argmin” quer dizer o **par** \((W, U)\) que faz o total ser o menor, e não o próprio menor total. O programa só dá nota a um par. Achar o melhor é o trabalho que vem a seguir.
  Here: com \(n = 1\), a reta que você achou no laboratório.
- all: Ache o jeito de espremer e o de desespremer que, juntos, perdem o mínimo no arquivo.
:::

É matriz que não acaba mais para vasculhar. Três jogadas reduzem isso a quase nada, e cada uma cabe numa frase.

### 1. Recupere com a sombra

Quaisquer que sejam a \(U\) e a \(W\) escolhidas, as mensagens recuperadas ficam todas numa reta, num plano ou num “plano” com mais dimensões (um subespaço) que passa pela origem, com no máximo \(n\) dimensões. Em que ponto dela a mensagem \(x\) deve cair? No mais próximo, que é a sombra.

Para escrever uma sombra, tome colunas **ortonormais** \(u_1, \dots, u_n\) que geram esse subespaço: cada uma de comprimento 1, e todas perpendiculares duas a duas. Ponha lado a lado e chame de \(U\). Então os números guardados são \(U^\top x\), em que a **transposta** \(U^\top\) é a mesma tabela com as colunas viradas em linhas, e a mensagem recuperada é \(UU^\top x\). **Logo, sempre existe um par ótimo com colunas ortonormais em \(U\) e com \(W = U^\top\).** Metade da busca foi embora.

::: fold O lema e a prova
**Lema (o melhor par é uma projeção).** Existe um par que resolve o problema do PCA em que as colunas de \(U\) são ortonormais, \(U^\top U = I\), e \(W = U^\top\). Aqui, \(I\) é a matriz identidade, com uns na diagonal e zeros no resto, e \(U^\top U\) junta todos os produtos escalares \(u_j \cdot u_k\).

*Prova.* Pegue um par \((U, W)\) qualquer. A gente vai montar um par do tipo prometido que se sai pelo menos tão bem.

::: steps
**As idas e voltas formam um conjunto plano.** Seja \(R = \{UWx : x \in \mathbb R^d\}\), ou seja, “todos os vetores que a ida e volta consegue produzir”. É um subespaço linear (fechado para soma e para multiplicação por número) de dimensão no máximo \(n\).
Why: todo \(UWx\) é \(U\) vezes uma lista de \(n\) números.

**Dê a ele uma base ortonormal.** Tome \(V \in \mathbb R^{d,n}\), com \(V^\top V = I\), cujas colunas geram \(R\). Se \(R\) tem menos de \(n\) dimensões, acrescente colunas ortonormais.
Why: todo subespaço tem uma base ortonormal, e um subespaço maior só pode aproximar os pontos.

**Escreva a distância.** Para uma mensagem \(x\), tome um ponto \(Vy\) qualquer. Então \(\|x - Vy\|^2 = \|x\|^2 + y^\top V^\top V y - 2\,y^\top V^\top x = \|x\|^2 + \|y\|^2 - 2\,y \cdot (V^\top x)\).
Why: \(\|a - b\|^2 = \|a\|^2 + \|b\|^2 - 2\,a \cdot b\), e \(V^\top V = I\).

**O ponto mais próximo é a sombra.** O lado direito é uma tigela em \(y\). A inclinação dela, \(2y - 2V^\top x\), é zero exatamente em \(y = V^\top x\), então o ponto mais próximo é \(VV^\top x\).
Why: o termo \(\|y\|^2\) faz a tigela se curvar para cima, então o ponto plano é o fundo.

**Compare.** A ida e volta antiga, \(UWx\), é um ponto de \(R\), então \(\|x - UWx\|^2 \ge \|x - VV^\top x\|^2\). Some em todas as mensagens: \((V, V^\top)\) não perde mais que \((U, W)\).
Why: o ponto mais próximo está pelo menos tão perto quanto qualquer outro.
:::

Comece de um par ótimo, e o par montado a partir dele também é ótimo. Falta mostrar que existe um par ótimo, e o teorema mais abaixo faz isso: constrói um. \(\blacksquare\)

Então o problema agora é uma busca só em \(U\), \(\operatorname{argmin}_{U \in \mathbb R^{d,n},\, U^\top U = I} \sum_{i=1}^m \|x_i - UU^\top x_i\|^2\), e, pela próxima jogada, isso é o mesmo que \(\operatorname{argmax}_{U^\top U = I} \operatorname{trace}\big(U^\top A U\big)\).

Um número para isso, no arquivo. Esprema com a regra desajeitada \(0.3\,\text{free} + 0.2\,\text{prize} + 0.1\,\text{meeting}\) e recupere multiplicando por (2, 1, 0). Depois fique com a mesma reta, mas use a sombra:

```python
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))

def error(u, w):
    return sum(sum((xi - ui * dot(w, x)) ** 2
                   for xi, ui in zip(x, u)) for x in X)

u, w = (2, 1, 0), (0.3, 0.2, 0.1)
v = [a / dot(u, u) ** 0.5 for a in u]
print(round(error(u, w), 2), round(error(v, v), 2))
```

Ele imprime `35.2 32.8`.
:::

### 2. Perder o mínimo é guardar o máximo

Você viu isso com uma sombra só. Com \(n\) colunas, a leitura é a mesma.

::: formula
\[ \part{lost}{\|x - UU^\top x\|^2} = \part{whole}{\|x\|^2} - \part{kept}{\|U^\top x\|^2} \]

```python
x = (3, 2, 0)
u = (0.5 ** 0.5, 0.5 ** 0.5, 0)
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
y = dot(u, x)
back = [y * ui for ui in u]

<<whole|whole = dot(x, x)>>
<<kept|kept = y ** 2>>
<<lost|lost = sum((a - b) ** 2 for a, b in zip(x, back))>>
print(<<whole|whole>>, round(<<kept|kept>>, 2), round(<<lost|lost>>, 2))
```

```text
13 12.5 0.5
```

- whole: O quadrado do comprimento da mensagem. Aperto nenhum muda isso.
  Here: para \(x_1 = (3, 2, 0)\), \(9 + 4 = 13\).
- kept: O quadrado do comprimento dos \(n\) números guardados, \(U^\top x\). Com uma coluna só, \(U^\top x\) é um número.
  Here: na direção do spam, \((5/\sqrt 2)^2 = 12.5\).
- lost: O erro quadrático da ida e volta.
  Here: 0,5.
- all: O que você perde é o que tinha menos o que guardou.
:::

O primeiro termo não quer saber que \(U\) você escolheu. Então escolha a \(U\) que guarda mais.

::: fold A linha de álgebra por trás disso
Abra \(\|a - b\|^2\) com \(a = x\) e \(b = UU^\top x\): \(\|x - UU^\top x\|^2 = \|x\|^2 - 2\,x^\top UU^\top x + x^\top U (U^\top U) U^\top x\). Como \(U^\top U = I\), o último termo é \(x^\top UU^\top x\), e, como \(-2 + 1 = -1\), sobra um deles com sinal de menos. Por fim, \(x^\top UU^\top x = \|U^\top x\|^2\).
:::

### 3. O arquivo tem os próprios eixos

Aqui está o que você achou com os controles, tudo numa figura só.

[[diagram:pca]]

São três direções em ângulo reto: a sua melhor reta, uma segunda dentro do seu melhor plano e a que o plano joga fora. Quanto cada uma guarda, somando os quadrados das sombras das seis mensagens? 49,87; 26,94 e 1,19. Juntas dão 78, o quadrado do comprimento do arquivo inteiro.

Agora os nomes. O que uma direção \(u\) de comprimento 1 guarda, \(\sum_i (u \cdot x_i)^2\), dá para ler de uma tabela só, a **matriz de dispersão** \(A = \sum_i x_i x_i^\top\). Aqui, \(x x^\top\) é o **produto externo**, uma tabela \(d \times d\) com \(x_j x_k\) na linha \(j\), coluna \(k\). A parte guardada é \(u^\top A u\). Com \(n\) colunas, você soma \(n\) dessas, e essa soma se chama o **traço** de \(U^\top A U\): o traço de uma tabela quadrada é a soma da diagonal.

::: fold Uma tabela guarda tudo, com o programa
Para uma mensagem, \(\|U^\top x\|^2\) é a soma dos quadrados dos \(n\) números guardados. Esses quadrados são a diagonal de \((U^\top x)(U^\top x)^\top = U^\top x x^\top U\), então \(\|U^\top x\|^2 = \operatorname{trace}(U^\top x x^\top U)\). Parece uma volta à toa, e se paga na hora: o traço de uma soma é a soma dos traços, então somar nas mensagens dá \(\operatorname{trace}\big(U^\top (\sum_i x_i x_i^\top) U\big)\).

::: formula
\[ \part{err}{\sum_{i=1}^m \|x_i - UU^\top x_i\|^2} = \part{whole}{\sum_{i=1}^m \|x_i\|^2} - \part{kept}{\operatorname{trace}\big(U^\top \part{scatter}{A}\, U\big)} \]

```python
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
u = (0.5 ** 0.5, 0.5 ** 0.5, 0)

<<scatter|A = [[sum(x[j] * x[k] for x in X) for k in range(3)]
     for j in range(3)]>>
<<whole|whole = sum(dot(x, x) for x in X)>>
<<kept|kept = dot(u, [dot(row, u) for row in A])>>
<<err|err = whole - kept>>
print(A)
print(<<whole|whole>>, round(<<kept|kept>>, 2), round(<<err|err>>, 2))
```

```text
[[30, 22, 6], [22, 18, 5], [6, 5, 30]]
78 46.0 32.0
```

- scatter: \(A\), montada uma vez a partir do arquivo inteiro.
  Here: o 30 do canto é \(3^2 + 2^2 + 4^2 + 0 + 1^2 + 0\), os quadrados das contagens de “free”.
- whole: Todos os quadrados de comprimento juntos.
  Here: 78.
- kept: \(U^\top A U\) é uma tabela \(n \times n\), e o traço dela soma o que cada uma das \(n\) colunas guarda. Com uma coluna só, é um número, \(u^\top A u\).
  Here: 46.
- err: O erro quadrático total.
  Here: \(78 - 46 = 32\), de novo o número da direção do spam.
- all: O erro é o que o arquivo tinha menos o que as suas direções guardam, e \(A\) é tudo o que você precisa saber sobre o arquivo.
:::

:::

E as suas três direções especiais são as que \(A\) só estica: \(Au = \lambda u\). Um \(u\) assim é um **autovetor**, e o fator \(\lambda\), o **autovalor** dele, é exatamente o que aquele eixo guarda. Isso não é sorte das nossas seis mensagens. \(A\) é simétrica, então a álgebra linear promete \(d\) autovetores de comprimento 1, todos em ângulo reto: um conjunto completo de eixos para qualquer arquivo. Chame esses autovetores de \(v_1, \dots, v_d\) e os autovalores de \(D_{1,1} \ge D_{2,2} \ge \dots \ge D_{d,d}\). Nenhum é negativo.

### Por que nada ganha dos primeiros eixos

Pegue a direção do spam, \(u = (0.707, 0.707, 0)\). Ela tem comprimento 1. As sombras dela nos três eixos têm comprimentos 0,923, 0,361 e \(-0.135\), e, por Pitágoras, os quadrados somam 1. Esses quadrados, 0,852; 0,130 e 0,018, são o jeito como a direção se reparte pelos eixos. Pense neles como uma moeda de dinheiro (não de cara ou coroa) cortada em pedaços. Não há termos cruzados entre eixos que \(A\) só estica, então a direção guarda \(49.87 \times 0.852 + 26.94 \times 0.130 + 1.19 \times 0.018 = 46\).

Com \(n\) direções em ângulo reto você tem \(n\) moedas, e \(\beta_j\) (beta) é quanto cai no eixo \(j\). São dois fatos, e os dois são simples:

- **Todas as moedas juntas somam \(n\).** Cada direção sua tem comprimento 1, então os pedaços dela somam 1.
- **Nenhum eixo recebe mais de um.** \(\beta_j\) é o quadrado do comprimento da sombra do eixo \(j\) no plano (ou reta, ou subespaço) que você escolheu. Uma sombra nunca é mais comprida que aquilo que a projeta, e o eixo tem comprimento 1.

::: formula
\[ \part{kept}{\operatorname{trace}(U^\top A U)} = \part{sum}{\sum_{j=1}^{d}} \part{spread}{D_{j,j}}\, \part{beta}{\beta_j}, \qquad \part{share}{\beta_j = \sum_{i=1}^n (u_i \cdot v_j)^2} \]

```python
V = [(0.738, 0.567, 0.366), (0.298, 0.212, -0.931),
     (0.605, -0.796, 0.012)]
D = [49.87, 26.94, 1.19]
U = [(0.5 ** 0.5, 0.5 ** 0.5, 0)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))

beta = <<share|[sum(dot(u, v) ** 2 for u in U) for v in V]>>
kept = <<sum|sum(>><<spread|d>> * <<beta|b>> <<sum|for d, b in zip(D, beta))>>
print([round(b, 3) for b in beta], round(sum(beta), 2))
print(<<kept|round(kept, 1)>>)
```

```text
[0.852, 0.13, 0.018] 1.0
46.0
```

- share: Deite cada uma das suas colunas \(u_i\) sobre o eixo \(v_j\), eleve ao quadrado o comprimento da sombra e some.
  Here: uma coluna só, a direção do spam.
- beta: Quanto do eixo \(j\) as suas direções pegam, entre 0 e 1. É a única coisa que a sua escolha muda.
  Here: 0,852; 0,130; 0,018.
- spread: \(D_{j,j}\), o que o eixo \(j\) guarda se você pegar ele inteiro. Quem fixa isso é o arquivo.
  Here: 49,87; 26,94; 1,19.
- sum: Cada eixo paga o valor dele vezes a sua fatia.
- kept: O que as suas direções guardam.
  Here: 46, o mesmo que pela tabela \(A\).
- all: Solte \(n\) moedas nos eixos, no máximo uma por eixo, e o eixo \(j\) paga \(D_{j,j}\) por moeda.
:::

Onde você põe as suas moedas? Uma moeda inteira em cada um dos \(n\) eixos que pagam mais. E dá para fazer exatamente isso: tome como direções esses próprios eixos. Nada guarda mais.

**Teorema (PCA).** Tome quaisquer mensagens \(x_1, \dots, x_m\) em \(\mathbb R^d\). Ache os \(n\) maiores autovalores da matriz de dispersão \(\sum_i x_i x_i^\top\), escolha um autovetor de comprimento 1 para cada um, todos em ângulo reto, e ponha lado a lado como \(U\). Nenhum par \((W, U)\) perde menos nessas mensagens que o par \((U^\top, U)\).

Essas colunas são os **componentes principais** do arquivo. **Guarde a posição de cada mensagem ao longo dos eixos que guardam mais.** O que se perde é o que os eixos descartados teriam guardado, \(D_{n+1,n+1} + \dots + D_{d,d}\). Com um número, isso é \(26.94 + 1.19 = 28.13\). Com dois, é 1,19. Os seus controles estavam certos.

Na prática, o pessoal costuma subtrair primeiro a mensagem média. Isso é a **centralização**: os eixos passam a atravessar o meio da nuvem, e o primeiro é de fato a direção em que a nuvem é mais comprida.

::: fold O argumento completo: de onde vêm os β e por que eles obedecem às regras
*Prova.* Pelas jogadas 1 e 2, basta mostrar que \(\operatorname{trace}(U^\top AU) \le \sum_{j=1}^n D_{j,j}\) para toda \(U \in \mathbb R^{d,n}\) com colunas ortonormais, e que os primeiros autovetores chegam lá.

O fato que vem da álgebra linear é a **decomposição espectral**: uma matriz simétrica pode ser escrita como \(A = VDV^\top\), em que as colunas da matriz \(V\), \(d \times d\), são autovetores ortonormais (\(V^\top V = VV^\top = I\)), e \(D\) é diagonal, com os autovalores. E \(A\) é **semidefinida positiva**, \(v^\top A v = \sum_i (v \cdot x_i)^2 \ge 0\) para todo \(v\), então nenhum autovalor é negativo.

::: steps
**Mude as coordenadas.** Seja \(B = V^\top U\), de modo que a coluna \(i\) de \(B\) lista \(u_i\) nos eixos novos. Então \(VB = U\) e \(U^\top AU = B^\top V^\top (VDV^\top) VB = B^\top D B\).
Why: \(VV^\top = I\) e \(V^\top V = I\).

**Leia o traço.** A entrada \((i, i)\) de \(B^\top DB\) é \(\sum_j D_{j,j} B_{j,i}^2\). Somando em \(i\), dá \(\sum_j D_{j,j} \beta_j\), com \(\beta_j = \sum_{i=1}^n B_{j,i}^2\).
Why: é assim que se lê o produto com uma matriz diagonal.

**As capturas \(\beta_j\) (o quanto cada eixo captura) somam \(n\).** \(\sum_j \beta_j = \sum_{i=1}^n \sum_j B_{j,i}^2 = n\).
Why: as colunas de \(B\) são ortonormais, \(B^\top B = U^\top VV^\top U = U^\top U = I\), então cada uma tem comprimento 1.

**Nenhuma captura passa de 1.** Complete as \(n\) colunas de \(B\) até uma base ortonormal inteira, uma matriz quadrada \(\tilde B\) com \(\tilde B^\top \tilde B = I\). Então vale também \(\tilde B \tilde B^\top = I\), e cada linha de \(\tilde B\) tem quadrado do comprimento 1. A linha \(j\) de \(B\) é um pedaço dessa linha.
Why: a inversa de uma matriz quadrada funciona dos dois lados, e tirar entradas só pode encurtar uma linha.

**Gaste as moedas do melhor jeito.** Suponha que algum \(j \le n\) tem \(\beta_j < 1\). Se o total está abaixo de \(n\), aumente \(\beta_j\). Senão, algum \(k > n\) tem \(\beta_k > 0\): passe \(t = \min(1 - \beta_j, \beta_k)\) de \(k\) para \(j\), o que muda o valor em \(t(D_{j,j} - D_{k,k}) \ge 0\). Cada movimento enche um eixo do começo ou esvazia um do fim, então a gente termina em \(n\) uns seguidos de zeros, sem nunca ter perdido valor.
Why: \(D_{j,j} \ge D_{k,k} \ge 0\) quando \(j < k\). (O máximo é tomado sobre totais de no máximo \(n\), o que só pode deixar o máximo maior ou igual.)

**A cota é atingida.** Com \(U = (u_1, \dots, u_n)\), a matriz \(B\) são as \(n\) primeiras colunas de \(I\), então \(\beta = (1, \dots, 1, 0, \dots, 0)\), e o traço é \(\sum_{j=1}^n D_{j,j}\).
Why: cada autovetor é um dos eixos novos.
:::

Portanto, nenhuma \(U\) guarda mais que os \(n\) maiores autovalores, e os primeiros autovetores guardam exatamente isso. \(\blacksquare\)

O passo do gasto, testado contra 100.000 capturas aleatórias com \(n = 2\):

```python
import random
D = [49.87, 26.94, 1.19]
rng = random.Random(0)
best = 0.0
for _ in range(100000):
    beta = [rng.random() for _ in D]
    if sum(beta) <= 2:
        best = max(best, sum(a * b for a, b in zip(D, beta)))
print(round(best, 2), round(sum(D[:2]), 2))
```

Ele imprime `75.92 76.81`: chega perto, mas nunca passa.
:::

::: fold O erro que sobra, calculado
A diagonal de \(x_i x_i^\top\) tem os quadrados das contagens, então \(\operatorname{trace}(A) = \sum_i \|x_i\|^2\). O traço também é igual à soma de todos os autovalores: a entrada \(i\) da diagonal de \(VDV^\top\) é \(\sum_j V_{i,j}^2 D_{j,j}\), e cada coluna de \(V\) tem quadrado do comprimento 1. Então o menor erro quadrático total é

\[ \sum_{i=1}^m \|x_i\|^2 - \sum_{j=1}^n D_{j,j} = \sum_{j=n+1}^{d} D_{j,j}. \]
Tip: O que você perde é tudo o que as mensagens tinham menos o que as direções guardadas capturam, e isso dá a soma dos autovalores que você jogou fora.
Formal: Autovalores em ordem, do maior para o menor, guardando os \(n\) primeiros.
:::

::: fold Ache os autovalores na mão: iteração de potências
Multiplique um vetor inicial por \(A\) várias e várias vezes, voltando o comprimento para 1 a cada vez. O esticão no eixo mais comprido ganha, então o vetor vai virando na direção de \(u_1\). Depois retire esse eixo, subtraindo \(\lambda_1 u_1 u_1^\top\) (isso se chama **deflação**), e repita. A rapidez com que ele vira depende da distância entre autovalores vizinhos.

```python
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
A = [[sum(x[i] * x[j] for x in X) for j in range(3)]
     for i in range(3)]
eigenvalues = []
for _ in range(3):
    u = [1.0, 0.5, 0.25]
    for _ in range(500):
        u = [dot(row, u) for row in A]
        u = [a / dot(u, u) ** 0.5 for a in u]
    lam = dot(u, [dot(row, u) for row in A])
    eigenvalues.append(lam)
    A = [[A[i][j] - lam * u[i] * u[j] for j in range(3)]
         for i in range(3)]
print([round(l, 2) for l in eigenvalues])
print(round(sum(eigenvalues[1:]), 2), round(eigenvalues[2], 2))
```

Ele imprime `[49.87, 26.94, 1.19]` e `28.13 1.19`.
:::

::: fold Centralização, e uma reta que o PCA reencontra
Com a **média** \(\mu = \frac1m \sum_i x_i\), rode o PCA em \(x_1 - \mu, \dots, x_m - \mu\). Guarde \(\mu\) uma vez; uma mensagem é recuperada como \(\mu + UU^\top(x - \mu)\).

Plante uma reta e veja se o PCA desenterra. Sorteie pontos \((10 + t,\ 4 + 3t + e)\), com \(t\) uniforme em \([-1, 1]\) e \(e\) um ruidinho gaussiano (desvio padrão 0,2). A direção da própria reta é \((1, 3)/\sqrt{10} \approx (0.316, 0.949)\), e ela fica bem longe da origem:

```python
import random
rng = random.Random(5)
pts = []
for _ in range(1000):
    t = rng.uniform(-1, 1)
    pts.append((10 + t, 4 + 3 * t + rng.gauss(0, 0.2)))

def top(points):
    a = sum(p[0] * p[0] for p in points)
    b = sum(p[0] * p[1] for p in points)
    d = sum(p[1] * p[1] for p in points)
    lam = (a + d) / 2 + (((a - d) / 2) ** 2 + b * b) ** 0.5
    u = (b, lam - a)
    size = (u[0] ** 2 + u[1] ** 2) ** 0.5
    return [round(c / size, 3) for c in u]

mu = [sum(p[k] for p in pts) / len(pts) for k in (0, 1)]
print(top(pts))
print(top([(p[0] - mu[0], p[1] - mu[1]) for p in pts]))
```

Ele imprime `[0.925, 0.38]` e depois `[0.312, 0.95]`. (Uma matriz simétrica \(2 \times 2\) tem a fórmula fechada usada em `lam`.) Sem centralizar, o primeiro componente aponta para a nuvem. Centralizando, ele acha a reta.
:::

::: fold O mesmo argumento de cabeça para baixo: os menores autovalores (a lição 22 usou isso)
A [lição 22](../../22-clustering/3-page/3-page.html) precisava do contrário: colunas ortonormais \(H\) que deixem \(\operatorname{trace}(H^\top L H)\) o **menor** possível, para uma \(L\) simétrica. A mesma mudança de coordenadas dá \(\operatorname{trace}(H^\top L H) = \sum_j D_{j,j}\beta_j\), agora com os autovalores de \(L\), com \(0 \le \beta_j \le 1\) e \(\sum_j \beta_j = k\). Você quer as moedas nos eixos mais baratos. Aqui o total é exatamente \(k\), então passe captura de um eixo caro para um barato, o que nunca aumenta o valor. O mínimo é a soma dos \(k\) menores autovalores, atingido pelos autovetores deles.
:::

### Quando há menos mensagens que palavras

Para e-mail de verdade, \(A\) é \(50{,}000 \times 50{,}000\). Se o PCA for ajustado em só 2.000 mensagens, dá para trabalhar com uma tabela \(2{,}000 \times 2{,}000\), a dos produtos escalares de todo par de mensagens, que se chama **matriz de Gram**. E repare do que é feito um componente principal. Se \(\lambda > 0\), então \(u = Au/\lambda = \sum_i x_i\,(x_i \cdot u)/\lambda\): **todo componente que guarda alguma coisa é uma mistura das próprias mensagens do arquivo.** Não esqueça disso, porque já já vai doer.

::: fold A tabela pequena: por que funciona, o algoritmo, o custo e uma rodada
Empilhe as mensagens como linhas de uma tabela \(X\). Então \(A = X^\top X\), e a matriz de Gram é \(B = XX^\top\), com a entrada \((i, j)\) igual a \(x_i \cdot x_j\). Suponha que \(Bv = \lambda v\). Multiplique os dois lados por \(X^\top\) e reagrupe:

\[ (X^\top X)(X^\top v) = \lambda\, (X^\top v). \]
Tip: Pegue uma resposta do problema pequeno, passe de volta pela tabela de mensagens, e sai uma resposta do grande, com o mesmo número de esticão.
Formal: É um autovetor de \(A\) quando \(X^\top v \ne 0\), o que vale para \(\lambda > 0\).

Então \(X^\top v = \sum_i v_i x_i\) é um autovetor de \(A\) com o mesmo autovalor. **Resolva o problema pequeno e depois traduza a resposta para o grande.** O caminho inverso também funciona: se \(Au = \lambda u\) com \(\lambda > 0\), então \(Xu\) é um autovetor de \(B\) com esse autovalor. Logo, \(A\) e \(B\) têm os mesmos autovalores positivos, e os \(n\) primeiros de \(B\) dão os \(n\) primeiros de \(A\). Autovetores \(v\) em ângulo reto dão componentes em ângulo reto, porque \((X^\top v) \cdot (X^\top v') = v^\top B v' = 0\).

Ajuste a escala: \(u = X^\top v / \|X^\top v\|\). Isso precisa de \(X^\top v \ne 0\), o que vale sempre que \(\lambda > 0\), já que \(\|X^\top v\|^2 = v^\top B v = \lambda \|v\|^2\).

```
components(X, n)      # X: uma mensagem por linha, m linhas, d colunas
  if d < m:  table ← XᵀX          # palavra por palavra
  else:      table ← XXᵀ          # mensagem por mensagem
  pairs ← os n maiores (λ, v) de table, cada v de comprimento 1
  if table é palavra por palavra:
      return todos os v
  for cada par com λ > 0:  u ← Xᵀv / √λ
  if menos de n pares tinham λ > 0:
      acrescente direções quaisquer de comprimento 1, em ângulo reto com as outras
  return os u
```

Comprimir uma mensagem é fazer \(y = (u_1 \cdot x, \dots, u_n \cdot x)\), e recuperar é fazer \(\tilde x = \sum_j y_j u_j\).

**Custo.** O caminho grande é \(O(md^2)\) para montar \(A\) mais \(O(d^3)\) para os autovetores, com espaço \(O(d^2)\). O caminho pequeno é \(O(m^2 d)\) mais \(O(m^3)\), com espaço \(O(m^2)\), e depois \(O(nmd)\) para formar os componentes. Nos nossos tamanhos, dá cerca de \(2 \times 10^{11}\) em vez de mais de \(10^{14}\). Guardar os componentes custa \(O(nd)\), e comprimir ou recuperar uma mensagem custa \(O(nd)\), ou \(O(ns)\) para comprimir uma mensagem com \(s\) contagens diferentes de zero. Se você só quer os \(n\) primeiros, a iteração de potências com deflação custa \(O(k^2)\) por multiplicação numa tabela \(k \times k\), vezes o número de voltas, vezes \(n\).

Duas mensagens minúsculas sobre seis palavras, conferindo \(Au = \lambda u\) sem nunca montar \(A\):

```python
X = [(1, 0, 2, 0, 0, 1),
     (0, 3, 0, 0, 1, 1)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
B = [[dot(xi, xj) for xj in X] for xi in X]
a, b, d = B[0][0], B[0][1], B[1][1]
lam = (a + d) / 2 + (((a - d) / 2) ** 2 + b * b) ** 0.5
v = (b, lam - a)
Xt_v = [v[0] * p + v[1] * q for p, q in zip(*X)]
u = [t / dot(Xt_v, Xt_v) ** 0.5 for t in Xt_v]
Au = [sum(x[k] * dot(x, u) for x in X) for k in range(6)]
gap = max(abs(p - lam * q) for p, q in zip(Au, u))
print(B, round(lam, 3), [round(t, 3) for t in u])
print(gap < 1e-9)
```

Ele imprime `[[6, 1], [1, 11]] 11.193 [0.057, 0.881, 0.113, 0.0, 0.294, 0.35]` e `True`.

Só precisamos de produtos escalares para achar os autovetores. Então o mesmo truque funciona quando as mensagens moram num espaço grande demais para escrever e um kernel entrega os produtos escalares ([lição 16](../../16-kernel-methods/3-page/3-page.html)). Isso é o **kernel PCA**, e um dos problemas do fim pede que você monte um.
:::

## Onde o PCA quebra

O PCA é o melhor aperto linear no e-mail em que foi ajustado. Agora conheça um e-mail que ele detesta.

::: guess
São dez palavras e dez mensagens. A mensagem 1 é só a palavra 1, uma vez. A mensagem 2 é só a palavra 2. E assim por diante. Você guarda \(n = 3\) números por mensagem. Quanto desse arquivo o PCA consegue salvar?

- Quase tudo, as mensagens são tão simples: Simples para você: uma palavra cada. O PCA não enxerga esse tipo de simplicidade, ele só procura uma direção plana que as mensagens tenham em comum.
+ Três mensagens em dez: Isso. Nenhuma direção é melhor que as outras.
- Cerca de metade: Com três direções entre dez iguais, o resultado é pior que isso.

---

A matriz de dispersão é a identidade: todo autovalor é 1, e todo eixo é tão bom quanto qualquer outro. O erro que sobra é a soma dos sete autovalores descartados, 7, ou 0,7 por mensagem. Em geral, é \((d - n)/d\) por mensagem. O PCA pode guardar as palavras 1 a 3, e aí sete mensagens em dez somem sem deixar rastro. Qualquer outra escolha de três direções salva o mesmo total, só que mais espalhado.
:::

::: fold A mesma coisa, em código
As dez mensagens são os vetores da **base canônica**, \(e_1, \dots, e_{10}\): tudo zero, menos um único 1.

```python
d, n = 10, 3
E = [[int(i == j) for j in range(d)] for i in range(d)]
U = E[:n]
err = 0
for x in E:
    y = [sum(u[k] * x[k] for k in range(d)) for u in U]
    back = [sum(p * u[k] for p, u in zip(y, U)) for k in range(d)]
    err += sum((a - b) ** 2 for a, b in zip(x, back))
print(err / d, (d - n) / d)
```

Ele imprime `0.7 0.7`. Sempre que \(n \le d/2\), perde-se em média pelo menos metade de cada mensagem.
:::

O segundo problema é pior. O e-mail da semana que vem usa palavras que a semana passada nunca viu. Todo componente principal é uma mistura das mensagens da semana passada, então tem um zero em cada palavra nova. O que uma mensagem disser com essas palavras se perde. E o arquivo muda todo dia.

Para o vizinho mais próximo você quer outra coisa: um jeito de espremer escolhido **uma vez**, antes de chegar qualquer e-mail, que preserve as distâncias do que vier. Parece pedir demais.

::: talk
**PCA:** Eu estudei o seu e-mail. Não há aperto linear que perca menos nele do que eu.

**Projeção aleatória:** Nele. E no de segunda-feira?

**PCA:** O e-mail de segunda deve ser parecido com o da semana passada.

**Projeção aleatória:** Deve ser? Eu nunca olhei e-mail nenhum, então todo lote escrito sem me ver tem a mesma chance.

**PCA:** E, quando o seu e-mail fica perto de um plano, dois números meus guardam quase tudo. Dois seus fariam um estrago.

**Projeção aleatória:** É verdade. Eu não acho o seu plano. Também não preciso de um.
:::

## Um aperto que nunca olha

Aqui vai a outra ideia, pequena o bastante para um lápis. Pegue a diferença entre duas mensagens, \((3, 2, 0) - (0, 1, 3) = (3, 1, -3)\). O quadrado do comprimento dela, que é o quadrado da distância entre as duas, é 19.

Agora guarde um número: jogue uma moeda para cada palavra, cara \(+1\), coroa \(-1\), e some as contagens com esses sinais. Eleve ao quadrado. Essa é a sua leitura do quadrado da distância.

::: pencil
Faça as quatro jogadas que começam com cara: \((+,+,+)\), \((+,+,-)\), \((+,-,+)\), \((+,-,-)\). (Uma jogada e a imagem no espelho dela dão o mesmo quadrado.) Quais são as quatro leituras, e qual é a média delas?

:::: answer Confira
As somas são 1, 7, \(-1\) e 5, então as leituras são 1, 49, 1 e 25. A média é \(76/4 = 19\). Exatamente o valor de verdade.
::::
:::

Olhe o que aconteceu. Nenhuma leitura está certa, mas a **média** delas acerta em cheio, e ninguém olhou a mensagem para escolher os sinais. Isso funciona com qualquer mensagem, porque os termos cruzados, como \(3 \times 1\), se cancelam entre as jogadas.

Com 50.000 palavras, não dá para tentar todas as jogadas. E nem precisa. Sorteie \(n\) delas, guarde as \(n\) somas e tire a média dos \(n\) quadrados. De que tamanho tem que ser \(n\) para a média chegar perto o bastante? Vá lá ver. O laboratório tira os pesos de uma curva do sino em vez de uma moeda, o que na média dá no mesmo e facilita provar as coisas.

[[lab-roll]]

## Por que um aperto às cegas funciona

Encha a \(W\) inteira de números aleatórios, antes de ver qualquer mensagem. Um número **normal padrão**, que se escreve \(N(0, 1)\), vem da curva do sino de média 0 e variância 1; \(N(0, \sigma^2)\) é o mesmo sino com variância \(\sigma^2\). Vamos precisar de um fato sobre curvas do sino, usado sem prova: se \(w_1, \dots, w_d\) são \(N(0,1)\) independentes e \(x\) é uma mensagem fixa, então \(w_1 x_1 + \dots + w_d x_d\) também é normal, com média 0 e variância \(\|x\|^2\).

Daqui em diante, a média já vem embutida em \(W\): toda entrada é \(N(0, 1/n)\) independente, que é uma normal padrão dividida por \(\sqrt n\). Um aperto desses, \(x \mapsto Wx\), é uma **projeção aleatória**. Cada uma das \(n\) linhas dá então uma leitura ruidosa cujo quadrado é, na média, um \(n\)-ésimo do quadrado do comprimento de verdade. Assim, \(\|Wx\|^2\), a soma dos \(n\) quadrados, é a média de \(n\) leituras independentes de tamanho inteiro, e médias sossegam, do mesmo jeito que o risco empírico sossega no risco verdadeiro na [lição 4](../../04-uniform-convergence/3-page/3-page.html).

O quadrado do comprimento depois, dividido pelo quadrado do comprimento antes, é o **esticamento**: 1 é perfeito. A **distorção** é o quanto o esticamento se afasta de 1, então 0 é perfeito. E, como \(W x_1 - W x_2 = W(x_1 - x_2)\), preservar distâncias é o mesmo que preservar os comprimentos das diferenças. Por isso a gente estuda um vetor \(x\) só.

**Lema (um vetor sobrevive a um aperto aleatório).** Tome uma mensagem \(x \ne 0\) qualquer em \(\mathbb R^d\), decidida antes de os dados rolarem, e seja \(W \in \mathbb R^{n,d}\) uma projeção aleatória. Para qualquer folga \(\varepsilon\) acima de 0 e no máximo \(1/2\), a chance de \(\|Wx\|^2/\|x\|^2\) cair a mais de \(\varepsilon\) de 1 é no máximo \(2e^{-\varepsilon^2 n/6}\).

::: formula
\[ \part{prob}{\mathbb P\Big[} \part{off}{\Big| \part{ratio}{\frac{\|Wx\|^2}{\|x\|^2}} - 1 \Big| > \part{eps}{\varepsilon}} \part{prob}{\Big]} \le \part{bound}{2\, e^{-\varepsilon^2 n/6}} \]

```python
import math
import random
rng = random.Random(3)
n = 200
<<eps|eps = 0.3>>
trials, bad = 20000, 0
for _ in range(trials):
    readings = [rng.gauss(0, 1) for _ in range(n)]
    <<ratio|ratio = sum(r * r for r in readings) / n>>
    <<off|bad += abs(ratio - 1) > eps>>
<<bound|bound = 2 * math.exp(-eps ** 2 * n / 6)>>
print(<<prob|bad / trials>>, <<bound|round(bound, 4)>>)
```

```text
0.00375 0.0996
```

- ratio: O esticamento. Para uma mensagem de comprimento 1, cada linha dá uma leitura normal padrão dividida por \(\sqrt n\), então o programa tira a média das leituras ao quadrado.
  Here: com \(n = 200\), cada um de 20.000 apertos aleatórios dá um esticamento.
- eps: \(\varepsilon\) é a folga que você permite.
  Here: 0,3, então a faixa vai de 0,7 a 1,3.
- off: O evento ruim: a razão sai da faixa.
- prob: \(\mathbb P[\cdot]\) é a chance desse evento, sobre o sorteio de \(W\). A mensagem \(x\) foi fixada primeiro.
  Here: aconteceu em 0,375% dos sorteios.
- bound: Um teto para essa chance. Encolhe exponencialmente em \(n\).
  Here: 0,0996.
- all: Para uma mensagem qualquer fixada de antemão, uma projeção aleatória tem distorção acima de \(\varepsilon\) com probabilidade no máximo \(2e^{-\varepsilon^2 n/6}\).
:::

Repare no espaço entre 0,00375 e 0,0996. A cota é uma promessa de gente cautelosa, e não uma estimativa.

A prova tem um roteiro curto. Com \(\|x\| = 1\), a soma de cada linha vezes \(\sqrt n\) é normal padrão, então \(n\|Wx\|^2\) é uma soma de \(n\) normais padrão ao quadrado. Essa soma tem nome, **qui-quadrado com \(n\) graus de liberdade**, \(\chi^2_n\), e a média dela é \(n\). Só falta mostrar que ela raramente se afasta de \(n\). O truque é o **método de Chernoff**: ponha a soma num expoente, aí a soma vira um produto e dá para tirar a média de um fator independente de cada vez; aplique a desigualdade de Markov (lição 4); e então escolha a inclinação da exponencial que dá a melhor cota.

[[diagram:distortion]]

::: cauliflower
Os dois blocos dobrados aqui embaixo têm a prova inteira. Na primeira leitura, pode pular. Nada mais adiante na lição precisa do que está dentro delas.
:::

::: fold A concentração do qui-quadrado, provada pelo método de Chernoff
Se \(X_1, \dots, X_k\) são normais padrão independentes, \(Z = X_1^2 + \dots + X_k^2\) tem a distribuição qui-quadrado com \(k\) graus de liberdade, o que se escreve \(Z \sim \chi^2_k\). Cada \(X_i^2\) tem média 1, então \(\mathbb E[Z] = k\), em que \(\mathbb E\) é o valor esperado.

**Lema (concentração do qui-quadrado).** Seja \(Z \sim \chi^2_k\). Então, para todo \(\varepsilon \in (0, 1)\) na primeira desigualdade e todo \(\varepsilon \in (0, 1/2]\) na segunda,

::: formula
\[ \part{low}{\mathbb P\big[Z \le (1 - \varepsilon)k\big]} \le \part{bound}{e^{-\varepsilon^2 k/6}}, \qquad \part{high}{\mathbb P\big[Z \ge (1 + \varepsilon)k\big]} \le \part{bound}{e^{-\varepsilon^2 k / 6}} \]

```python
import math
def above(k, t):
    term, total = math.exp(-t / 2), 0.0
    for j in range(k // 2):
        total += term
        term *= t / 2 / (j + 1)
    return total

k, eps = 200, 0.3
<<low|low = 1 - above(k, (1 - eps) * k)>>
<<high|high = above(k, (1 + eps) * k)>>
<<bound|bound = math.exp(-eps ** 2 * k / 6)>>
print(f"{<<low|low>>:.5f} {<<high|high>>:.5f} {<<bound|bound>>:.4f}")
```

```text
0.00043 0.00275 0.0498
```

- low: A chance de \(Z\) cair uma fração \(\varepsilon\) ou mais abaixo da média \(k\). A função `above` é a cauda superior exata para \(k\) par.
  Here: abaixo de 140, chance 0,00043.
- high: A chance de ele ir parar uma fração \(\varepsilon\) ou mais acima.
  Here: acima de 260, chance 0,00275.
- bound: Um teto para cada lado.
  Here: \(e^{-3} \approx 0.0498\).
- all: Uma soma de \(k\) normais padrão ao quadrado se afasta de \(k\) por uma fração \(\varepsilon\) com uma chance que encolhe como \(e^{-\varepsilon^2 k/6}\).
:::

*Prova.* A desigualdade de Markov diz que um \(Y \ge 0\) cumpre \(\mathbb P[Y \ge a] \le \mathbb E[Y]/a\) para todo \(a > 0\).

*Cauda de baixo.*

::: steps
**Ponha no expoente.** Para \(\lambda > 0\), o evento \(Z \le (1-\varepsilon)k\) é o evento \(e^{-\lambda Z} \ge e^{-\lambda(1-\varepsilon)k}\), então Markov dá \(\mathbb P[Z \le (1-\varepsilon)k] \le e^{\lambda(1-\varepsilon)k}\, \mathbb E[e^{-\lambda Z}]\).
Why: \(t \mapsto e^{-\lambda t}\) é decrescente e positiva.

**Separe a soma.** \(\mathbb E[e^{-\lambda Z}] = \big(\mathbb E[e^{-\lambda X_1^2}]\big)^k\).
Why: a exponencial de uma soma é um produto, fatores independentes têm como esperança o produto das esperanças, e os \(k\) são todos iguais.

**Limite um fator.** \(\mathbb E[e^{-\lambda X_1^2}] \le 1 - \lambda + \tfrac32\lambda^2 \le e^{-\lambda + \frac32\lambda^2}\).
Why: \(e^{-a} \le 1 - a + a^2/2\) para \(a \ge 0\) (a diferença é 0 em 0, e a inclinação dela, \(-1 + a + e^{-a}\), nunca é negativa), com \(\mathbb E X_1^2 = 1\), \(\mathbb E X_1^4 = 3\); e \(1 + t \le e^t\).

**Escolha o melhor λ.** Juntando, \(\mathbb P[Z \le (1-\varepsilon)k] \le e^{-\varepsilon k\lambda + \frac32 k \lambda^2}\). Em \(\lambda = \varepsilon/3\), o expoente é \(-\varepsilon^2 k/3 + \varepsilon^2 k/6 = -\varepsilon^2 k/6\).
Why: vale para todo \(\lambda > 0\), então fique com o que dá a menor cota.
:::

*Cauda de cima.*

::: steps
**Uma média exata.** Para \(\lambda < 1/2\), \(\mathbb E[e^{\lambda X_1^2}] = \int e^{\lambda t^2} \frac{e^{-t^2/2}}{\sqrt{2\pi}}\,dt = \int \frac{e^{-(1-2\lambda)t^2/2}}{\sqrt{2\pi}}\,dt = (1 - 2\lambda)^{-1/2}\).
Why: \(e^{-t^2/2}/\sqrt{2\pi}\) é a curva do sino; trocando \(s = t\sqrt{1 - 2\lambda}\), a última integral vira de novo a curva do sino, cuja integral é 1, vezes \((1-2\lambda)^{-1/2}\).

**A mesma jogada de antes.** Para \(0 < \lambda < 1/2\), \(\mathbb P[Z \ge (1+\varepsilon)k] \le e^{-\lambda(1+\varepsilon)k}\,(1 - 2\lambda)^{-k/2}\).
Why: Markov em \(e^{\lambda Z}\), depois independência.

**Escolha λ.** Com \(\lambda = \frac{\varepsilon}{2(1+\varepsilon)} < 1/2\), sai \(1 - 2\lambda = \frac{1}{1+\varepsilon}\) e \(\lambda(1+\varepsilon) = \varepsilon/2\), então a cota é \(\exp\big(-\frac k2 (\varepsilon - \ln(1+\varepsilon))\big)\).
Why: esse \(\lambda\) deixa a cota no menor valor.

**Arrume.** \(\ln(1+\varepsilon) \le \varepsilon - \varepsilon^2/2 + \varepsilon^3/3\), então \(\varepsilon - \ln(1+\varepsilon) \ge \varepsilon^2/2 - \varepsilon^3/3 \ge \varepsilon^2/3\), e o expoente é no máximo \(-\varepsilon^2 k/6\).
Why: a diferença \(\varepsilon - \varepsilon^2/2 + \varepsilon^3/3 - \ln(1+\varepsilon)\) é 0 em 0, com inclinação \(\varepsilon^3/(1+\varepsilon) \ge 0\); e \(\varepsilon \le 1/2\) dá \(\varepsilon^3/3 \le \varepsilon^2/6\).
:::

\(\blacksquare\)

As duas médias são fáceis de conferir por simulação:

```python
import math
import random
rng = random.Random(4)
lam = 0.2
xs = [rng.gauss(0, 1) for _ in range(400000)]
exp_moment = sum(math.exp(lam * x * x) for x in xs) / len(xs)
fourth = sum(x ** 4 for x in xs) / len(xs)
print(round(exp_moment, 3), round((1 - 2 * lam) ** -0.5, 3))
print(round(fourth, 2))
```

Ele imprime `1.289 1.291` e `2.97`, contra os valores exatos 1,291 e 3.

O limite \(\varepsilon \le 1/2\) não é frescura. Em \(\varepsilon = 1\), a desigualdade do último passo falha, e a cota limpinha também:

```python
import math
eps, k = 1.0, 400
t = (1 + eps) * k / 2
tail, term = 0.0, math.exp(-t)
for j in range(k // 2):
    tail += term
    term *= t / (j + 1)
print(f"{tail:.1e} {math.exp(-eps ** 2 * k / 6):.1e}")
grid = [j / 1000 for j in range(1, 501)]
ok = all(e - math.log1p(e) >= e * e / 3 for e in grid)
print(ok, round(1 - math.log(2), 4), round(1 / 3, 4))
```

Ele imprime `6.2e-29 1.1e-29` e `True 0.3069 0.3333`: a chance de verdade é mais de cinco vezes a suposta cota. Até um meio, o passo vale.
:::

::: fold O lema de um vetor, provado, com mais duas conferidas
*Prova.*

::: steps
**Deixe o comprimento em 1.** Divida \(x\) por \(\|x\|\).
Why: a razão não muda.

**Uma linha, uma normal padrão.** Com \(w_i\) sendo a linha \(i\) de \(\sqrt n\, W\), cujas entradas são normais padrão, \(w_i \cdot x\) é \(N(0, \|x\|^2) = N(0, 1)\), e as \(n\) linhas são independentes.
Why: o fato da curva do sino, lá de cima, e as entradas de \(W\) são independentes.

**Então o quadrado do comprimento é qui-quadrado.** \(n\|Wx\|^2 = \sum_{i=1}^n (w_i \cdot x)^2 \sim \chi^2_n\), e o esticamento do lema é isso dividido por \(n\).
Why: é a definição de \(\chi^2_n\).

**Duas caudas, uma cota da união.** Sair da faixa quer dizer \(n\|Wx\|^2 < (1-\varepsilon)n\) ou \(> (1+\varepsilon)n\), então a chance é no máximo \(e^{-\varepsilon^2 n/6} + e^{-\varepsilon^2 n/6}\).
Why: a cota da união da [lição 2](../../02-a-gentle-start/3-page/3-page.html) e o lema do qui-quadrado para cada cauda.
:::

\(\blacksquare\)

O fato da curva do sino, numa mensagem com sete contagens:

```python
import random
rng = random.Random(2)
x = [3, 0, 1, 2, 0, 4, 1]
draws = [sum(rng.gauss(0, 1) * t for t in x)
         for _ in range(100000)]
mean = sum(draws) / len(draws)
var = sum((t - mean) ** 2 for t in draws) / len(draws)
print(sum(t * t for t in x), round(mean, 2), round(var, 1))
```

Ele imprime `31 0.01 30.8`. E uma mensagem de cinco palavras entre 50.000, espremida em 400 números. Só cinco colunas de \(W\) chegam a tocar nela, então o código cria só essas, cada uma a partir da própria semente. Ele sorteia normais padrão e divide por \(n\) no fim:

```python
import random
n = 400
x = {7: 3, 1205: 1, 4410: 2, 30001: 1, 49999: 4}

def column(j):
    rng = random.Random(j)
    return [rng.gauss(0, 1) for _ in range(n)]

Wx = [0.0] * n
for j, count in x.items():
    Wx = [a + count * b for a, b in zip(Wx, column(j))]
norm2 = sum(c * c for c in x.values())
print(norm2, round(sum(a * a for a in Wx) / n / norm2, 3))
```

Ele imprime `31 1.127`. O quadrado do comprimento saiu 12,7% maior que o certo, dentro da faixa para \(\varepsilon = 0.3\), em que a cota do lema é \(2e^{-6} \approx 0.005\).
:::

## Todas as distâncias de uma vez

O filtro não precisa de uma distância preservada. Precisa de todas. Um arquivo de 30 mensagens tem \(30 \cdot 29/2 = 435\) pares, então há 435 vetores de diferença para preservar. Chame esse conjunto de \(Q\).

Fácil. Cada um falha com chance no máximo \(2e^{-\varepsilon^2 n/6}\), então, pela cota da união, **algum** deles falha com chance no máximo \(2|Q|\,e^{-\varepsilon^2 n/6}\), em que \(|Q|\) conta os vetores. Agora vire a conta. Iguale isso à chance de falha \(\delta\) que você topa aceitar e isole \(n\):

::: formula
\[ \part{n}{n} \ge \part{six}{\frac{6 \part{log}{\ln\big(2 \part{q}{|Q|} / \part{delta}{\delta}\big)}}{\part{eps}{\varepsilon^2}}} \]

```python
import math
m = 30
<<q|Q = m * (m - 1) // 2>>
<<eps|eps = 0.3>>
<<delta|delta = 0.05>>
<<log|log = math.log(2 * Q / delta)>>
<<n|n = math.ceil(>><<six|6 * log / eps ** 2>><<n|)>>
print(Q, round(log, 2), n)
```

```text
435 9.76 651
```

- q: Quantos vetores você quer preservar. Para todas as distâncias entre \(m\) mensagens, é o número de pares.
  Here: 435.
- delta: A chance que você aceita de a promessa falhar, sobre o sorteio de \(W\).
  Here: 5%.
- log: O logaritmo natural. Mil vezes mais pares só acrescentam cerca de 7 a ele.
  Here: 9,76.
- eps: A folga. Ela entra ao quadrado, então cortá-la pela metade exige quatro vezes mais linhas.
  Here: 0,3.
- six: A quantidade de linhas que a cota da união pede.
  Here: 650,9.
- n: Arredonde para cima, para um número inteiro de linhas.
  Here: 651.
- all: Para \(\varepsilon\) até um meio, e mensagens escolhidas sem ver \(W\): com essa quantidade de números aleatórios para cada uma, todo quadrado de distância do seu conjunto fica a menos de \(\varepsilon\), a não ser com probabilidade no máximo \(\delta\).
:::

Então são 651 números em vez de 50.000, para todas as 435 distâncias de uma vez.

::: guess
O vocabulário cresce de 50.000 palavras para cinco milhões. Quantos números por mensagem a mesma promessa pede agora?

- Cem vezes mais: Isso é quanto as mensagens ficaram mais compridas. Olhe a fórmula de novo: cadê o \(d\)?
- Cerca do dobro: Um logaritmo de \(d\) faria uma coisa assim, mas não aparece nem um logaritmo de \(d\).
+ Exatamente o mesmo: Isso. O \(d\) não está na fórmula.

---

A dimensão de que você precisa depende de quantas distâncias vai preservar, com que precisão e com que segurança. O tamanho do vocabulário nunca entra. Continuam sendo 651. Até dobrar o arquivo só acrescenta cerca de \(6 \ln 4/\varepsilon^2\) linhas, uns 92 aqui (quatro porque o dobro de mensagens dá mais ou menos o quádruplo de pares).
:::

[[diagram:jl]]

Esse é o **lema de Johnson-Lindenstrauss**.

**Lema (Johnson-Lindenstrauss).** Seja \(Q\) um conjunto finito de vetores não nulos em \(\mathbb R^d\), fixado antes de \(W\) ser sorteada, seja \(\delta \in (0, 1)\) e seja \(n\) um inteiro tal que \(\varepsilon = \sqrt{6 \ln(2|Q|/\delta)/n} \le \frac12\). Então, com probabilidade de pelo menos \(1 - \delta\) sobre uma projeção aleatória \(W \in \mathbb R^{n,d}\),

::: formula
\[ \part{sup}{\sup_{\part{set}{x \in Q}}} \part{off}{\left| \part{ratio}{\frac{\part{after}{\|Wx\|^2}}{\part{before}{\|x\|^2}}} - 1 \right|} \le \part{eps}{\varepsilon} . \]

```python
import math
import random
d, m, n = 50000, 30, 651
rng = random.Random(8)
msgs = [{rng.randrange(d): rng.randint(1, 5) for _ in range(20)}
        for _ in range(m)]
cols = {}
def col(j):
    if j not in cols:
        r = random.Random(j)
        cols[j] = [r.gauss(0, 1 / math.sqrt(n)) for _ in range(n)]
    return cols[j]
proj = [[sum(c * col(j)[i] for j, c in x.items())
         for i in range(n)] for x in msgs]
<<set|Q = [(i, j) for i in range(m) for j in range(i)]>>
def before(i, j):
    a, b = msgs[i], msgs[j]
    return <<before|sum((a.get(k, 0) - b.get(k, 0)) ** 2 for k in a | b)>>
def after(i, j):
    return <<after|math.dist(proj[i], proj[j]) ** 2>>
def ratio(p):
    return <<ratio|after(*p) / before(*p)>>
def off(p):
    return <<off|abs(ratio(p) - 1)>>
p = <<sup|max(Q, key=off)>>
print(len(Q), before(*p), round(after(*p), 1), round(ratio(p), 3))
print(round(off(p), 3), off(p) <= <<eps|0.3>>)
```

```text
435 492 596.3 1.212
0.212 True
```

- before: O quadrado do comprimento de verdade de um vetor \(x\), aqui a diferença entre duas mensagens.
  Here: 492, no par que acaba sendo o pior.
- after: O quadrado do comprimento do mesmo vetor depois de espremido em \(n\) números.
  Here: 596,3, com \(n = 651\).
- ratio: Depois dividido por antes, o esticamento: 1 é perfeito.
  Here: 1,212.
- off: O quanto o esticamento se afasta de 1, tanto faz se ficou comprido demais ou curto demais.
  Here: 0,212.
- set: Os vetores que você quer preservar, listados antes de \(W\) ser sorteada.
  Here: as 435 diferenças entre 30 mensagens.
- sup: O \(\sup\) numa lista finita é só o maior valor, então ele pega o vetor mais azarado.
  Here: nenhum outro par erra por mais de 0,212.
- eps: A folga que o lema promete para este \(n\), esta quantidade de vetores e este \(\delta\).
  Here: 0,3, com \(\delta = 0.05\).
- all: Depois do aperto aleatório, até o vetor mais azarado da sua lista tem o quadrado do comprimento errado em no máximo a fração \(\varepsilon\). Um sorteio ruim de \(W\) pode quebrar isso, com chance de no máximo \(\delta\), desde que \(Q\) tenha sido fixado antes e \(\varepsilon \le 1/2\).
  Here: \(0.212 \le 0.3\).
:::

Aqui, \(\sup\) num conjunto finito quer dizer só o maior valor. **A pior de todas as suas distâncias ainda fica a menos de \(\varepsilon\).**

*Prova.* Pelo lema de um vetor, cada \(x \in Q\) sai da faixa com probabilidade no máximo \(2e^{-\varepsilon^2 n/6}\) (é aqui que se precisa de \(\varepsilon \le 1/2\)). Pela cota da união, algum \(x\) sai com probabilidade no máximo \(2|Q|e^{-\varepsilon^2 n/6}\). Com o \(\varepsilon\) definido acima, \(\varepsilon^2 n/6 = \ln(2|Q|/\delta)\), então isso é exatamente \(\delta\). \(\blacksquare\)

::: fold Experimente: 30 mensagens, 651 números cada
Trinta mensagens de cerca de 20 palavras entre 50.000, espremidas em 651 números. O programa mostra a pior das 435 distorções de um quadrado de distância.

```python
import math
import random
d, m, n = 50000, 30, 651
rng = random.Random(8)
msgs = [{rng.randrange(d): rng.randint(1, 5) for _ in range(20)}
        for _ in range(m)]
cols = {}
def col(j):
    if j not in cols:
        r = random.Random(j)
        cols[j] = [r.gauss(0, 1 / math.sqrt(n)) for _ in range(n)]
    return cols[j]
proj = [[sum(c * col(j)[i] for j, c in x.items())
         for i in range(n)] for x in msgs]
def sq(a, b):
    return sum((a.get(k, 0) - b.get(k, 0)) ** 2 for k in a | b)
worst = max(abs(math.dist(proj[i], proj[j]) ** 2
                / sq(msgs[i], msgs[j]) - 1)
            for i in range(m) for j in range(i))
print(round(worst, 3))
```

Ele imprime `0.212`, dentro dos 0,3 prometidos.

A garantia é sobre quadrados de comprimento. Para os próprios comprimentos, tire a raiz quadrada: \(\sqrt{1-\varepsilon} \le \|Wx\|/\|x\| \le \sqrt{1+\varepsilon}\), uma faixa um pouco mais apertada.
:::

::: romanesco
Sorteie \(W\) antes do e-mail e não deixe o remetente ver. O lema fala de mensagens que não dependem de \(W\). Quem conhece \(W\) consegue escrever duas mensagens diferentes cuja diferença \(W\) praticamente apaga. Com listas de valores reais, a distância espremida é exatamente zero.
:::

## Conserte o bug

De volta à sala de correio lenta. A chefe quer uma promessa por escrito: todo quadrado de distância entre pares das 200 mensagens desta semana fica a menos de 30% do valor verdadeiro, com probabilidade de pelo menos 95%, usando no máximo 1.000 números por mensagem. O armazenamento cobra por número, então ela quer a menor quantidade com que o nosso lema ainda garante essa promessa. Na segunda semana, ela tem uma surpresa para você.

A regra da casa: o jeito de espremer é escolhido na segunda de manhã, antes de chegar o e-mail da semana. Os seus dois candidatos são o PCA, ajustado nas 200 mensagens da semana passada, e uma projeção aleatória com o \(n\) que você escolher.

[[lab-act2]]

Medir não é certificar. Na primeira semana, com \(n = 500\), a cota de falha do lema é \(2 \cdot 19{,}900\, e^{-0.09 \cdot 500/6} \approx 22\), e uma cota de probabilidade acima de 1 não diz nada. O sorteio que você viu por acaso saiu bom. O sorteio da próxima segunda não vem com promessa nenhuma deste lema.

A menor quantidade de números que este lema consegue prometer ali é 906. Esse é o preço de uma prova fácil, e não a verdade: as caudas exatas do qui-quadrado, com a mesma cota da união, certificam a semana 1 com cerca de 550.

E a semana 2 mostrou onde pechinchar. A chance de falha \(\delta\) fica dentro de um logaritmo, então abrir mão dela compra pouco. A folga \(\varepsilon\) entra ao quadrado, e o número de pares que você promete é você quem escolhe. Para todos os pares do arquivo inteiro, de 200.000 mensagens, o lema pede 1.828 números: acima do orçamento dela, e ainda assim 27 vezes mais curto que 50.000.

Nenhum teorema aqui certifica o PCA, de jeito nenhum. Os componentes dele são misturas das mensagens da semana passada, que usaram cerca de 10.700 das 50.000 palavras, e, na média, quase quatro quintos do quadrado do comprimento de cada mensagem nova caem nas outras palavras.

::: fold Confira o número das caudas exatas
A chance exata de uma variável \(\chi^2_n\) sair da faixa, para \(n\) par, vezes 19.900 pares:

```python
import math

def above(k, t):
    logs = (-t / 2 + j * math.log(t / 2) - math.lgamma(j + 1)
            for j in range(k // 2))
    return sum(math.exp(v) for v in logs)

def outside(n, eps):
    return above(n, (1 + eps) * n) + 1 - above(n, (1 - eps) * n)

n = 300
while 19900 * outside(n, 0.3) > 0.05:
    n += 2
print(n)
```

Ele imprime `550`.
:::

## O pessoal de conformidade escreve

::: recap
1. Com \(n < d\), algum \(v\) não nulo tem \(Wv = 0\), então **nenhum aperto recupera toda mensagem**.
2. O **PCA** perde o mínimo de erro quadrático no e-mail que ele viu: recupere com a sombra (\(W = U^\top\)), perder o mínimo é guardar o máximo, e o máximo se guarda ao longo dos \(n\) primeiros autovetores da matriz de dispersão. A perda é a soma dos autovalores descartados.
3. Uma **projeção aleatória** não olha nada. Cada linha dá uma leitura ruidosa de um quadrado de comprimento, certa na média, \(n\) linhas tiram o ruído na média, e uma cota da união cobre todos os pares: \(n = 6\ln(2|Q|/\delta)/\varepsilon^2\) números, para \(\varepsilon\) até um meio, sem \(d\) nenhum na conta.
4. O PCA não promete nada em e-mail que não viu. Uma projeção aleatória promete distâncias, com alta probabilidade, para qualquer lote escolhido sem ver \(W\). Uma medição com sorte não é essa promessa.
:::

O filtro voltou a ser rápido, e durante uma semana ninguém reclama. Aí o pessoal de conformidade (*compliance*) escreve. Um cliente está contestando uma mensagem posta em quarentena, e eles precisam mostrar exatamente quais palavras da lista de vigilância ela continha, e quantas vezes.

Você abre o arquivo. Lá estão os números que você certificou, algumas centenas por mensagem, cada um uma mistura de todas as contagens. Você tenta rodar a conta ao contrário e sabe por que não dá: todo aperto com \(n < d\) tem um núcleo, e este foi feito para preservar distâncias, e não palavras.

Só que olhe a mensagem contestada. Ela tem cerca de 60 contagens diferentes de zero em 50.000. O núcleo importa mesmo para uma mensagem que é quase toda zero? Será que um decodificador mais esperto, usando só esse fato, conseguiria ler as palavras de volta exatamente, a partir de muito menos que 50.000 números? Essa é a próxima lição: compressed sensing.

## Ainda com fôlego?

Tudo aqui é opcional, e nada disso faz falta na próxima lição.

::: questions
**O PCA não é simplesmente o melhor jeito de reduzir dimensão?** É o melhor aperto linear com recuperação linear, medido em erro quadrático, no arquivo em que foi ajustado. Um decodificador que não seja linear se sai muito melhor em mensagens esparsas (próxima lição), e em e-mail não visto o PCA não promete nada.

**Uma matriz aleatória perde informação ao acaso. Com certeza ela é pior que uma ajustada, não é?** Para preservar distâncias de um e-mail que ela nunca viu, é ela que tem a garantia. O ponto fraco é outro: as mensagens não podem ser escolhidas depois de alguém ver \(W\).

**As minhas mensagens têm 60 contagens diferentes de zero. Por que não guardar só essas?** Para distâncias simples entre mensagens esparsas, isso pode sair mais barato que algumas centenas de números. O aperto compensa quando os vetores são densos, como os centros dos grupos da lição 22, ou quando uma ferramenta quer listas curtas de um tamanho fixo.
:::

### Teste o que ficou

::: pencil
**1.** Todas as seis mensagens de um arquivo novo têm contagem de “meeting” exatamente 1, e elas não estão todas numa reta. O PCA com \(n = 2\), sem centralizar, é exato (erro total 0)? E depois de centralizar? O que você precisa guardar além dos dois números por mensagem?

:::: answer Confira
Sem centralizar, não. As mensagens ficam num plano que não passa pela origem, e três pontos dele que não estão numa reta são linearmente independentes. Então \(A\) tem três autovalores positivos, e o erro que sobra, \(D_{3,3}\), é positivo. Depois de centralizar, todo \(x_i - \mu\) fica num plano de duas dimensões que passa pela origem, então \(D_{3,3} = 0\) e o erro é 0. Guarde a média \(\mu\), três números, uma vez.
::::
:::

::: pencil
**2.** Onde a prova de Johnson-Lindenstrauss usa que \(Q\) é fixado antes de \(W\) ser sorteada? Mostre que a conclusão pode falhar por completo se quem envia o e-mail escolher duas mensagens depois de ver \(W\), seja qual for \(n < d\).

:::: answer Confira
O lema de um vetor dá uma probabilidade sobre \(W\) para um \(x\) fixado de antemão, e a cota da união soma \(|Q|\) afirmações dessas. As duas coisas precisam que \(x\) não dependa de \(W\). Um remetente que enxerga \(W\) pega um \(v \ne 0\) com \(Wv = 0\), um \(x_1\) qualquer e \(x_2 = x_1 + v\). Aí \(\|Wx_1 - Wx_2\| = 0\), enquanto \(\|x_1 - x_2\| = \|v\| > 0\): a razão é 0. (Este argumento usa vetores de valores reais. Contagens de palavras de verdade limitam os \(v\) que o remetente pode usar, mas a ordem “primeiro as mensagens, depois \(W\)” é o que a prova exige.)
::::
:::

::: pencil
**3.** O arquivo cresce para 1.000 mensagens, e você quer todos os quadrados de distância entre pares a menos de 25%, com probabilidade de pelo menos 99%. Quantos números o lema pede? E se o vocabulário crescer para cinco milhões? Uma colega coloca no ar \(n = 1{,}000\) porque o único sorteio dela mediu menos de 0,25. O que diz a cota de falha?

:::: answer Confira
\(|Q| = 499{,}500\) e \(n = \lceil 6\ln(2 \cdot 499{,}500/0.01)/0.25^2 \rceil = 1{,}769\). O vocabulário não muda nada. Com \(n = 1{,}000\), a cota é \(2 \cdot 499{,}500\, e^{-0.0625 \cdot 1000/6} \approx 29.9\): acima de 1, então o lema não promete nada. O sorteio dela foi medido, e não certificado.
::::
:::

### Mão na massa

::: fold Monte o PCA do zero
Só com a biblioteca padrão.

```python
import random

X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]

def draw(m, d, words, seed):
    rng = random.Random(seed)
    msgs = []
    for _ in range(m):
        x = [0] * d
        for _ in range(words):
            x[rng.randrange(d)] += 1
        msgs.append(x)
    return msgs

def top_eigen(M, n, iters=2000): ...
def pca(X, n, use_gram=None): ...
def compress(U, x): ...
def recover(U, y): ...
def objective(U, X): ...

if __name__ == "__main__":
    assert round(objective(pca(X, 1), X), 2) == 28.13
    assert round(objective(pca(X, 2), X), 2) == 1.19
    U = pca(X, 2, use_gram=True)
    assert round(objective(U, X), 2) == 1.19
    wide = draw(8, 3000, 40, 7)
    U = pca(wide, 3)
    assert round(objective(U, wide), 2) == 196.43
    for i in range(3):
        for j in range(3):
            assert abs(sum(a * b for a, b in zip(U[i], U[j]))
                       - (i == j)) < 1e-9
    print("all asserts pass")
```

1. `top_eigen(M, n)`: iteração de potências com deflação numa tabela simétrica, devolvendo os \(n\) pares \((\lambda, u)\), do maior para o menor. Comece o \(t\)-ésimo vetor em \(u_i = 1/(i + 1 + t)\), para ele não ser perpendicular à resposta.
2. `pca(X, n, use_gram)`: monte \(A = X^\top X\) quando `use_gram` for falso, \(B = XX^\top\) e o passo \(X^\top v\) quando for verdadeiro, e escolha como o pseudocódigo escolhe quando for `None`. Devolva os \(n\) componentes.
3. `compress`, `recover` e `objective`, o erro quadrático total.
4. O arquivo `wide` tem 8 mensagens sobre 3.000 palavras, então `pca` tem que ir pelo caminho da Gram. Antes de rodar, preveja o erro com \(n = 3\): o quadrado do comprimento total é 326, e os três maiores autovalores de \(B\) são 44,6; 43,18 e 41,79.
:::

::: fold Monte uma projeção aleatória do zero
```
RandomProjection(n, d, seed):
  W ← tabela n × d, entradas sorteadas de forma independente de N(0, 1/n)
  saída: x ↦ W x

JLDimension(|Q|, ε, δ):
  exige: 0 < ε ≤ 1/2
  saída: ⌈ 6 ln(2|Q|/δ) / ε² ⌉
```

**Custo.** Sortear \(W\) leva tempo e espaço \(O(nd)\), ou nenhum espaço guardado se cada coluna for gerada de novo a partir da semente. Espremer uma mensagem custa \(O(nd)\), ou \(O(ns)\) com \(s\) contagens diferentes de zero. Comparar duas mensagens espremidas custa \(O(n)\) em vez de \(O(d)\). Para 200 mensagens de cerca de 60 palavras com \(n = 906\), espremer todas dá cerca de \(200 \cdot 60 \cdot 906 \approx 10.9\) milhões de multiplicações, feitas uma vez, sem ajuste nenhum.

```python
import math
import random

def draw(m, d, words, seed):
    rng = random.Random(seed)
    return [{rng.randrange(d): rng.randint(1, 5)
             for _ in range(words)} for _ in range(m)]

def column(j, n):
    rng = random.Random(j)
    return [rng.gauss(0, 1 / math.sqrt(n)) for _ in range(n)]

def jl_dimension(size_Q, eps, delta): ...
def project(msgs, n): ...
def sq_dist(a, b): ...
def max_distortion(msgs, proj): ...

if __name__ == "__main__":
    assert jl_dimension(19900, 0.3, 0.05) == 906
    assert jl_dimension(435, 0.3, 0.05) == 651
    msgs = draw(30, 50000, 20, 8)
    proj = project(msgs, 651)
    assert round(max_distortion(msgs, proj), 3) == 0.212
    proj = project(msgs, 100)
    assert round(max_distortion(msgs, proj), 3) == 0.52
    print("all asserts pass")
```

1. `jl_dimension`, a partir do lema.
2. `project(msgs, n)`: monte cada mensagem espremida com as colunas `column(j, n)` das palavras que ela usa, gerando cada coluna uma vez.
3. `sq_dist` para dois dicionários, e `max_distortion`, o maior \(\big|\|Wx_i - Wx_j\|^2/\|x_i - x_j\|^2 - 1\big|\) entre os pares.
4. Sorteie a matriz vinte vezes (no sorteio \(t\), use na coluna \(j\) a semente \(j + 100000\,t\)) e rode `max_distortion` com \(n = 651\) em cada uma. Quantas ficam abaixo de 0,3? Quantas o lema promete?
:::

### Problemas

Três para ir mastigando. Abra uma dica antes de abrir uma solução.

**Problema 1 (o PCA corre atrás da variância).** Digamos que o arquivo \(x_1, \dots, x_m \in \mathbb R^d\) já está centralizado, e você sorteia uma das mensagens dele, \(x\), cada uma com probabilidade \(1/m\), de modo que \(\mathbb E[x] = 0\). Você guarda um número, \(\langle w, x\rangle\) (o produto escalar), com \(w\) de comprimento 1. (a) Mostre que o número varia mais, ou seja, que \(\operatorname{Var}[\langle w, x\rangle] = \frac1m \sum_i \langle w, x_i\rangle^2\) é máxima, quando \(w\) é o primeiro componente principal. (b) Chame esse de \(w_1\). Agora você quer um segundo número que diga uma coisa nova: entre os vetores unitários \(w\) com \(\mathbb E[\langle w_1, x\rangle\langle w, x\rangle] = 0\), mostre que o segundo componente principal é o que varia mais.

::: fold Dicas para o problema 1
Primeira: escreva a variância com a matriz de dispersão \(A\).

Segunda: escreva \(w\) nos eixos dos autovetores, \(w = \sum_j c_j v_j\). Quanto somam os pesos \(c_j^2\)?

Terceira, para o (b): \(\mathbb E[\langle w_1, x\rangle\langle w, x\rangle] = \frac1m w_1^\top A w\), e \(w_1\) é um autovetor.
:::

::: fold Solução do problema 1
(a) A variância é \(\frac1m w^\top Aw = \frac1m\sum_j D_{j,j}c_j^2\), com \(\sum_j c_j^2 = 1\). Uma média ponderada dos \(D_{j,j}\) é no máximo \(D_{1,1}\), atingido em \(w = v_1\). (b) A restrição é \(\frac1m w_1^\top Aw = \frac{D_{1,1}}{m}\langle w_1, w\rangle = 0\). Se \(D_{1,1} > 0\), então \(c_1 = 0\), e o melhor de \(\sum_{j \ge 2} D_{j,j}c_j^2\) é \(D_{2,2}\), em \(w = v_2\). Se \(D_{1,1} = 0\), toda variância é 0.
:::

**Problema 2 (os produtos escalares também sobrevivem).** Algumas ferramentas de busca comparam mensagens por produtos escalares em vez de distâncias. Tome um conjunto finito \(Q \subset \mathbb R^d\), sem nenhum vetor de comprimento maior que 1, fixado antes do sorteio. Escolha \(\delta \in (0, 1)\) e um \(n\) para o qual \(\varepsilon = \sqrt{6\ln(2|Q|^2/\delta)/n} \le 1/2\). Mostre que, com probabilidade de pelo menos \(1 - \delta\), uma projeção aleatória \(W \in \mathbb R^{n,d}\) não muda nenhum produto escalar \(\langle u, v\rangle\), com \(u, v \in Q\), em mais que \(\varepsilon\).

::: fold Dicas para o problema 2
Primeira: \(\langle a, b\rangle = \frac14\big(\|a + b\|^2 - \|a - b\|^2\big)\).

Segunda: que conjunto de vetores precisa manter os comprimentos? Conte quantos são.
:::

::: fold Solução do problema 2
Aplique Johnson-Lindenstrauss aos vetores não nulos \(u + v\) e \(u - v\), com \(u, v \in Q\): são no máximo \(|Q|^2\). Com probabilidade de pelo menos \(1 - \delta\), cada um mantém o quadrado do comprimento a menos de um fator \(1 \pm \varepsilon\) (os vetores nulos, trivialmente). Subtraindo, \(|\langle Wu, Wv\rangle - \langle u, v\rangle| \le \frac\varepsilon4\big(\|u + v\|^2 + \|u - v\|^2\big) = \frac\varepsilon4 (2\|u\|^2 + 2\|v\|^2) \le \varepsilon\).
:::

**Problema 3 (PCA em features que você nunca escreve).** Um kernel \(K(x, x') = \langle \psi(x), \psi(x')\rangle\) leva tempo constante para calcular, enquanto \(\psi\) pode ter infinitas coordenadas. Você tem pontos \(x_1, \dots, x_m\) de um domínio qualquer e quer os \(n\) números que o PCA em \(\psi(x_1), \dots, \psi(x_m)\) guardaria para cada um (isso é o kernel PCA). Calcule esses números em tempo polinomial em \(m\) e \(n\), chamando só \(K\), e confira que toda tabela que você monta é finita.

::: fold Dicas para o problema 3
Primeira: qual dos dois caminhos para o PCA nunca precisa das coordenadas?

Segunda: não escreva os componentes. Escreva o número guardado do ponto \(k\) como uma soma de valores do kernel.
:::

::: fold Solução do problema 3
Monte \(B_{i,j} = K(x_i, x_j)\), \(m \times m\), com \(O(m^2)\) avaliações, e ache os \(n\) primeiros autopares \((\lambda_j, v_j)\), com \(v_j\) unitário, em \(O(m^3)\). Quando \(\lambda_j > 0\), o componente \(u_j = \sum_i v_{j,i}\psi(x_i)/\sqrt{\lambda_j}\) tem comprimento 1, porque \(\|\sum_i v_{j,i}\psi(x_i)\|^2 = v_j^\top Bv_j = \lambda_j\). Não escreva esse componente nunca. O \(j\)-ésimo número do ponto \(k\) é \(\langle u_j, \psi(x_k)\rangle = (Bv_j)_k/\sqrt{\lambda_j} = \sqrt{\lambda_j}\,v_{j,k}\). Se menos de \(n\) autovalores são positivos, os outros números guardados são 0. No total, \(O(m^2 + m^3 + nm)\).
:::
