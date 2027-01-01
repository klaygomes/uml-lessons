# Clustering

## O time que rotula pediu demissão

Na segunda-feira o time que rotula pediu demissão, todo mundo de uma vez, por um emprego que paga melhor e onde ninguém recebe e-mail de sorteio. Só que o e-mail não pediu demissão junto, continuam chegando milhares de mensagens por dia, e nenhuma delas vem dizendo se é spam ou ok, nem em que pasta vai. A empresa quer o que sempre quis, newsletters com newsletters e faturas com faturas, para cada pilha ir para o setor certo.

Não deve ser tão difícil, certo? Você tem dois scores para cada mensagem, a **proporção de links** (quanto dela é link) e o **score de pagamento** (o quanto ela fala em pagar). Os dois vão de 0 a 1, e para a conta ficar limpa a gente vai escrever em décimos, então uma proporção de links igual a 3 quer dizer 0,3. Você escolhe doze mensagens, numera e pede a três pessoas da engenharia que separem em dois grupos. Aqui estão elas nos dois scores:

```
pagamento 2:  7  8  9 10 11 12
pagamento 0:  1  2  3  4  5  6
links:        0  1  2  3  4  5
```

Vizinhas na mesma linha ficam a 1 de distância, e as duas linhas ficam a 2.

::: guess
Antes de ouvir o pessoal da engenharia: como você separaria essas doze mensagens em dois grupos?

- Linha de baixo e linha de cima: Você está em boa companhia, porque a vizinha mais próxima de cada mensagem está na própria linha. Guarde essa ideia.
- Metade da esquerda e metade da direita: Também faz sucesso. As duas pontas de uma linha ficam a 5 de distância, bem mais que o vão entre as linhas.
+ Depende de para que servem os grupos: Resposta irritante, e é a certa. Agora veja o trabalho que essa frase dá.

---

O pessoal da engenharia voltou com três divisões diferentes, e cada um sabe defender a sua.
:::

O **primeiro engenheiro** diz que duas mensagens muito próximas têm que ficar juntas. Cada mensagem está a 1 da vizinha de linha, e nada na outra linha chega a menos de 2, então os grupos são as duas linhas.

A **segunda engenheira** diz que duas mensagens muito distantes não podem ficar juntas. A mensagem 1 e a mensagem 6 estão a 5 uma da outra, então ela corta no meio, em metade esquerda (proporção de links de 0 a 2) e metade direita (de 3 a 5).

O **terceiro engenheiro** entrega oito mensagens contra quatro, e daqui a pouco a gente pega esse no flagra.

[[diagram:two-answers]]

::: /guess

Os dois primeiros estão, cada um, seguindo metade de uma frase muito sensata: **coisas parecidas devem ficar no mesmo grupo, e coisas diferentes não devem.** O problema é que as duas metades puxam para lados opostos.

A mensagem 1 é parecida com a 2, que é parecida com a 3, e assim por diante até o fim da linha, mas a mensagem 1 *não* é parecida com a 6. “Ser parecida” não se transmite de elo em elo. Já “está no mesmo grupo que” passa: se a 1 está no grupo da 2, e a 2 está no grupo da 3, então a 1 está no grupo da 3. Por isso uma corrente comprida de mensagens próximas deixa você sem saída. Se você mantém junto cada par próximo, as duas pontas caem no mesmo grupo, e se separa as pontas, em algum lugar está cortando entre duas vizinhas.

Tem um segundo problema, e é pior. Até agora, os rótulos dos usuários eram um gabarito para o aprendiz, o programa que aprende com os exemplos. Isto aqui é aprendizado **não supervisionado**, como a lição 1 chamou: não há rótulo para prever, só mensagens para organizar. Mesmo que você soubesse exatamente como o e-mail chega, isso não diria qual é o agrupamento certo. O mesmo e-mail pode ser empilhado por quem mandou, pelo assunto de que trata ou pelo tom de bronca, e cada uma dessas pilhas pode ser exatamente o que algum setor precisa.

Então, quando a chefe olhar os seus três gráficos e perguntar qual está certo, você não vai ter taxa de erro nenhuma para mostrar. O que faz de um grupo um bom grupo?

## Grude os mais próximos

A receita mais simples que dá para tentar é pôr cada mensagem num grupo só dela, grudar os dois grupos mais próximos, grudar de novo, e de novo. A cada rodada sobra um grupo a menos. Isso se chama clustering por **linkage** (em português, *ligação*).

A receita só precisa de um número que diga a distância entre duas mensagens.

**Definição (função de distância).** Uma **função de distância** num conjunto finito \(\mathcal X\) de mensagens é uma função \(d : \mathcal X \times \mathcal X \to \mathbb R_+\) com \(d(x, y) = d(y, x)\) e \(d(x, x) = 0\) para todos \(x, y \in \mathcal X\).

Ou seja, \(d(x, y)\) nunca é negativa, vale o mesmo nos dois sentidos, e toda mensagem está a 0 dela mesma. A nossa é a distância em linha reta entre as duas listas de scores, \(\|x - y\|\), então as mensagens 1 e 7 estão a 2 uma da outra.

::: fold Outras entradas e saídas
Muitas vezes a distância também obedece à **desigualdade triangular**, \(d(x, z) \le d(x, y) + d(y, z)\): um desvio nunca sai mais curto. A definição não exige isso.

Alguns métodos recebem uma **função de similaridade** no lugar dela, \(s : \mathcal X \times \mathcal X \to [0, 1]\), simétrica, com \(s(x, x) = 1\): quanto maior, mais parecidas. Alguns também recebem \(k\), o número de grupos que você quer.

Aparecem ainda dois outros tipos de saída. Um **clustering suave** dá a cada mensagem uma lista de probabilidades \((p_1(x), \dots, p_k(x))\), uma por grupo. Um **dendrograma** (do grego, “desenho de árvore”) é uma família inteira de agrupamentos empilhados numa árvore: as mensagens sozinhas embaixo, o \(\mathcal X\) inteiro em cima, e cada nó do meio é a união dos filhos. Você já vai desenhar um.
:::

Experimente com cinco mensagens \(a, b, c, d, e\) num score só, em 0, 6, 8, 11 e 13. Os pares mais próximos são \(b, c\) e \(d, e\), cada um a 2 de distância, e você gruda os dois. Agora você tem \(\{a\}\), \(\{b, c\}\) e \(\{d, e\}\), e uma pergunta nova: qual é a distância entre dois *grupos*?

Dá para pegar o par de mensagens mais próximo entre eles, o par mais distante ou a média entre os pares. São o **single linkage**, o **max linkage** e o **average linkage** (ligação simples, completa e média). Chame os dois grupos de \(P\) e \(Q\):

::: formula
\[ \begin{aligned} \part{s}{\Delta_{\text{single}}(P, Q)} &= \part{min}{\min} \, \part{pairs}{\{ \part{d}{d(x, y)} : x \in P,\ y \in Q \}} \\ \part{m}{\Delta_{\text{max}}(P, Q)} &= \part{max}{\max} \, \{ d(x, y) : x \in P,\ y \in Q \} \\ \part{a}{\Delta_{\text{average}}(P, Q)} &= \part{avg}{\frac{1}{|P|\,|Q|} \sum_{x \in P,\ y \in Q} d(x, y)} \end{aligned} \]

```python
def d(x, y):
    return abs(x - y)

P, Q = [0], [6, 8]
<<pairs|cross = [<<d|d(x, y)>> for x in P for y in Q]>>
<<s|single>> = <<min|min(cross)>>
<<m|biggest>> = <<max|max(cross)>>
<<a|average>> = <<avg|sum(cross) / (len(P) * len(Q))>>
print(single, biggest, average)
```

```text
6 8 7.0
```

- d: A distância entre uma mensagem \(x\) do primeiro grupo e uma mensagem \(y\) do segundo.
  Here: de 0 até 6 dá 6.
- pairs: Todas essas distâncias cruzadas, juntadas. O “\(\in\)” se lê “está em”, e os dois-pontos se leem “com”.
  Here: são duas, 6 e 8.
- min: Fique com a menor.
  Here: 6.
- s: Essa é a distância de single linkage entre os grupos. O \(\Delta\) é um delta maiúsculo.
  Here: 6.
- max: Ou fique com a maior da mesma lista.
  Here: 8.
- m: A distância de max linkage.
  Here: 8.
- avg: Ou some todas e divida pela quantidade. \(|P|\) é o número de mensagens em \(P\), então \(|P|\,|Q|\) é o número de pares cruzados.
  Here: \((6 + 8) / 2\).
- a: A distância de average linkage.
  Here: 7.
- all: Uma lista de distâncias cruzadas, e três jeitos de resumir a lista num número só.
  Here: 6, 8 e 7.
:::

De volta às nossas cinco mensagens, com single linkage. De \(\{b, c\}\) até \(\{d, e\}\), o par mais próximo é \(c\) e \(d\), a 3 de distância, enquanto \(a\) está a 6 da mensagem mais próxima. Então a rodada três gruda os dois pares, e a rodada quatro deixa o \(a\) entrar, em 6.

| rodada | grudou | single | average | max |
|---|---|---|---|---|
| 1 | \(\{b\}, \{c\}\) | 2 | 2 | 2 |
| 2 | \(\{d\}, \{e\}\) | 2 | 2 | 2 |
| 3 | \(\{b, c\}, \{d, e\}\) | 3 | 5 | 7 |
| 4 | \(\{a\}, \{b, c, d, e\}\) | 6 | 9,5 | 13 |

Aqui os três linkages por acaso grudam na mesma ordem, só que em alturas diferentes. Se você desenha cada junção como uma forquilha na altura em que ela aconteceu, o resultado é um **dendrograma**, do grego “desenho de árvore”.

[[diagram:dendrogram]]

Uma árvore ainda não é uma partição. Para tirar uma dela, você precisa de uma **regra de parada**, e existem três comuns.

- **Número fixo de clusters:** pare quando sobrarem \(k\). Com \(k = 2\) você fica com \(\{a\}\) e \(\{b, c, d, e\}\).
- **Limite de distância:** fixe um \(r > 0\) e pare quando toda distância entre clusters for maior que \(r\). Com single linkage e \(r = 2.5\): \(\{a\}, \{b, c\}, \{d, e\}\).
- **Limite de distância em escala:** a mesma coisa, com \(r = f \max\{ d(x, y) : x, y \in \mathcal X \}\), uma fração fixa \(f\), com \(0 < f < 1\), da maior distância nos dados. Com \(f = 0.4\), a maior distância é 13, então \(r = 5.2\), e o \(a\) fica de fora.

Agora dá para pegar o terceiro engenheiro. Ele rodou max linkage nas doze mensagens até sobrarem dois grupos. Essa entrada é cheia de empates, e desempatando pela ordem da lista ele chegou a oito mensagens contra quatro. A divisão dele é esta, com uma letra para cada grupo:

```
pagamento 2:  A  A  A  A  B  B
pagamento 0:  A  A  A  A  B  B
links:        0  1  2  3  4  5
```

O primeiro engenheiro tinha rodado single linkage: cada linha é uma corrente de passos de tamanho 1, então ele gruda as duas linhas por inteiro antes de pensar em saltar o vão de 2.

::: pencil
Cinco mensagens estão num score só, em 0, 1, 3, 7 e 12. Rode single linkage até sobrarem dois grupos. Depois comece de novo com max linkage.

:::: answer
O single linkage gruda 0 e 1, depois o 3 (que está a 2 do mais próximo) e depois o 7 (a 4, enquanto o 12 está a 5 do 7). Resultado: \(\{0, 1, 3, 7\}\) e \(\{12\}\).

O max linkage gruda 0 e 1, depois o 3 (o membro mais distante dele está a 3). Agora o 7 fica a 7 de \(\{0, 1, 3\}\), medindo a partir do 0, mas só a 5 do 12. Resultado: \(\{0, 1, 3\}\) e \(\{7, 12\}\).

Mesmas cinco mensagens, mesmo \(k\). O single linkage vai seguindo os passos, um depois do outro, mas o max linkage olha a largura inteira do grupo antes de deixar alguém entrar.
::::
:::

E esse é o temperamento do single linkage. Ele dá primeiro os passos curtos, então uma corrente de passinhos pode segurar juntas duas pontas bem distantes. Quando você corta a árvore dele em \(k\) grupos, está desfazendo os \(k - 1\) passos mais longos que ele deu.

::: fold O single linkage é um algoritmo famoso de bigode falso
Desenhe cada mensagem como um ponto, ligue cada ponto a todos os outros e escreva a distância em cada linha. Uma **árvore geradora** é um conjunto de \(m - 1\) dessas linhas que liga todos os \(m\) pontos sem fechar ciclo, e uma **árvore geradora mínima** é a de menor comprimento total. O **algoritmo de Kruskal** constrói uma: passe pelas linhas da mais curta para a mais longa e fique com a linha sempre que as pontas dela ainda não estiverem ligadas.

**Proposição (single linkage é o algoritmo de Kruskal).** Rode o single linkage até o fim e, a cada junção de \(P\) e \(Q\), anote um par mais próximo \(\{x, y\}\), \(x \in P\), \(y \in Q\). As arestas anotadas são exatamente as que o algoritmo de Kruskal guarda (com os empates resolvidos do mesmo jeito), então elas formam uma árvore geradora mínima.

Portanto, cortar a árvore do single linkage em \(k\) grupos é o mesmo que apagar as \(k - 1\) arestas mais longas de uma árvore geradora mínima. A prova vem a seguir.
:::

::: fold A prova, por indução nas rodadas
*Prova.* A gente mostra que depois de cada rodada os clusters são exatamente os pedaços conexos das arestas anotadas até ali, e que cada rodada anota a aresta que o Kruskal guardaria em seguida.

::: steps
No começo não há aresta anotada, e cada cluster é uma mensagem sozinha: os pedaços são os pontos soltos.

Why: ainda não aconteceu nada.

Suponha que, antes de alguma rodada, os clusters sejam os pedaços conexos das arestas anotadas. Então as arestas que o Kruskal ainda pode guardar são exatamente aquelas cujas pontas estão em clusters diferentes.

Why: uma aresta dentro de um pedaço fecharia um ciclo, e uma aresta entre dois pedaços não fecharia.

O single linkage pega os dois clusters com o menor \(\Delta_{\text{single}}(P, Q)\), então anota a aresta mais curta com pontas em pedaços diferentes.

Why: \(\Delta_{\text{single}}\) é a menor distância cruzada. Essa é a próxima aresta do Kruskal.

Juntar \(P\) e \(Q\) liga os dois pedaços com essa aresta, então depois da rodada os clusters voltam a ser os pedaços conexos.

Why: uma aresta nova entre dois pedaços faz deles um só e não mexe no resto.
:::

Depois de \(m - 1\) rodadas, as arestas anotadas são as do Kruskal. Que o algoritmo de Kruskal devolve uma árvore geradora mínima é um fato conhecido de qualquer curso de algoritmos, provado por um argumento de troca. \(\blacksquare\)
:::

::: fold O pseudocódigo, quanto custa, e como construir o seu
```
Linkage(X, d, Δ, parada):
  clusters ← [{x} for x in X]
  dendrograma ← lista vazia
  while |clusters| > 1:
    if parada é "k clusters" and |clusters| = k: break
    (P, Q) ← o par de clusters com o menor Δ(P, Q)
    if parada é "limite r" and Δ(P, Q) > r: break
    acrescente (Δ(P, Q), P, Q) ao dendrograma
    troque P e Q em clusters por P ∪ Q
  return clusters, dendrograma
```

Calcular todos os \(\Delta\) do zero a cada rodada é desperdício. Em vez disso, mantenha uma tabela \(m \times m\) com as distâncias atuais entre clusters. Achar a menor entrada custa \(O(m^2)\). Depois de juntar \(P\) e \(Q\), a distância do cluster novo até outro cluster \(E\) qualquer sai das antigas em \(O(1)\): a menor das duas no single linkage, a maior no max linkage e \((|P| \Delta(P, E) + |Q| \Delta(Q, E))/(|P| + |Q|)\) no average linkage. São no máximo \(m - 1\) rodadas, então o linkage leva \(O(m^3)\) de tempo e \(O(m^2)\) de espaço, depois de \(O(m^2 n)\) para calcular as distâncias entre \(m\) mensagens com \(n\) scores cada. O single linkage, só ele, faz melhor: o algoritmo de Prim, que faz uma árvore crescer para fora sempre acrescentando a aresta mais curta que sai dela, acha uma árvore geradora mínima de um grafo completo em \(O(m^2)\), e pela proposição isso é o dendrograma inteiro.

Agora mão na massa. Escreva `linkage(points, how, k, r)`, com `how` valendo `"single"`, `"average"` ou `"max"`. Devolva os clusters (cada um uma lista ordenada de índices, e a lista ordenada) e a lista de junções `(distance, P, Q)`. Desempate a favor do par que aparece primeiro na sua lista. (No Python, os decimais levam ponto no lugar da vírgula.)

```python
import math

P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]
line = [(0,), (6,), (8,), (11,), (13,)]

def linkage(points, how, k=None, r=None): ...

if __name__ == "__main__":
    rows = [list(range(6)), list(range(6, 12))]
    assert linkage(P, "single", k=2)[0] == rows
    groups, merges = linkage(line, "single")
    assert [v for v, A, B in merges] == [2, 2, 3, 6]
    groups, merges = linkage(line, "average")
    assert [v for v, A, B in merges] == [2, 2, 5, 9.5]
    groups, merges = linkage(line, "max")
    assert [v for v, A, B in merges] == [2, 2, 7, 13]
    three = [[0], [1, 2], [3, 4]]
    assert linkage(line, "single", r=2.5)[0] == three
```

Depois confira a proposição: para vários conjuntos aleatórios de 9 pontos num quadrado, as distâncias das junções do single linkage têm que somar o comprimento da árvore geradora mínima que o algoritmo de Prim acha.
:::

::: fold Uma solução, com a conferência contra o Prim
```python
import math
import random

def linkage(points, how, k=None, r=None):
    d = [[math.dist(p, q) for q in points] for p in points]
    join = {"single": min, "max": max,
            "average": lambda v: sum(v) / len(v)}[how]
    groups = [[i] for i in range(len(points))]
    merges = []
    while len(groups) > 1 and len(groups) != k:
        def apart(i, j):
            return join([d[a][b] for a in groups[i]
                         for b in groups[j]])
        best, i, j = min((apart(i, j), i, j)
                         for i in range(len(groups))
                         for j in range(i + 1, len(groups)))
        if r is not None and best > r:
            break
        merges.append((best, groups[i], groups[j]))
        groups[i] = sorted(groups[i] + groups.pop(j))
    return groups, merges

def prim(points):
    far = {i: math.dist(points[0], p)
           for i, p in enumerate(points) if i}
    total = 0.0
    while far:
        i = min(far, key=far.get)
        total += far.pop(i)
        for j in far:
            far[j] = min(far[j], math.dist(points[i], points[j]))
    return total

rng = random.Random(0)
ok = True
for _ in range(200):
    pts = [(rng.random(), rng.random()) for _ in range(9)]
    merges = linkage(pts, "single")[1]
    ok = ok and math.isclose(sum(v for v, A, B in merges),
                             prim(pts))
print(ok)
```

Ele imprime

```
True
```
:::

## Veja uma corrente em ação

Aqui está um dia de e-mail novinho, cerca de cem mensagens nos dois scores. Nos bastidores elas vêm de quatro tipos (newsletters, faturas, golpes e mensagens pessoais), mais algumas faturas esquisitas com cara de golpe. Você não vê os tipos, a não ser que peça para espiar. Dê o seu palpite e depois brinque à vontade: troque o linkage, mude o \(k\) e experimente também as doze mensagens.

[[lab]]

## Dê um preço a cada agrupamento

O linkage entrega grupos, mas nenhum número que diga se um agrupamento é melhor que outro. Então vamos inventar esse número, e ser honestos: fomos nós que inventamos.

Primeiro, o nome daquilo que vai ganhar preço: um **clustering** é o que cada pessoa da engenharia entregou para você.

**Definição (clustering).** Um **clustering** de \(\mathcal X\) é uma partição \(C = (C_1, \dots, C_k)\): conjuntos cuja união é \(\mathcal X\), com \(C_i \cap C_j = \emptyset\) para todo \(i \ne j\).

Em palavras, **cada mensagem cai em exatamente um grupo**, e cada \(C_i\) se chama um **cluster**.

Agora dê a cada grupo um **centro**, um ponto que representa o grupo, e cobre de cada mensagem o *quadrado* da distância até o centro do grupo dela. Uma mensagem a 1,5 paga 2,25, e uma a 2,5 paga 6,25. Na linha de baixo, ponha o centro no meio, em \((2.5, 0)\). As seis mensagens pagam 6,25, 2,25, 0,25, 0,25, 2,25 e 6,25, o que dá 17,5.

A linha de cima é igual, então as linhas do primeiro engenheiro custam 35. As metades da segunda engenheira custam 10 cada uma, 20 no total. Por esse preço, ela ganha.

Esse preço é o **custo k-means**. Tem um jeito bonito de enxergar o que ele é, como compressão. Em vez de mandar os dois scores de cada mensagem, mande só o número do grupo dela e deixe quem recebe colocar a mensagem no centro daquele grupo. O custo k-means é o erro quadrático total desse atalho.

Com isso, a pergunta “qual agrupamento é melhor?” passa a ter resposta, mas repare no que ela custou: **você** escolheu a cobrança. Tem ainda um segundo preço. Achar o agrupamento de menor custo k-means é NP-difícil (lição 8), e até garantir um custo dentro de um certo fator constante do mínimo é NP-difícil. Na prática, “k-means” costuma ser um algoritmo rápido que *tenta* baixar esse custo.

::: fold Os parentes do custo: k-medoides, k-mediana e um que não tem centro nenhum
Se você muda onde os centros podem ficar, ou o que a mensagem paga, saem outros custos.

- **k-medoides:** a mesma fórmula, mas todo centro tem que ser uma das mensagens: \(\mu_i \in \mathcal X\).
- **k-mediana:** os centros são mensagens, e a mensagem paga a distância, e não o quadrado dela. Escolher onde pôr três máquinas de café entre as mesas, de modo que a caminhada total até a mais próxima seja a menor possível, é um problema de k-mediana.
- Custos **baseados em centros**, em geral: escolha uma função crescente qualquer \(f : \mathbb R_+ \to \mathbb R_+\) e cobre \(G_f = \min_{\mu_1, \dots, \mu_k \in \mathcal X'} \sum_{i=1}^k \sum_{x \in C_i} f(d(x, \mu_i))\), em que \(\mathcal X'\) é ou o mesmo \(\mathcal X\) ou um espaço maior. Com \(f(u) = u^2\) e centros em qualquer lugar, sai o k-means. Com \(f(u) = u\) e centros entre as mensagens, a k-mediana. Um custo desses fica decidido por \(k\) centros, e cada mensagem vai para o mais próximo.

Nem todo custo tem centro. A **soma das distâncias dentro dos clusters** mede o quanto os membros de cada grupo estão afastados uns dos outros:

\[ G_{\text{SOD}}(C_1, \dots, C_k) = \sum_{i=1}^k \sum_{x, y \in C_i} d(x, y). \]
Tip: Em cada grupo, some a distância de cada membro até todos os outros, de modo que cada par conta duas vezes, e depois some os totais dos grupos. Número pequeno quer dizer grupos apertados.
Formal: Pares ordenados, então cada distância é contada duas vezes.

Os pares são ordenados, então cada par de mensagens é contado duas vezes (e \(x = y\) soma 0). Um grupo em 0, 6 e 8 custa \(2 \times (6 + 8 + 2) = 32\):

```python
from itertools import permutations

C1 = [0, 6, 8]
print(sum(abs(x - y) for x, y in permutations(C1, 2)))
```

Ele imprime

```
32
```

Para a maioria desses custos, não espere um método rápido que sempre ache o mínimo, e para alguns não há nem um que sempre chegue perto. (É a NP-dificuldade de novo, dita aqui sem prova.)
:::

## O melhor centro é a média

Dado um grupo, onde deve ficar o centro? Experimente com a linha de baixo. Na média dela, \((2.5, 0)\), o grupo paga 17,5. Arraste o centro 1,5 para a esquerda, até \((1, 0)\), e a conta vai para 31. O que veio a mais é 13,5, que é \(6 \times 1.5^2\): seis mensagens, cada uma cobrada pelo quadrado do quanto o centro andou. Isso não é coincidência.

**Proposição (a média minimiza o espalhamento quadrático).** Seja \(C\) um conjunto finito de pontos em \(\mathbb R^n\), e seja \(\bar x = \frac{1}{|C|} \sum_{x \in C} x\) a média dele. Então, para todo \(\mu \in \mathbb R^n\):

::: formula
\[ \part{left}{\sum_{x \in C} \|x - \mu\|^2} = \part{mean}{\sum_{x \in C} \|x - \bar x\|^2} + \part{pen}{\part{size}{|C|} \, \part{moved}{\|\bar x - \mu\|^2}} \]

```python
row = [(x, 0) for x in range(6)]

def sq(p, q):
    return (p[0] - q[0])**2 + (p[1] - q[1])**2

def spread(C, mu):
    return sum(sq(x, mu) for x in C)

x_bar = [sum(v) / len(row) for v in zip(*row)]
mu = (1, 0)
print(<<left|spread(row, mu)>>)
print(<<mean|spread(row, x_bar)>>)
print(<<pen|<<size|len(row)>> * <<moved|sq(x_bar, mu)>>>>)
```

```text
31
17.5
13.5
```

- left: A conta com o centro em \(\mu\), onde você quiser. \(\|x - \mu\|^2\) é uma distância em linha reta ao quadrado.
  Here: \(\mu = (1, 0)\), e a conta dá 31.
- mean: A conta com o centro na média \(\bar x\) (“x barra”), o ponto médio de sempre. Ela não depende de \(\mu\) em nada.
  Here: \(\bar x = (2.5, 0)\), conta de 17,5.
- moved: O quanto \(\mu\) está longe da média, ao quadrado.
  Here: \(1.5^2 = 2.25\).
- size: O número de pontos em \(C\).
  Here: 6.
- pen: A multa por sair da média: essa distância ao quadrado, paga uma vez por cada ponto.
  Here: \(6 \times 2.25 = 13.5\).
- all: Conta em qualquer lugar = conta na média + multa por ter saído.
  Here: \(31 = 17.5 + 13.5\).
:::

A multa nunca é negativa, e só é zero quando \(\mu = \bar x\). Logo, a média é o único melhor centro.

Agora dá para escrever o preço direito. Ele deixa cada centro ficar em qualquer ponto de um espaço \(\mathcal X'\) (no nosso caso, qualquer par de números) e pega os melhores lugares:

::: formula
\[ \part{cost}{G_{k\text{-means}}(C_1, \dots, C_k)} = \part{min}{\min_{\mu_1, \dots, \mu_k \in \mathcal X'}} \part{clusters}{\sum_{i=1}^{k}} \part{members}{\sum_{x \in C_i}} \part{sq}{d(x, \mu_i)^2} \]

```python
P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]

def middle(C):
    return [sum(v) / len(C) for v in zip(*C)]

def sq(p, q):
    return (p[0] - q[0])**2 + (p[1] - q[1])**2

def cost(clusters):
    <<min|centers = [middle(C) for C in clusters]>>
    pairs = zip(clusters, centers)
    return <<clusters|sum(<<members|sum(<<sq|sq(x, mu)>> for x in C)>>
               for C, mu in pairs)>>

rows = [P[:6], P[6:]]
halves = [[p for p in P if p[0] < 3], [p for p in P if p[0] >= 3]]
<<cost|print(cost(rows), cost(halves))>>
```

```text
35.0 20.0
```

- sq: Uma mensagem \(x\) paga a distância ao quadrado até o centro \(\mu_i\) (a letra grega mi) do grupo dela.
  Here: a mensagem 1 paga \(2.5^2 = 6.25\) a um centro em \((2.5, 0)\).
- members: Some isso em todas as mensagens de um cluster \(C_i\).
  Here: a linha de baixo paga 17,5.
- clusters: Some os \(k\) clusters.
  Here: duas linhas, 35.
- min: Entre todos os lugares onde os \(k\) centros poderiam ficar, fique com o mais barato. O código não procura: ele põe cada centro na média do grupo, o vencedor que a gente acabou de provar.
  Here: \((2.5, 0)\) e \((2.5, 2)\).
- cost: O resultado é uma propriedade só do agrupamento.
  Here: 35 para as linhas, 20 para as metades.
- all: A distância total ao quadrado de cada mensagem até o centro do grupo dela, com os centros colocados do melhor jeito possível.
:::

E os melhores lugares são as médias \(\mu(C_i)\) dos clusters, então o custo k-means de um agrupamento é \(\sum_{i=1}^k \sum_{x \in C_i} \|x - \mu(C_i)\|^2\).

::: fold A prova, que é um quadrado expandido
*Prova.* O truque é ir de \(x\) até \(\mu\) passando pela média.

::: steps
Escreva \(x - \mu = (x - \bar x) + (\bar x - \mu)\) e expanda o quadrado: \(\|x - \mu\|^2 = \|x - \bar x\|^2 + 2 \langle x - \bar x,\ \bar x - \mu \rangle + \|\bar x - \mu\|^2\).

Why: \(\|u + v\|^2 = \|u\|^2 + 2\langle u, v \rangle + \|v\|^2\), em que \(\langle u, v \rangle\) é o produto interno (lição 9a).

Some isso em todos os \(x \in C\). Os primeiros termos dão o espalhamento em torno da média, e o último, que não depende de \(x\), entra \(|C|\) vezes.

Why: isso é tudo o que está do lado direito da afirmação. Só sobram os termos do meio.

Os termos do meio somam \(2 \langle \sum_{x \in C}(x - \bar x),\ \bar x - \mu \rangle\).

Why: \(\bar x - \mu\) é o mesmo para todo \(x\), e o produto interno é linear no primeiro argumento.

E \(\sum_{x \in C} (x - \bar x) = \sum_{x \in C} x - |C| \bar x = 0\), então o meio some.

Why: é a definição de \(\bar x\).
:::

\(\blacksquare\)
:::

## Dois passos, de novo e de novo

Agora você tem duas perguntas fáceis. Com os centros dados, qual é o grupo mais barato para cada mensagem? O do centro mais próximo. E com os grupos dados, onde cada centro sai mais barato? Na média. Então faça uma coisa, depois a outra, até nada mudar:

1. **Passo de atribuição:** cada mensagem entra no grupo do centro mais próximo.
2. **Passo de atualização:** cada centro vai para a média das mensagens dele.

Esse é o **algoritmo k-means**, também chamado de **algoritmo de Lloyd** por causa de Stuart Lloyd, que o inventou em 1957. Se dois centros estão exatamente à mesma distância, a nossa regra manda a mensagem para o de número menor. Um grupo pode acabar vazio. Como ele não tem média, o centro fica onde estava, e você pode terminar com menos de \(k\) grupos. É raro, mas acontece.

Rode o algoritmo nas doze mensagens com \(k = 2\), começando os dois centros nas mensagens 1 e 2. Fique de olho em dois números: o **custo de atribuição**, logo depois que as mensagens escolheram (centros antigos), e o \(G\), logo depois que os centros se mudaram.

| iteração | grupo 1 | custo após atribuir | centros | \(G\) |
|---|---|---|---|---|
| 1 | 0 | 84 | 0 e 3 | 32 |
| 2 | 0, 1 | 26 | 0,5 e 3,5 | 23 |
| 3 | 0, 1, 2 | 23 | 1 e 4 | 20 |
| 4 | igual | 20 | ficam | para |

As colunas do grupo e dos centros mostram proporções de links. Depois da primeira mudança, os dois centros ficam no score de pagamento 1.

84, 32, 26, 23, 23, 20, 20. Desce ou fica igual, nunca sobe, e vai parar nas metades, em 20, o melhor possível.

Agora comece nas mensagens 1 e 7. Cada linha vai para o centro da própria linha, os centros deslizam até as médias das linhas, e nunca mais nada muda. A execução para no custo 35 e não faz a menor ideia de que o 20 existe.

[[diagram:zigzag]]

::: pencil
Olhe de novo a iteração 3. As duas mensagens com proporção de links 2 estão exatamente à mesma distância de \((0.5, 1)\) e de \((3.5, 1)\). O que acontece se uma mensagem empatada ficar no grupo em que já estava?

:::: answer
Elas ficam no grupo 2, onde a iteração 2 deixou as duas. Nada se mexe, então a execução para ali mesmo, no custo 23, que também é um lugar onde nenhum dos dois passos muda nada. Quem decidiu se você ia ficar com 23 ou com 20 foi a regra de desempate, veja só.
::::
:::

Por que o número não pode subir nunca? Porque cada passo é uma escolha que poderia ter sido “não mude nada”. A mensagem só vai para um centro que não esteja mais longe, e o centro só vai para um lugar que não saia mais caro. Na tabela: 32, depois 26, depois 23.

Aqui vai a afirmação exata. Escreva \(C^{(t)}\) para os grupos depois do passo de atribuição da iteração \(t\), com o \((t)\) pequeno fazendo o papel de carimbo de hora, e \(\mu_i^{(t-1)}\) para os centros com que essa iteração começa. Da segunda iteração em diante, eles são as médias de \(C^{(t-1)}\) (ou, num grupo vazio, o centro que ele já tinha).

**Proposição (o k-means nunca aumenta o custo).** Sendo \(G\) o custo k-means de um agrupamento,

::: formula
\[ \part{new}{G(C^{(t)})} \le \part{mid}{\sum_{i=1}^k \sum_{x \in C_i^{(t)}} \|x - \mu_i^{(t-1)}\|^2} \le \part{old}{G(C^{(t-1)})} \]

```python
P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]

def sq(p, q):
    return (p[0] - q[0])**2 + (p[1] - q[1])**2

def mean(C):
    return [sum(v) / len(C) for v in zip(*C)]

def G(groups):
    return sum(sq(x, mean(C)) for C in groups for x in C)

def nearest(x, centers):
    return min((0, 1), key=lambda j: sq(x, centers[j]))

before = [[x for x in P if x[0] < 1], [x for x in P if x[0] >= 1]]
centers = [mean(C) for C in before]
after = [[x for x in P if nearest(x, centers) == i]
         for i in (0, 1)]
middle = <<mid|sum(sq(x, mu)
             for C, mu in zip(after, centers) for x in C)>>
print(<<new|G(after)>>, middle, <<old|G(before)>>)
```

```text
23.0 26.0 32.0
```

- old: O custo onde a iteração \(t\) começa.
  Here: o começo da iteração 2 na tabela, 32.
- mid: O custo de atribuição: os grupos novos, ainda medidos a partir dos centros antigos.
  Here: 26.
- new: O custo dos grupos novos, cada um medido a partir da própria média nova.
  Here: 23.
- all: Escolher não pode sair mais caro que não escolher, e mudar os centros não pode sair mais caro que deixar onde estão.
  Here: \(23 \le 26 \le 32\).
:::

::: fold A prova, com as duas desigualdades completas
*Prova.* Uma desigualdade para cada passo do algoritmo.

::: steps
A da esquerda é sobre a atualização. \(G(C^{(t)})\) é o menor valor, entre todas as escolhas de \(k\) centros, de \(\sum_i \sum_{x \in C_i^{(t)}} \|x - \mu_i\|^2\), e os centros antigos são uma das escolhas possíveis.

Why: um mínimo é no máximo o valor em qualquer escolha particular. Pela proposição anterior, ele é atingido nas médias, exatamente onde o passo de atualização põe os centros.

A da direita é sobre a atribuição. Cada mensagem \(x\) paga \(\|x - \mu_{j}^{(t-1)}\|^2\) ao grupo \(j\) em que entra agora, e isso é no máximo \(\|x - \mu_i^{(t-1)}\|^2\), o que pagaria ao grupo \(i\) em que estava antes.

Why: ela escolheu o centro antigo mais próximo.

Somando em todas as mensagens, \(\sum_i \sum_{x \in C_i^{(t)}} \|x - \mu_i^{(t-1)}\|^2 \le \sum_i \sum_{x \in C_i^{(t-1)}} \|x - \mu_i^{(t-1)}\|^2\).

Why: os dois lados somam um termo por mensagem, e nenhum termo da esquerda é maior.

O lado direito é \(G(C^{(t-1)})\).

Why: ele mede os grupos antigos a partir das próprias médias. Um grupo antigo vazio não soma nada em nenhum dos lados, então o centro que ele manteve não atrapalha.
:::

\(\blacksquare\)
:::

**O algoritmo para?** Para, se as mensagens empatadas ficarem onde estão, porque aí uma mensagem só se muda para um centro estritamente mais próximo, toda mudança deixa \(G\) estritamente menor, nenhum agrupamento pode voltar a aparecer, e existe só um número finito de agrupamentos. Com a nossa regra do número menor, pare também quando \(G\) deixar de cair estritamente, e o mesmo argumento funciona. Ele não diz nada de útil sobre *quantas* iterações são.

**Onde ele para?** Num **ponto fixo**: cada mensagem está com o centro mais próximo, e cada centro é a média do grupo dele. Nenhum dos dois passos consegue melhorar nada sozinho, e a garantia inteira é essa.

E um ponto fixo pode ser ruim. Ponha quatro mensagens nos cantos de um retângulo de largura \(w\) e altura \(h\), bem mais largo que alto, e comece os centros nos dois cantos da esquerda. O k-means divide em cima e embaixo, com custo \(w^2\), enquanto esquerda e direita custaria \(h^2\). Vá esticando o retângulo, e a razão cresce o quanto você quiser. (O primeiro problema lá embaixo mostra coisa ainda mais estranha.)

O remédio de sempre é barato: rode várias vezes, a partir de mensagens sorteadas diferentes, e fique com o resultado mais barato. Nas doze mensagens há 132 jeitos de escolher a primeira e a segunda mensagem de partida. Em 92 deles a execução termina em 20, em 28 termina em 23 e em 12 termina em 35.

::: fold O pseudocódigo, quanto custa, e como construir o seu
```
KMeans(X ⊂ R^n, k):
  escolha os centros iniciais μ_1, ..., μ_k (digamos, k mensagens diferentes ao acaso)
  repita até os clusters pararem de mudar:
    atribuição:  for cada i em [k],
                 C_i ← {x ∈ X : i = argmin_j ||x − μ_j||}
    atualização: for cada i em [k] com C_i não vazio,
                 μ_i ← (1 / |C_i|) · Σ_{x ∈ C_i} x
  return C_1, ..., C_k
```

\([k]\) é a lista \(\{1, \dots, k\}\), e \(\operatorname{argmin}_j \|x - \mu_j\|\) é o número \(j\) do centro mais próximo (empate vai para o \(j\) menor).

Um passo de atribuição calcula a distância de cada uma das \(m\) mensagens até cada um dos \(k\) centros, com \(n\) scores cada: \(O(mkn)\) de tempo. Uma atualização custa \(O(mn)\). O espaço é \(O(mn)\) para as mensagens e \(O(kn)\) para os centros. Com \(T\) iterações e \(R\) reinícios, \(O(RTmkn)\) no total.

Agora mão na massa. `kmeans(points, centers)` devolve os rótulos finais, os centros finais e a lista de \(G\) depois de cada atualização. Desempate a favor do número menor, mantenha o centro de um grupo vazio e pare quando uma atribuição não mudar nada ou quando \(G\) deixar de cair estritamente. `best_of` parte de `k` mensagens sorteadas diferentes, `restarts` vezes, e devolve o menor custo final com os rótulos dele.

```python
import random

P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]

def kmeans(points, centers): ...
def best_of(points, k, restarts, rng): ...

if __name__ == "__main__":
    lab, mu, log = kmeans(P, [(0, 0), (1, 0)])
    assert log == [32, 23, 20]
    lab, mu, log = kmeans(P, [(0, 0), (0, 2)])
    assert log == [35] and lab == [0] * 6 + [1] * 6
    cost, lab = best_of(P, 2, 20, random.Random(0))
    assert cost == 20
```

Depois ponha dentro de `kmeans` um assert que confira as duas desigualdades da proposição em toda iteração, e rode em muitos conjuntos de pontos aleatórios. Ele não pode disparar nunca.
:::

::: fold Uma solução, com as duas desigualdades no assert
```python
import random

def sq(p, q):
    return sum((a - b)**2 for a, b in zip(p, q))

def cost(points, lab, mu):
    return sum(sq(p, mu[j]) for p, j in zip(points, lab))

def kmeans(points, centers):
    mu, lab, log = list(centers), None, []
    while True:
        new = [min(range(len(mu)), key=lambda j: sq(p, mu[j]))
               for p in points]
        if new == lab:
            return lab, mu, log
        middle = cost(points, new, mu)
        assert not log or middle <= log[-1] + 1e-9
        lab = new
        for i in range(len(mu)):
            C = [p for p, j in zip(points, lab) if j == i]
            if C:
                mu[i] = tuple(sum(v) / len(C) for v in zip(*C))
        g = cost(points, lab, mu)
        assert g <= middle + 1e-9
        log.append(g)
        if len(log) > 1 and g >= log[-2]:
            return lab, mu, log

def best_of(points, k, restarts, rng):
    runs = [kmeans(points, rng.sample(points, k))
            for _ in range(restarts)]
    lab, mu, log = min(runs, key=lambda run: run[2][-1])
    return log[-1], lab

rng = random.Random(0)
for _ in range(1000):
    pts = [(rng.random(), rng.random()) for _ in range(15)]
    kmeans(pts, rng.sample(pts, 3))
print("both inequalities held on 1,000 point sets")

P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]
print(best_of(P, 2, 20, random.Random(0))[0])
line = [(x,) for x in (3, 26, 4, 25, 13, 15, 14)]
used = set(kmeans(line, line[:4])[0])
print(len(used), "groups from 4 centers")
```

Ele imprime (a primeira linha diz que as duas desigualdades valeram em 1.000 conjuntos de pontos, e a última, que 4 centros deram 3 grupos)

```
both inequalities held on 1,000 point sets
20.0
3 groups from 4 centers
```

:::

## Correntes contra etiquetas de preço

Dois dos seus métodos acabam de se conhecer, e não se bicam.

::: talk
**Single Linkage:** Eu grudo primeiro os pares mais próximos, sempre. Se me dão uma corrente, vou com ela até o fim.

**k-means:** Então basta um fiozinho de mensagens esquisitas, e duas das suas pilhas viram uma.

**Single Linkage:** Se elas são mesmo uma tira comprida, essa é a pilha certa. Você ia picar a tira no meio, entre duas mensagens quase gêmeas.

**k-means:** Pode ser. As minhas pilhas ficam bem juntinhas em volta de um centro, e eu sei dizer o preço.

**Single Linkage:** Um preço que gosta de pilha redonda. Uma comprida e fina sai cara, então você quebra a coitada.

**k-means:** Confesso. E as suas pilhas, quanto custam?

**Single Linkage:** Eu não trabalho com os seus custos. Peça \(k\) pilhas, e ninguém separa as duas pilhas mais próximas por um vão maior que o meu.
:::

Os dois estão falando a verdade, e cada um é bom justamente naquilo que foi feito para valorizar.

## Um método serviria para todo mundo?

Então pare de comparar métodos e pergunte o que *todo* método sensato deveria fazer. Pense num método como uma **função de clustering** \(F\): você entrega a ela um conjunto finito qualquer \(\mathcal X\) com uma **dissimilaridade** \(d\), e ela devolve uma partição \(F(\mathcal X, d)\). Uma dissimilaridade é uma função de distância com uma regra a mais: \(d(x, y) > 0\) sempre que \(x \ne y\). E aqui vão três pedidos que uma chefe assinaria sem piscar.

**Invariância de escala: a unidade não importa.** Décimos ou centésimos, as doze mensagens são as mesmas doze mensagens. Em termos exatos: \(F(\mathcal X, \alpha d) = F(\mathcal X, d)\) para todo \(\mathcal X\), todo \(d\) e todo \(\alpha > 0\), em que \(\alpha d\) é cada dissimilaridade multiplicada por \(\alpha\).

**Riqueza: quem decide são os dados.** Qualquer agrupamento pode sair, se as distâncias pedirem. Em termos exatos: para todo \(\mathcal X\) finito e toda partição \(C\) dele em conjuntos não vazios, existe um \(d\) com \(F(\mathcal X, d) = C\).

**Consistência: mais da mesma evidência dá a mesma resposta.** (É outra consistência, que não tem a ver com a hipótese consistente.) Pegue os grupos que \(F\) achou, depois aproxime os membros de um mesmo grupo, ou deixe como estão, e afaste os membros de grupos diferentes, ou deixe como estão. Os grupos não podem mudar. (Achou as duas linhas? Então levar as linhas de 2 para 4 de distância não pode mudar o resultado.) Em termos exatos: sejam \(d'(x, y) \le d(x, y)\) para todo par no mesmo cluster de \(F(\mathcal X, d)\), e \(d'(x, y) \ge d(x, y)\) para todo par em clusters diferentes. Então \(F(\mathcal X, d') = F(\mathcal X, d)\). Um \(d'\) assim se chama uma **mudança consistente** de \(d\).

::: guess
São três pedidos, e cada um parece coisa que ninguém recusaria. Existe uma função de clustering que atende aos três?

- Existe, um linkage com uma regra de parada esperta: Dá para ter quaisquer dois assim, com três mensagens ou mais. O terceiro sempre escapa.
- Existe, mas seria lenta demais de calcular: O problema não é velocidade. A resposta é a mesma se você deixar rodando para sempre.
+ Não existe nenhuma: Isso. E o motivo cabe numa figura.

---

O resultado tem nome: teorema da impossibilidade de Kleinberg.
:::

**Teorema (nenhuma função de clustering tem as três).** Não existe função de clustering \(F\) que satisfaça invariância de escala, riqueza e consistência.

O porquê está aqui, numa figura só. Leia \(F(d)\) como abreviação de \(F(\mathcal X, d)\).

[[diagram:impossibility]]

A riqueza entrega a você um primeiro conjunto de distâncias, \(d_1\), em que toda mensagem acaba sozinha, e um segundo, \(d_2\), em que acontece outra coisa. Agora amplie o segundo, como quem dá zoom num mapa, até todo par ficar pelo menos tão afastado quanto no primeiro: esse é o \(d_3 = \alpha d_2\). Olhe para ele dos dois lados. Ele é o segundo conjunto em outra unidade, então a invariância de escala diz que o método continua fazendo a outra coisa. Ele também é o primeiro conjunto com os pares afastados ou deixados como estavam, e como no primeiro não havia duas mensagens no mesmo grupo, todos esses afastamentos são entre grupos diferentes. Aí a consistência diz que todo mundo continua sozinho. Mesmas distâncias, duas respostas.

::: fold A prova completa, e um método de verdade pego no flagra
*Prova.* Suponha que \(F\) tenha as três. Escolha um \(\mathcal X\) finito com pelo menos dois elementos, de modo que ele tenha pelo menos duas partições: todo mundo sozinho e todo mundo junto.

::: steps
A riqueza dá um \(d_1\) com \(F(\mathcal X, d_1) = \{\{x\} : x \in \mathcal X\}\), cada mensagem sozinha, e um \(d_2\) com \(F(\mathcal X, d_2) \ne F(\mathcal X, d_1)\).

Why: peça a partição com todo mundo sozinho, depois qualquer outra.

Seja \(\alpha = \max_{x \ne y} d_1(x, y) / d_2(x, y)\) e \(d_3 = \alpha d_2\). Então \(\alpha\) existe e é positivo, e \(d_3(x, y) \ge d_1(x, y)\) para todo par.

Why: \(\mathcal X\) é finito e as dissimilaridades entre elementos distintos são positivas (é aqui que essa regra é necessária). Para cada par, \(\alpha\) é pelo menos a razão daquele par. Com \(x = y\), os dois lados são 0.

\(F(\mathcal X, d_3) = F(\mathcal X, d_2)\).

Why: invariância de escala.

\(d_3\) é uma mudança consistente de \(d_1\), então \(F(\mathcal X, d_3) = F(\mathcal X, d_1)\).

Why: em \(F(\mathcal X, d_1)\) não há duas mensagens distintas no mesmo cluster, então a única exigência é que nenhum par tenha se aproximado, e isso o passo 2 garantiu. Aí é só aplicar a consistência.

Logo \(F(\mathcal X, d_2) = F(\mathcal X, d_3) = F(\mathcal X, d_1)\), embora \(d_2\) tenha sido escolhido para dar outra coisa.

Why: os dois últimos passos. Um \(F\) assim não existe.
:::

\(\blacksquare\)

A única fórmula que aparece aí, lida devagar:

::: formula
\[ \part{alpha}{\alpha} = \part{max}{\max_{x \ne y}} \part{ratio}{\frac{\part{one}{d_1(x, y)}}{\part{two}{d_2(x, y)}}} \]

```python
d1 = {"ab": 2.0, "bc": 2.0, "ac": 2.0}
d2 = {"ab": 1.0, "bc": 1.6, "ac": 2.6}
alpha = <<max|max(<<ratio|<<one|d1[p]>> / <<two|d2[p]>>>> for p in d1)>>
d3 = {p: <<alpha|alpha>> * d2[p] for p in d2}
print(alpha, all(d3[p] >= d1[p] for p in d1))
```

```text
2.0 True
```

- one: A distância entre duas mensagens em \(d_1\).
  Here: 2 em cada par.
- two: A distância do mesmo par em \(d_2\).
  Here: no par \(a, b\) ela é 1.
- ratio: Quantas vezes \(d_2\) teria que ser esticado para esse par alcançar \(d_1\).
  Here: \(2/1 = 2\), \(2/1.6 = 1.25\), \(2/2.6 \approx 0.77\).
- max: Pegue o par mais necessitado. O par de uma mensagem com ela mesma fica de fora, porque daria divisão por zero.
  Here: 2.
- alpha: Estique tudo por esse fator, e nenhum par fica mais perto do que em \(d_1\).
  Here: \(d_3\) deixa os pares a 2, 3,2 e 5,2.
- all: O menor zoom que afasta todo par pelo menos tanto quanto antes.
  Here: 2.
:::

Agora rode a prova contra um método de verdade. Pegue o single linkage com limite em escala, \(f = 0.5\): junte enquanto os clusters mais próximos estiverem a no máximo metade da maior distância. Em \(d_1\) os três pares estão a 2, o limite é 1, e nada se junta. Em \(d_2\) o limite é 1,3, então \(a\) e \(b\) se juntam.

```python
from itertools import combinations

def F(d, frac=0.5):
    r, C = frac * max(d.values()), [{x} for x in "abc"]
    while True:
        D = {(i, j): min(d["".join(sorted(x + y))]
                         for x in C[i] for y in C[j])
             for i, j in combinations(range(len(C)), 2)}
        if not D or min(D.values()) > r:
            return sorted("".join(sorted(c)) for c in C)
        i, j = min(D, key=D.get)
        C[i] |= C.pop(j)

d1 = {"ab": 2.0, "bc": 2.0, "ac": 2.0}
d2 = {"ab": 1.0, "bc": 1.6, "ac": 2.6}
d3 = {"ab": 2.0, "bc": 3.2, "ac": 5.2}
print(F(d1), F(d2), F(d3))
```

Ele imprime

```
['a', 'b', 'c'] ['ab', 'c'] ['ab', 'c']
```

Esse método é invariante à escala, e de fato \(d_3\) dá o mesmo que \(d_2\). Só que \(d_3\) é uma mudança consistente de \(d_1\), e a resposta mudou. Quem cedeu foi a consistência: esticar a maior distância aumentou o limite, e isso juntou um par que não tinha saído do lugar.
:::

Nenhum dos três pedidos é o vilão. Em conjuntos de três mensagens ou mais, dá para ter quaisquer dois, até com o single linkage puro, escolhendo a regra de parada certa entre as três dele. (Num conjunto de duas, invariância de escala e riqueza já brigam sozinhas.) O terceiro problema lá embaixo pergunta qual regra dá qual par.

::: fold Quem fica com o quê, e duas saídas
Um fato sobre custos, dito sem prova. Com dois grupos ou mais, e mensagens suficientes, um método que escolhe os centros entre as mensagens e minimiza o que elas pagam (a distância, como na k-mediana, ou o quadrado dela, como no k-medoides) falha na consistência em algumas entradas. Já minimizar a soma das distâncias dentro dos clusters, com um número fixo de grupos, mantém a consistência.

O teorema fala de três propriedades exatas, então afrouxar uma delas abre uma porta.

- Um método que recebe \(k\) como entrada nunca vai produzir outro número de grupos, então pedir riqueza pura é pedir demais. O substituto natural é a **\(k\)-riqueza**: pode sair qualquer partição em exatamente \(k\) conjuntos não vazios. Invariância de escala, \(k\)-riqueza e consistência conseguem valer todas ao mesmo tempo.
- Ou afrouxe a consistência. Chame dois clusterings de **compatíveis** se, para todo cluster de um e todo cluster do outro, um está dentro do outro ou os dois não têm nada em comum. Dois cortes do mesmo dendrograma são assim. A **consistência por refinamento** só pede que, depois de uma mudança consistente, o clustering novo seja compatível com o antigo.

Com três mensagens ou mais, o single linkage com limite em escala tem consistência por refinamento, invariância de escala e riqueza. Por que a primeira: os grupos dele são os pedaços ligados por arestas que não passam do limite. Depois de uma mudança consistente, as arestas dentro dos grupos antigos não ficaram mais longas, e as arestas entre eles não ficaram mais curtas. Se o limite não desceu, todo grupo antigo continua conexo, então os grupos antigos só podem ser grudados uns nos outros. Se o limite desceu, nenhuma aresta entre grupos antigos fica abaixo dele, então os grupos antigos só podem se dividir.
:::

Então nenhuma função de clustering é a certa para todo serviço, porque cada uma abre mão de alguma coisa que parece desejável. É o teorema No-Free-Lunch da lição 5 com outra roupa: lá, o aprendiz tinha que trazer conhecimento prévio na forma de uma classe de hipóteses, e aqui quem pede grupos tem que dizer quais propriedades, ou qual custo, quer.

Por isso, antes de escolher um algoritmo, é melhor perguntar à chefe o que ela quer.

::: /guess

## Conserte o bug

Em vez de três gráficos, você leva uma pergunta para ela: do que os setores precisam de verdade? Depois de alguma discussão, a resposta volta em três linhas.

1. Exatamente quatro grupos, um por setor.
2. Nada pode depender de unidade: os scores vão mudar de escala, e ninguém quer os setores embaralhados por causa disso.
3. Grupos apertados. Os setores pagam pelo espalhamento, então o que se julga é o custo k-means total: no máximo 5% acima dos quatro grupos mais baratos que o pessoal de auditoria achou em cada lote, numa busca muito longa. (Essa busca leva a noite toda, e o e-mail não pode esperar.) Se o seu método guarda um log do custo, mostre.

O laboratório roda a sua configuração em cinco lotes novos e confere cada linha em cada lote. Antes de qualquer assinatura, ela também tem que passar em todos os trinta lotes do estoque.

[[lab-act2]]

E então, o que ficou garantido e o que só foi medido? A exigência 2 é um teorema quando o k-means começa em mensagens: multiplique todo score por 10, comece nas *mesmas mensagens*, e toda distância fica 10 vezes maior, então todo centro mais próximo é o mesmo, toda média também fica 10 vezes maior, e a execução faz as mesmas atribuições, passo a passo. A exigência 1 tem uma pegadinha: você pediu \(k = 4\), mas um grupo pode esvaziar pelo caminho e deixar você com três. A exigência 3 não é teorema nenhum. Em cada execução o custo só desce, e os reinícios ficam com a mais barata, o que neste e-mail cai abaixo do teto em todos os trinta lotes com três execuções ou mais. Em outro e-mail pode não cair, como mostra o retângulo esticado. O average linkage nem olha o custo, então nada o segura ali, e ele passou do teto em 5 dos 30.

E ninguém perguntou se os quatro grupos são os quatro tipos. Sem rótulos, nada poderia prometer isso. Custo baixo não é nem a mesma coisa que os grupos que uma pessoa desenharia: nas suas doze mensagens, a divisão mais barata corta as duas linhas no meio.

## Resumindo, e o próximo bug

::: recap
- Um clustering põe cada mensagem em exatamente um grupo. Sem rótulos, nada dá nota a ele até você escolher com o que se importa.
- O linkage junta os clusters mais próximos, e uma regra de parada transforma a árvore em grupos. O single linkage dá os passos curtos primeiro, então segue correntes.
- O custo k-means cobra a distância ao quadrado até a média do grupo. Minimizar esse custo é NP-difícil. O algoritmo k-means nunca o aumenta, e para num ponto fixo que pode estar longe do melhor.
- Nenhuma função de clustering é invariante à escala, rica e consistente ao mesmo tempo. Escolha o método pelo que a tarefa pede.
:::

Os setores ficam felizes por uma semana. Aí o time de dados, louco para ajudar, troca os seus dois scores por uma coisa mais rica: para cada mensagem, a contagem de cada palavra de um dicionário de 50.000 palavras. Cada mensagem agora é um ponto em 50.000 dimensões. Toda distância leva 25.000 vezes mais termos para calcular, as pilhas saem embaralhadas, e a maioria dessas contagens é zero ou repete o que outras já diziam. Dá para espremer cada mensagem num punhado de números sem perder o que torna uma mensagem diferente da outra?

## Ainda com fôlego? Mais dois jeitos de agrupar

O resumo está completo sem estes dois. São duas boas ideias que olham para o problema de outro lugar: uma desenha um grafo e corta, e a outra pega emprestado da teoria da informação.

::: fold Clustering espectral, parte um: cortar um grafo
O custo k-means se importa com uma metade da frase do pessoal da engenharia: mensagens do mesmo grupo devem estar perto. Esta família se importa com a outra metade: mensagens de grupos *diferentes* devem ser distintas.

Ponha as \(m\) mensagens \(x_1, \dots, x_m\) nos vértices de um grafo e dê à aresta entre \(x_r\) e \(x_s\) um peso \(W_{r,s} = s(x_r, x_s)\), a similaridade entre elas (um número de 0 a 1, igual nos dois sentidos, grande quando são parecidas). Os pesos formam uma matriz simétrica \(W \in \mathbb R^{m, m}\), com zeros na diagonal. Uma escolha comum transforma distâncias em similaridades:

::: formula
\[ \part{w}{W_{r,s}} = \part{exp}{\exp} \! \left( - \frac{\part{d}{d(x_r, x_s)^2}}{\part{sig}{\sigma^2}} \right) \]

```python
import math

def weight(p, q, sigma):
    d2 = <<d|(p[0] - q[0])**2 + (p[1] - q[1])**2>>
    return <<exp|math.exp(-d2 / <<sig|sigma**2>>)>>

<<w|print(round(weight((0, 0), (1, 0), 1), 3))>>
<<w|print(round(weight((0, 0), (0, 2), 1), 3))>>
```

```text
0.368
0.018
```

- d: A distância ao quadrado entre as mensagens \(r\) e \(s\).
  Here: 1 entre vizinhas de linha, 4 de um lado a outro do vão.
- sig: \(\sigma\) (sigma) é uma escala de comprimento que você escolhe. Ela diz o que conta como perto.
  Here: \(\sigma = 1\).
- exp: \(\exp(-u) = e^{-u}\) vale 1 quando \(u = 0\) e vai caindo para 0 conforme \(u\) cresce.
  Here: \(e^{-1}\) e \(e^{-4}\).
- w: O peso da aresta.
  Here: 0,368 entre vizinhas de linha, 0,018 atravessando o vão.
- all: Mensagens próximas ganham pesos perto de 1 e as distantes, perto de 0, num ritmo que o \(\sigma\) define.
:::

Agora agrupar é cortar. Aqui está um grafo de sete mensagens: dois triângulos com arestas de peso 1, uma ponte fraca de 0,2 entre eles e um retardatário, o vértice 6, pendurado por 0,15.

[[diagram:graph-cut]]

O **corte** de um agrupamento soma o peso de todas as arestas que saem de um cluster. O **RatioCut** antes divide isso pelo tamanho do cluster:

::: formula
\[ \begin{aligned} \part{cut}{\operatorname{cut}(C_1, \dots, C_k)} &= \sum_{i=1}^k \part{out}{\sum_{r \in C_i,\ s \notin C_i} W_{r,s}} \\ \part{ratio}{\operatorname{RatioCut}(C_1, \dots, C_k)} &= \sum_{i=1}^k \part{per}{\frac{1}{|C_i|}} \sum_{r \in C_i,\ s \notin C_i} W_{r,s} \end{aligned} \]

```python
W = [[0] * 7 for _ in range(7)]
for r, s, w in [(0, 1, 1), (0, 2, 1), (1, 2, 1), (3, 4, 1),
                (3, 5, 1), (4, 5, 1), (2, 3, .2), (5, 6, .15)]:
    W[r][s] = W[s][r] = w

def going_out(C):
    return <<out|sum(W[r][s]
               for r in C for s in range(7) if s not in C)>>

def costs(*groups):
    cut = <<cut|sum(going_out(C) for C in groups)>>
    ratio = <<ratio|sum(going_out(C) <<per|/ len(C)>>
                for C in groups)>>
    return round(cut, 3), round(ratio, 3)

print(costs({6}, {0, 1, 2, 3, 4, 5}))
print(costs({0, 1, 2}, {3, 4, 5, 6}))
```

```text
(0.3, 0.175)
(0.4, 0.117)
```

- out: As arestas com uma ponta \(r\) dentro do cluster e a outra ponta \(s\) fora (\(\notin\) se lê “não está em”).
  Here: saindo de \(\{6\}\), uma aresta de 0,15.
- cut: Some isso em todos os clusters. Toda aresta entre dois clusters é contada dos dois lados, o que não muda comparação nenhuma.
  Here: \(0.15 + 0.15 = 0.3\) para cortar fora o desgarrado, 0,4 para cortar a ponte.
- per: O ingrediente novo: divida pelo tamanho do cluster.
  Here: o retardatário sozinho paga os seus 0,15 inteiros, e os outros seis pagam um sexto.
- ratio: Agora cluster pequeno é cobrado por ser pequeno.
  Here: 0,175 no caso do retardatário, \(0.2/3 + 0.2/4 \approx 0.117\) no da ponte.
- all: O corte é a similaridade que você joga fora. O RatioCut é a similaridade que cada cluster joga fora por membro.
:::

Veja o que faz quem minimiza o corte puro (o **mincut**): ele prefere 0,3 a 0,4, então corta fora o desgarrado, uma mensagem contra seis. Isso é um relatório de ponto fora da curva, e não uma separação por tipos, e o mincut faz isso toda hora, embora tenha uma virtude: com dois clusters, dá para calculá-lo de forma eficiente. O RatioCut escolhe a ponte. Uma busca nos 63 jeitos de dividir sete vértices em dois confirma que essas são as melhores divisões em cada custo. A pegadinha: minimizar o RatioCut é computacionalmente difícil.
:::

::: fold Clustering espectral, parte dois: o laplaciano, duas provas e o algoritmo
A saída para essa dificuldade passa por uma matriz. O **grau** de um vértice é o peso total das arestas dele: \(D_{r,r} = \sum_{s=1}^m W_{r,s}\). A **matriz de graus** \(D\) leva esses números na diagonal e zeros no resto, e o **laplaciano não normalizado** do grafo é \(L = D - W\). (Este \(L\) é uma matriz, e não um risco.) O vértice 6 tem uma aresta só, então \(L_{6,6} = 0.15\) e \(L_{6,5} = -0.15\). Toda linha de \(L\) soma 0.

Por que essa matriz? Dê um número a cada vértice. Cada aresta cujas duas pontas ganharam números diferentes é um desacordo, e paga o peso dela vezes o quadrado da diferença. O laplaciano calcula exatamente essa conta.

**Proposição (o laplaciano mede o desacordo ao longo das arestas).** Para todo vetor \(v \in \mathbb R^m\),

::: formula
\[ \part{quad}{v^\top L v} = \part{half}{\frac12} \sum_{r, s} \part{w}{W_{r,s}} \part{diff}{(v_r - v_s)^2} \]

```python
W = [[0] * 7 for _ in range(7)]
for r, s, w in [(0, 1, 1), (0, 2, 1), (1, 2, 1), (3, 4, 1),
                (3, 5, 1), (4, 5, 1), (2, 3, .2), (5, 6, .15)]:
    W[r][s] = W[s][r] = w
n = range(7)
L = [[(sum(W[r]) if r == s else 0) - W[r][s] for s in n]
     for r in n]

v = [1, 1, 1, 0, 0, 0, 0]
left = <<quad|sum(v[r] * L[r][s] * v[s] for r in n for s in n)>>
right = sum(<<w|W[r][s]>> * <<diff|(v[r] - v[s])**2>>
            for r in n for s in n) <<half|/ 2>>
print(round(left, 3), round(right, 3))
```

```text
0.2 0.2
```

- diff: O quanto discordam os números nas duas pontas de uma aresta. \(v_r\) é o número no vértice \(r\).
  Here: 1 no primeiro triângulo, 0 no resto, então só a ponte discorda.
- w: Com o peso de quão parecidas são as duas mensagens.
  Here: a ponte, 0,2.
- half: A soma passa por cada par ordenado, então encontra cada aresta duas vezes.
  Here: \(\frac12 (0.2 + 0.2)\).
- quad: A mesma conta numa expressão só de matrizes, a forma quadrática de \(L\). \(v^\top\) é \(v\) escrito como linha.
  Here: 0,2.
- all: Pequeno exatamente quando vértices fortemente ligados ganham números quase iguais.
:::

*Prova.* Expanda o quadrado e junte os graus.

::: steps
\(\frac12 \sum_{r,s} W_{r,s}(v_r - v_s)^2 = \frac12 \sum_{r,s} W_{r,s} v_r^2 - \sum_{r,s} W_{r,s} v_r v_s + \frac12 \sum_{r,s} W_{r,s} v_s^2\).

Why: \((v_r - v_s)^2 = v_r^2 - 2 v_r v_s + v_s^2\).

A primeira soma é \(\sum_r D_{r,r} v_r^2\), e a terceira é o mesmo número.

Why: na primeira, some antes em \(s\): \(\sum_s W_{r,s} = D_{r,r}\). Na terceira, \(r\) e \(s\) trocam de papel, e \(W\) é simétrica.

Então o total é \(\sum_r D_{r,r} v_r^2 - \sum_{r,s} v_r W_{r,s} v_s = v^\top D v - v^\top W v = v^\top L v\).

Why: as duas metades fazem um inteiro, \(D\) é diagonal e \(L = D - W\).
:::

\(\blacksquare\)

Saem daí dois fatos. O lado direito é uma soma de termos não negativos, então \(v^\top L v \ge 0\). E \(L \mathbf 1 = 0\) para o vetor só de uns, \(\mathbf 1\), porque toda linha soma 0. Lembre da lição 9b que um vetor não nulo \(u\) com \(L u = \lambda u\), para algum número λ, é um **autovetor**, e que esse número é o **autovalor** dele: então \(\mathbf 1\) é um autovetor com autovalor 0. Nenhum autovalor é negativo, porque \(0 \le u^\top L u = \lambda \|u\|^2\).

Agora transforme um agrupamento em colunas de números, uma por cluster: \(1/\sqrt{|C_j|}\) nos membros do cluster \(j\) e 0 no resto. A conta da coluna do primeiro triângulo dá 0,2 dividido por 3, que é a parte desse triângulo no RatioCut.

**Proposição (o RatioCut como traço).** Seja \(C_1, \dots, C_k\) um clustering dos \(m\) vértices e seja \(H \in \mathbb R^{m, k}\) a matriz com entradas \(H_{i,j} = \mathbb 1[i \in C_j] / \sqrt{|C_j|}\). Então as colunas de \(H\) são ortonormais (cada uma tem comprimento 1, e quaisquer duas têm produto interno 0), e \(\operatorname{RatioCut}(C_1, \dots, C_k) = \operatorname{trace}(H^\top L H)\), em que o **traço** (*trace*) é a soma das entradas da diagonal.

*Prova.* Chame as colunas de \(h_1, \dots, h_k\).

::: steps
Cada coluna tem comprimento 1, e duas colunas diferentes têm produto interno 0.

Why: \(h_j\) tem \(|C_j|\) entradas iguais a \(1/\sqrt{|C_j|}\), então \(\|h_j\|^2 = 1\). Os clusters não se sobrepõem, então duas colunas nunca são diferentes de zero na mesma linha.

\(\operatorname{trace}(H^\top L H) = \sum_{j=1}^k h_j^\top L h_j\).

Why: a entrada \((j, j)\) da diagonal de \(H^\top L H\) é a coluna \(j\), vezes \(L\), vezes a coluna \(j\).

Na identidade com \(v = h_j\), uma aresta com as duas pontas dentro de \(C_j\), ou as duas fora, não custa nada. Um par ordenado com uma ponta dentro e outra fora tem \((v_r - v_s)^2 = 1/|C_j|\).

Why: as duas entradas são iguais no primeiro caso, e no segundo diferem em \(1/\sqrt{|C_j|}\).

Então \(h_j^\top L h_j = \frac{1}{|C_j|} \sum_{r \in C_j,\ s \notin C_j} W_{r,s}\), e somando em \(j\) sai o RatioCut.

Why: cada aresta que sai de \(C_j\) aparece como dois pares ordenados, o que cancela o \(\frac12\).
:::

\(\blacksquare\)

Portanto, minimizar o RatioCut é minimizar \(\operatorname{trace}(H^\top L H)\) entre as matrizes de colunas ortonormais cujas entradas são 0 ou \(1/\sqrt{|C_j|}\). É essa última condição que torna a busca difícil. A **relaxação** joga a condição fora e aceita quaisquer colunas ortonormais. O problema mais fácil tem uma resposta limpa, que se prova mais para a frente: pegue os autovetores de \(L\) com os \(k\) menores autovalores. Eles são números, e não um agrupamento, então um passo a mais transforma a linha de cada vértice num ponto de \(\mathbb R^k\) e deixa o k-means agrupar os pontos.

```
ClusteringEspectralNãoNormalizado(W ∈ R^{m,m}, k):
  L ← D − W, com D a matriz diagonal das somas das linhas de W
  U ← a matriz m × k dos autovetores de L
      com os k menores autovalores
  v_1, ..., v_m ← as linhas de U
  rode o k-means em v_1, ..., v_m
  return os clusters, com o vértice r no cluster de v_r
```

E por que essas linhas seriam fáceis de agrupar? No caso ideal, em que os clusters não se tocam e cada um é uma peça só (é conexo), elas caem num ponto por cluster.

**Proposição (pedaços separados saem de graça).** Suponha que nenhuma aresta ligue dois clusters diferentes: \(W_{r,s} = 0\) sempre que \(r\) e \(s\) estão em clusters distintos. Então \(\operatorname{trace}(H^\top L H) = 0\), o menor valor que uma matriz de colunas ortonormais alcança, e toda coluna \(h_j\) é um autovetor de \(L\) com autovalor 0.

*Prova.* O RatioCut só soma pesos entre clusters, todos 0, então o traço é 0 pela última proposição. Para quaisquer colunas ortonormais, o traço é uma soma de formas quadráticas, cada uma pelo menos 0, então nada fica abaixo disso. E \(h_j^\top L h_j = 0\) quer dizer que todo termo \(W_{r,s}(h_{r,j} - h_{s,j})^2\) da identidade é 0: onde \(W_{r,s} > 0\), vale \(h_{r,j} = h_{s,j}\). Como \((L h_j)_r = D_{r,r} h_{r,j} - \sum_s W_{r,s} h_{s,j} = \sum_s W_{r,s}(h_{r,j} - h_{s,j})\), toda entrada de \(L h_j\) é 0. \(\blacksquare\)

Com arestas fracas entre os pedaços, como a nossa ponte, o segundo menor autovetor já não é uma indicadora limpa, mas aqui os sinais dele ainda dão a divisão. Umas poucas linhas de iteração de potência mostram isso: multiplique várias vezes por \(cI - L\), em que \(I\) é a matriz identidade e \(c = 5\) é grande o bastante para transformar os menores autovalores de \(L\) nos maiores, tirando a cada vez a parte na direção de \(\mathbf 1\), que senão ganharia.

```python
import math

W = [[0] * 7 for _ in range(7)]
for r, s, w in [(0, 1, 1), (0, 2, 1), (1, 2, 1), (3, 4, 1),
                (3, 5, 1), (4, 5, 1), (2, 3, .2), (5, 6, .15)]:
    W[r][s] = W[s][r] = w
deg = [sum(row) for row in W]
v = [math.sin(r + 1) for r in range(7)]
for _ in range(3000):
    Lv = [deg[r] * v[r] - sum(W[r][s] * v[s] for s in range(7))
          for r in range(7)]
    v = [5 * v[r] - Lv[r] for r in range(7)]
    v = [x - sum(v) / 7 for x in v]
    v = [x / math.sqrt(sum(y * y for y in v)) for x in v]
print([round(x, 2) for x in v])
```

Ele imprime

```
[0.42, 0.42, 0.38, -0.18, -0.22, -0.24, -0.6]
```

O primeiro triângulo é positivo e todo o resto é negativo: a ponte foi cortada, e o retardatário continua onde está pendurado. (Trocar todos os sinais descreveria a mesma divisão.)

A conta: montar \(W\) leva \(O(m^2 n)\) de tempo e \(O(m^2)\) de espaço, uma decomposição completa em autovetores leva \(O(m^3)\) de tempo, e o k-means em \(m\) linhas de tamanho \(k\) leva depois \(O(mk^2)\) por iteração. Na prática, o que limita o método é a memória \(m^2\).
:::

::: fold O gargalo de informação: esqueça a mensagem, guarde as palavras
Trate cada mensagem como um **saco de palavras** (*bag of words*), o conjunto das palavras que estão nela. Aqui vão quatro (as palavras ficam em inglês, como no código: *news* é notícia, *unsubscribe* é cancelar a inscrição, *invoice* é fatura, *pay* é pagar e *due* é vencimento):

| mensagem | palavras |
|---|---|
| \(n_1\) | news, unsubscribe |
| \(n_2\) | news, unsubscribe, link |
| \(i_1\) | invoice, pay |
| \(i_2\) | invoice, pay, due |

Sorteie uma mensagem \(x\) de maneira uniforme e depois uma palavra \(y\) dela, também de maneira uniforme. Um clustering é uma terceira variável aleatória \(C\), o cluster de \(x\). Ela mesma pode ser aleatória: o método escolhe as probabilidades \(p(C \mid x)\).

Para dar nota, a gente precisa dizer o quanto uma quantidade aleatória conta sobre outra. Se \(C\) é o tipo da mensagem, com dois tipos igualmente prováveis, saber a mensagem resolve \(C\): vale uma pergunta de sim ou não, 1 bit. Se \(C\) fosse uma moeda jogada, a mensagem não contaria nada, 0 bit. Essa medida é a **informação mútua**:

::: formula
\[ \part{info}{I(a; b)} = \part{sum}{\sum_{\alpha} \sum_{\beta}} \part{joint}{p(\alpha, \beta)} \part{log}{\log_2} \part{ratio}{\frac{p(\alpha, \beta)}{\part{alone}{p(\alpha) \, p(\beta)}}} \]

```python
from math import log2

kind = {"n1": "news", "n2": "news", "i1": "bill", "i2": "bill"}
joint = {(x, c): 1 / 4 for x, c in kind.items()}
p_x = {x: 1 / 4 for x in kind}
p_c = {"news": 1 / 2, "bill": 1 / 2}
<<info|I>> = <<sum|sum(
    <<joint|p>> * <<log|log2>>(<<ratio|p / <<alone|(p_x[x] * p_c[c])>>>>)
    for (x, c), p in joint.items())>>
print(I)
```

```text
1.0
```

- joint: A chance de \(a\) assumir o valor \(\alpha\) e \(b\) o valor \(\beta\) ao mesmo tempo.
  Here: \(a\) é a mensagem e \(b\) o tipo dela, então \(p(n_1, \text{news}) = 1/4\).
- alone: Quanto seria essa chance se os dois não tivessem nada a ver um com o outro.
  Here: \(1/4 \times 1/2 = 1/8\).
- ratio: Quantas vezes mais eles de fato aparecem juntos. Razão 1 quer dizer “nenhuma ligação”.
  Here: 2.
- log: Na base 2, então a unidade é o **bit**, como na entropia da lição 18. \(\log_2 1 = 0\).
  Here: \(\log_2 2 = 1\).
- sum: Faça a média sobre cada par de valores. Par que nunca acontece conta 0.
  Here: quatro pares, cada um \(1/4 \times 1\). (O código só lista os que acontecem.)
- info: A informação mútua.
  Here: 1 bit.
- all: Quantos bits saber uma variável conta, em média, sobre a outra.
:::

Um bom agrupamento esquece qual era a mensagem (agrupar é isso) e se lembra de quais eram as palavras. Um cluster só para tudo esquece tudo e não diz nada sobre as palavras. Um cluster por mensagem lembra tudo e não comprime nada. O **gargalo de informação** (*information bottleneck*) equilibra os dois com um número \(\beta > 0\) que você escolhe (não é o \(\beta\) da soma lá em cima):

::: formula
\[ \part{min}{\min_{p(C \mid x)}} \; \part{forget}{I(x; C)} - \part{beta}{\beta} \, \part{keep}{I(C; y)} \]

```python
from math import log2
from collections import Counter

docs = [["news", "unsubscribe"], ["news", "unsubscribe", "link"],
        ["invoice", "pay"], ["invoice", "pay", "due"]]

def mi(joint):
    pa, pb = Counter(), Counter()
    for (a, b), p in joint.items():
        pa[a] += p
        pb[b] += p
    return sum(p * log2(p / (pa[a] * pb[b]))
               for (a, b), p in joint.items())

beta = 2
<<min|for C in ("0000", "0011", "0101", "0123"):>>
    xc, cy = Counter(), Counter()
    for x, words in enumerate(docs):
        xc[x, C[x]] += 1 / 4
        for w in words:
            cy[C[x], w] += 1 / 4 / len(words)
    i_xc = <<forget|abs(round(mi(xc), 3))>>
    i_cy = <<keep|abs(round(mi(cy), 3))>>
    print(C, i_xc, i_cy, round(i_xc - <<beta|beta>> * i_cy, 3))
```

```text
0000 0.0 0.0 0.0
0011 1.0 1.0 -1.0
0101 1.0 0.191 0.618
0123 2.0 1.191 -0.382
```

- forget: O quanto o cluster ainda conta sobre *qual* era a mensagem. Pequeno é bom: compressão.
  Here: 0 bit com um clusterzão só, 2 bits quando cada mensagem fica sozinha.
- keep: O quanto o cluster conta sobre as palavras. Grande é bom: relevância.
  Here: os dois tipos guardam 1 bit.
- beta: Quantos bits de compressão você paga por um bit de relevância.
  Here: 2.
- min: Escolha a atribuição com o menor total. O método de verdade procura entre todas as probabilidades \(p(C \mid x)\). O código só compara quatro atribuições duras, em que cada mensagem vai com certeza para um cluster: os quatro dígitos dizem qual.
  Here: os dois tipos, `0011`, ganham com \(-1\).
- all: Esqueça o máximo que puder sobre a mensagem, guardando o máximo que puder sobre as palavras.
:::

[[diagram:bottleneck]]

E mais uma vez quem decide é um número que alguém tem que escolher. Entre essas quatro, os tipos ganham com \(\beta = 2\). A partir de \(\beta = 1/0.191 \approx 5.2\), cada mensagem sozinha ganha deles, e abaixo de \(\beta = 1\) quem ganha é o clusterzão único. A ideia estende uma outra, antiga, da estatística, a **estatística suficiente mínima**: um resumo que guarda tudo o que importa para a pergunta e mais nada. Ninguém tem um jeito rápido de fazer essa minimização exatamente no caso geral. As receitas práticas vão alternando um passo e outro, um pouco como o algoritmo EM, que vem mais para a frente, e a gente não vai construir nenhuma.
:::

## Onde o pessoal escorrega

**“O k-means acha o melhor clustering.”** Não: ele acha um ponto fixo de dois passos que se alternam. Os reinícios ajudam, mas não certificam nada sobre o melhor.

**“Se no gráfico parece certo, o método está certo.”** Não: parecer certo neste lote não promete nada sobre o próximo. O average linkage acertou mais de 95 das 100 mensagens dos quatro tipos em 25 de 30 lotes de ensaio, e mesmo assim passou do teto de custo dos setores em 5 dos 30 do estoque do laboratório.

**“Single linkage é a escolha natural: o que está perto fica junto.”** O que está perto fica junto mesmo, e é aí que mora o problema: uma corrente de mensagens próximas, como as faturas esquisitas, pode grudar dois tipos num só. No e-mail do laboratório, quando se pediram quatro grupos, o single linkage pôs mais da metade de todas as mensagens num grupo só em 25 de 30 lotes de ensaio.

**“Tem que existir um clustering correto, a gente é que ainda não achou o algoritmo.”** Não: sem rótulos, nem conhecer o e-mail perfeitamente aponta um agrupamento só, e nenhum método consegue ter, todas juntas, nem três propriedades razoáveis.

## Teste o que ficou

Responda cada uma no papel, com os motivos, antes de abrir a resposta.

1. Três mensagens estão num score só, em 0, 2 e 10. Você roda o k-means com \(k = 2\), mas começa os centros em 20 e 30. Siga a execução, deixando o centro de um cluster vazio onde estava. Onde ela para, e com que custo? Qual é o melhor custo k-means aqui? A proposição de que o k-means nunca aumenta o custo sobrevive ao cluster vazio, e que linha da prova dela precisa tratar o cluster vazio com cuidado?

::: fold Confira a sua resposta da pergunta 1
Toda mensagem está mais perto do 20, então o cluster 2 fica vazio. O custo de atribuição é \(400 + 324 + 100 = 824\). O centro do cluster 1 vai para a média, 4, e o outro fica em 30. Agora as três estão mais perto de 4 que de 30, nada muda, e o algoritmo para com custo \(16 + 4 + 36 = 56\). O melhor é \(\{0, 2\}, \{10\}\), custo 2.

A proposição continua valendo. A linha que pede cuidado é a última. A desigualdade da esquerda só usa que “um mínimo é no máximo qualquer valor”. Na da direita, a prova lê o centro antigo como a média do cluster antigo, e um cluster vazio não tem média. Ele também não tem mensagens, então soma 0 nos dois lados, seja qual for o centro que manteve.
:::

2. Na prova da impossibilidade, \(d_1\) foi escolhido para deixar cada mensagem sozinha. Suponha que, em vez disso, \(F(\mathcal X, d_1)\) tivesse um cluster \(\{x, y\}\). O que \(d_3 = \alpha d_2\) teria que satisfazer para esse par, e por que o passo 2 já não consegue prometer isso? E onde a prova usa que as dissimilaridades entre mensagens distintas são positivas?

::: fold Confira a sua resposta da pergunta 2
Uma mudança consistente não pode afastar os membros de um cluster, então seria preciso \(d_3(x, y) \le d_1(x, y)\). O passo 2 escolheu \(\alpha\) para ter \(d_3 \ge d_1\) em cada par, então esse par precisaria de igualdade exata, que nada garante. Um único fator \(\alpha\) tem que servir para cada um dos pares: tem que ser pequeno o bastante para o par de dentro do cluster e grande o bastante para os pares entre clusters, e pode não existir um número assim. Com todo mundo sozinho, não há par dentro de cluster para se preocupar.

A positividade é usada no passo 2: \(\alpha = \max d_1 / d_2\) divide por \(d_2(x, y)\). Se algum par tivesse \(d_2(x, y) = 0 < d_1(x, y)\), nenhum fator conseguiria esticá-lo o suficiente.
:::

3. Quatro vértices num caminho, 0 – 1 – 2 – 3, com pesos \(W_{0,1} = 0.3\), \(W_{1,2} = 0.35\), \(W_{2,3} = 1\). (Esta precisa dos dois quadros que abrem sobre clustering espectral.) Calcule o corte e o RatioCut das três divisões que cortam uma aresta. Qual o mincut escolhe, e qual o RatioCut? Para a vencedora do RatioCut, escreva \(H\) e confira o traço.

::: fold Confira a sua resposta da pergunta 3
| divisão | corte | RatioCut |
|---|---|---|
| \(\{0\}\), \(\{1, 2, 3\}\) | 0,6 | \(0.3 + 0.3/3 = 0.4\) |
| \(\{0, 1\}\), \(\{2, 3\}\) | 0,7 | \(0.35/2 + 0.35/2 = 0.35\) |
| \(\{0, 1, 2\}\), \(\{3\}\) | 2 | \(1/3 + 1 \approx 1.333\) |

O mincut deixa o \(\{0\}\) sozinho. O RatioCut fica com a divisão do meio. Nela, \(H\) tem as colunas \((1, 1, 0, 0)/\sqrt 2\) e \((0, 0, 1, 1)/\sqrt 2\). Cada coluna tem uma aresta em desacordo, de peso 0,35 e diferença ao quadrado \(1/2\), então cada forma quadrática dá 0,175 e o traço dá 0,35. (Se você contou cada aresta cortada uma vez só, os seus cortes são 0,3, 0,35 e 1, com o mesmo vencedor.)
:::

## Problemas

Três para quebrar a cabeça. Abra a dica antes de abrir a solução.

**Problema 1 (o k-means pode parar onde não há mínimo local).** Pegue mensagens em 1, 2, 3 e 4 num score só, \(k = 2\), centros iniciais em 2 e 4, empate vai para o primeiro centro. Rode o k-means até o fim. Depois mostre que o ponto onde ele para não é um mínimo local do custo visto como função dos dois centros: ache centros arbitrariamente próximos dos finais com custo estritamente menor.

::: fold Dicas para o problema 1
Primeiro: que centro a mensagem 3 escolhe, e quais são os centros novos?

Segundo: olhe para \(f(\mu_1, \mu_2) = \sum_x \min_j (x - \mu_j)^2\). O que acontece com o termo da mensagem 3 se \(\mu_2\) chegar um pouquinho mais perto dela?
:::

::: fold Solução do problema 1
As mensagens 1 e 2 escolhem o centro 2. A mensagem 3 está a 1 dos dois, um empate, então escolhe o primeiro. A mensagem 4 escolhe o 4. As médias são 2 e 4 de novo: um ponto fixo, com custo \(1 + 0 + 1 + 0 = 2\).

Agora tome \(\mu_1 = 2\) e \(\mu_2 = 4 - \delta\) com \(0 < \delta < 1\). A mensagem 3 passa para o \(\mu_2\), e \(f = 1 + 0 + (1 - \delta)^2 + \delta^2 = 2 - 2\delta + 2\delta^2 < 2\). Então existem centros mais baratos tão perto quanto você quiser. (O agrupamento \(\{1, 2\}, \{3, 4\}\) custa só 1.)
:::

**Problema 2 (uma 2-aproximação rápida para o cluster mais largo).** Suponha que \(d\) satisfaça a desigualdade triangular, \(d(x, z) \le d(x, y) + d(y, z)\). O custo **k-diâmetro** de um clustering é \(\max_j \operatorname{diam}(C_j)\), em que \(\operatorname{diam}(C_j) = \max_{x, x' \in C_j} d(x, x')\), e 0 com menos de duas mensagens. Minimizar esse custo é NP-difícil. O método **o mais longe primeiro** (*farthest-first*) toma uma mensagem qualquer como \(\mu_1\), depois, para \(j = 2, \dots, k\), toma como \(\mu_j\) uma mensagem o mais longe possível do centro escolhido mais próximo dela, e põe cada mensagem com o centro mais próximo. Prove que o custo dele é no máximo o dobro do menor possível.

::: fold Dicas para o problema 2
Primeiro: imagine escolher mais um centro, \(\mu_{k+1}\), e seja \(r\) a distância dele até o mais próximo dos outros. A que distância do seu centro uma mensagem pode estar?

Segundo: a que distância uns dos outros estão os \(k + 1\) pontos escolhidos? E os clusters são só \(k\).
:::

::: fold Solução do problema 2
Se há no máximo \(k\) mensagens, o melhor custo é 0, e o método também chega a 0. Senão, seja \(\mu_{k+1}\) o próximo centro que ele escolheria, a distância \(r\) do escolhido mais próximo. Essa era a mensagem mais distante, então toda mensagem está a no máximo \(r\) do seu centro. Pela desigualdade triangular, duas mensagens do mesmo cluster estão a no máximo \(2r\) uma da outra.

Do outro lado, \(\mu_1, \dots, \mu_{k+1}\) estão, dois a dois, a pelo menos \(r\) de distância: cada um era o mais longe quando foi escolhido, e a distância até o centro escolhido mais próximo só diminui conforme entram centros. Qualquer clustering em \(k\) grupos põe dois desses \(k + 1\) pontos juntos (princípio da casa dos pombos), então o custo dele é pelo menos \(r\). Logo o método custa no máximo \(2r\), que é no máximo o dobro do melhor.
:::

**Problema 3 (single linkage com três regras de parada).** Para o single linkage com (a) um número fixo de clusters \(k \ge 1\) e (b) um limite fixo de distância \(r > 0\), descubra quais valem entre invariância de escala, riqueza e consistência, com provas ou contraexemplos. Depois (c) mostre que, para cada par das três propriedades, existe uma regra de parada com que o single linkage tem as duas, em conjuntos de pelo menos três mensagens.

::: fold Dicas para o problema 3
Primeiro: mudar a escala de todas as distâncias não altera nenhuma comparação entre duas delas. Que regra compara uma distância com algo que não muda de escala?

Segundo: para a consistência em (a), use a proposição sobre Kruskal. Que arestas vêm antes de todas as arestas entre dois clusters?

Terceiro: em (c) você já tem duas regras. Teste a riqueza na terceira, com um grupo só contendo tudo.
:::

::: fold Solução do problema 3
**(a) \(k\) fixo.** A invariância de escala vale: multiplicar todas as distâncias por \(\alpha\) mantém a ordem delas, então as junções são as mesmas. A riqueza falha: sempre há \(\min(k, |\mathcal X|)\) clusters. A consistência vale. Desempate por uma ordem fixa das arestas. Os clusters são o que as primeiras \(m - k\) arestas guardadas pelo Kruskal ligam, e toda aresta entre dois clusters vem depois de todas elas (uma que viesse antes teria sido guardada, juntando os clusters). Uma mudança consistente só encurta arestas dentro dos clusters e só alonga arestas entre eles, então essas \(m - k\) arestas continuam vindo antes de toda aresta entre clusters. Elas bastam para ligar cada cluster, logo os clusters são os mesmos.

**(b) \(r\) fixo.** Os clusters são os pedaços conexos do grafo que tem uma aresta onde \(d(x, y) \le r\). A consistência vale: os caminhos dentro de um cluster continuam com passos de no máximo \(r\), e as arestas entre clusters continuam acima de \(r\). A riqueza vale: ponha \(r/2\) dentro dos grupos desejados e \(2r\) entre eles. A invariância de escala falha: duas mensagens a distância \(r\) formam um cluster, e depois de dobrar, dois.

**(c)** Invariância de escala e consistência: (a). Riqueza e consistência: (b). Invariância de escala e riqueza: o limite em escala \(f \max d\) com \(0 < f < 1\). Ele é invariante à escala porque o limite estica junto com os dados. Para a riqueza com dois ou mais grupos desejados, ponha \(f/2\) dentro dos grupos e 1 entre eles. Para um grupo único, faça as distâncias de uma mensagem até todas as outras valerem \(f/2\) e todas as demais distâncias valerem 1, o que precisa de pelo menos três mensagens. (Essa regra não é consistente: com \(f = 0.5\), o exemplo de três mensagens logo abaixo do teorema mostra isso.)
:::
