# Aprendizabilidade multiclasse

## Trezentas pastas

Mal arquivaram o certificado, o pessoal de produto entrou na sala. O filtro não vai mais responder spam ou ok: vai arquivar cada mensagem numa de **300 pastas**: faturas, boletins, viagens, recibos, uma para cada projeto, e spam. É o filtro de quatro pastas da [lição 17a](../../17a-multiclass/3-page/3-page.html) já crescido, com uma lista de pesos por pasta, e cada mensagem é descrita por 30 números.

Funciona. Aí a revisão de lançamento pergunta: “De quantas mensagens rotuladas ele precisa, e com que segurança dá para afirmar isso?”

Você vai atrás do teorema da [lição 28](../../28-fundamental-theorem-proof/3-page/3-page.html), em que a quantidade de rótulos que uma classe precisa cresce com a dimensão VC dela. Então relê a definição: um conjunto conta quando a classe consegue rotular o conjunto *de todas as maneiras possíveis*, com dois rótulos. O seu filtro diz “pasta 17” ou “pasta 243”. A dimensão VC nem está definida para ele.

**O que entra no lugar da fragmentação quando existem centenas de respostas?**

## Duas pastas por mensagem

Vamos encolher a sala de correio até caber na sua mão. O serviço de score da [lição 6a](../../06a-vc-dimension/3-page/3-page.html) agora devolve um **score de urgência** entre 0 e 1, e há três pastas: baixa, normal, urgente. Uma regra escolhe dois **pontos de corte**, \(t_1 \le t_2\). A mensagem é baixa quando o score é no máximo \(t_1\), urgente quando passa de \(t_2\), e normal no meio. A gente vai chamar essas regras de **níveis de urgência**.

Pegue duas mensagens, com scores 0,3 e 0,7. Por analogia com spam ou ok, você pediria todos os jeitos de arquivar as duas: \(3 \times 3 = 9\). Essas regras nunca vão dar conta, porque um score maior nunca vai para uma pasta mais baixa. Com \(k\) pastas e um conjunto \(C\) de mensagens, há \(k^{|C|}\) arquivamentos (\(|C|\) conta as mensagens), e quase nenhuma classe sensata consegue todos.

Então peça menos. Para cada mensagem, você escolhe só **duas** pastas, uma primeira opção e uma segunda. Aí as regras têm que produzir **toda combinação**: qualquer mensagem pode receber a primeira ou a segunda opção, não importa o que as outras recebam. Em cada mensagem volta a ser uma pergunta de sim ou não.

Sua vez. Que duas pastas você escolheria para cada uma?

[[lab]]

Repare que escolher as pastas fazia parte do jogo: a classe fica com os pares que mais a favorecem, e aí não tem desculpa para ela.

## A dimensão de Natarajan

Hora de pôr o jogo no papel. As pastas agora são os números \([k] = \{1, 2, \dots, k\}\), então \(k\) é quantas existem. Uma regra é uma função \(h: \mathcal X \to [k]\): entra uma mensagem de \(\mathcal X\), sai um número de pasta. Todas essas funções juntas se escrevem \([k]^{\mathcal X}\), e \(\mathcal H \subseteq [k]^{\mathcal X}\) diz que a sua classe \(\mathcal H\) é um punhado delas.

**Definição (fragmentação, muitos rótulos).** Um conjunto finito de mensagens \(C \subseteq \mathcal X\) é **fragmentado** por \(\mathcal H \subseteq [k]^{\mathcal X}\) se existem duas funções \(f_0, f_1: C \to [k]\) (a sua primeira e a sua segunda opção para cada mensagem), com \(f_0(x) \ne f_1(x)\) para todo \(x \in C\), tais que, para todo subconjunto \(B \subseteq C\), alguma regra \(h \in \mathcal H\) satisfaz

::: formula
\[ \part{all}{h(x) = \begin{cases} \part{first}{f_0(x)} & \text{se } \part{inb}{x \in B}, \\ \part{second}{f_1(x)} & \text{se } \part{out}{x \in C \setminus B}. \end{cases}} \]

```python
from itertools import combinations_with_replacement, product

C = [0.3, 0.7]                    # your two messages
cuts = combinations_with_replacement([0, 0.5, 1], 3)
H = [tuple(1 + sum(x > t for t in c) for x in C) for c in cuts]
f0, f1 = [1, 3], [2, 4]           # two folders per message
found = []
for in_B in product([True, False], repeat=2):
    mix = tuple(<<first|f0[i]>> <<inb|if in_B[i]>>
                <<out|else>> <<second|f1[i]>> for i in range(2))
    found.append(<<all|mix in H>>)
print(found)
```

```text
[True, True, True, True]
```

- first: A primeira opção para a mensagem \(x\).
  Here: níveis de urgência de novo, agora com uma quarta pasta, “crítica”. Primeiras opções: pasta 1 para 0,3, pasta 3 para 0,7.
- second: A segunda opção, sempre uma pasta diferente.
  Here: pasta 2 para 0,3, pasta 4 para 0,7.
- inb: \(B\) é o conjunto das mensagens que recebem a primeira opção. É só um nome para uma combinação.
  Here: \(B = \{0.3\}\) pede a pasta 1 em 0,3 e a pasta 4 em 0,7.
- out: \(C \setminus B\), “\(C\) menos \(B\)”, são as outras mensagens de \(C\).
  Here: com esse \(B\), a mensagem de score 0,7.
- all: **Uma regra da classe produz exatamente esta combinação.** E todo \(B\) precisa de uma.
  Here: quatro subconjuntos, e cada um tem a sua regra.
:::

**Definição (dimensão de Natarajan).** A **dimensão de Natarajan** de \(\mathcal H\), escrita \(\mathrm{Ndim}(\mathcal H)\), é o maior tamanho de um conjunto \(C \subseteq \mathcal X\) que \(\mathcal H\) fragmenta nesse sentido, e é \(\infty\) se existem conjuntos fragmentados de todo tamanho finito.

Natarajan apresentou essa dimensão em 1989. Em palavras simples: **o maior número de mensagens em que a classe consegue produzir toda combinação de duas pastas, com as pastas que você escolher.**

Para os níveis de urgência com \(k\) pastas, ela é \(k - 1\).

E com duas pastas? As duas opções têm que ser os dois rótulos, então “toda combinação” vira “toda rotulagem”. **Com dois rótulos, a dimensão de Natarajan é a dimensão VC.** Nada do que você já tinha foi jogado fora.

::: fold Níveis de urgência: por que é exatamente k − 1
[[diagram:two-choices]]

**Proposição (níveis de urgência).** Para \(k \ge 2\) pastas de urgência em scores em \([0, 1]\), \(\mathrm{Ndim} = k - 1\).

A classe é \(\{h_{\mathbf t}\}\), sobre todos os pontos de corte \(t_1 \le \dots \le t_{k-1}\), com

::: formula
\[ \part{h}{h_{\mathbf t}(x)} = \part{one}{1} + \part{count}{\left|\part{set}{\{ j \in [k-1] : \part{above}{x > t_j} \}}\right|} \]

```python
t, x = [0.5, 1.0], 0.7
above = [j for j, tj in enumerate(t, 1) if <<above|x > tj>>]
<<h|folder>> = <<one|1>> + <<count|len(<<set|above>>)>>
print(folder)
```

```text
2
```

- above: O score está acima deste ponto de corte?
  Here: \(0.7 > 0.5\) sim, \(0.7 > 1.0\) não.
- set: Todos os pontos de corte que o score ultrapassa (os dois-pontos se leem “tais que”).
  Here: \(\{1\}\).
- count: As barras contam quantos são.
  Here: 1.
- one: Não passar de ponto de corte nenhum quer dizer pasta 1.
  Here: \(1 + 1 = 2\).
- h: A pasta da mensagem \(x\).
  Here: 2, normal.
- all: **A pasta de uma mensagem é um a mais que o número de pontos de corte abaixo do score dela.**
  Here: pasta 2.
:::

*Prova.* Cota inferior: tome scores \(0 < c_1 < \dots < c_{k-1}\) e as opções \(f_0(c_i) = i\), \(f_1(c_i) = i + 1\). Qualquer combinação dá a \(c_i\) uma pasta em \(\{i, i+1\}\), então as pastas nunca descem quando o score sobe: a mensagem \(i\) recebe no máximo \(i + 1\), e a mensagem \(i + 1\), pelo menos \(i + 1\). E todo arquivamento não decrescente \(\ell_1 \le \dots \le \ell_r\) de scores \(c_1 < \dots < c_r\) é algum nível de urgência: ponha o ponto de corte \(t_j\) no maior score cuja pasta é no máximo \(j\), ou em 0, abaixo de todos os scores, se não houver nenhum. Um score \(c_i\) com pasta \(\ell_i\) fica então acima exatamente dos pontos de corte \(t_1, \dots, t_{\ell_i - 1}\) (para \(j < \ell_i\), o score em \(t_j\) tem pasta menor, logo é mais baixo; para \(j \ge \ell_i\), \(t_j\) está em \(c_i\) ou acima), e a fórmula dá \(1 + (\ell_i - 1) = \ell_i\). Então um conjunto de \(k - 1\) mensagens é fragmentado.

Cota superior: suponha que \(r\) scores \(c_1 < \dots < c_r\) sejam fragmentados, e chame as duas opções da mensagem \(i\) de \(\mathrm{lo}_i < \mathrm{hi}_i\). Para cada \(i < r\), a combinação que pega \(\mathrm{hi}_i\) em \(c_i\) e \(\mathrm{lo}_{i+1}\) em \(c_{i+1}\) é obtida por algum nível de urgência, que nunca arquiva um score maior mais baixo, então \(\mathrm{hi}_i \le \mathrm{lo}_{i+1}\). Encadeando, \(1 \le \mathrm{lo}_1 < \mathrm{hi}_1 \le \mathrm{lo}_2 < \dots < \mathrm{hi}_r\), que são \(r\) passos estritos, logo \(\mathrm{hi}_r \ge r + 1\). Como \(\mathrm{hi}_r \le k\), temos \(r \le k - 1\). \(\blacksquare\)

Com \(k = 2\) pastas, os níveis de urgência são os limiares da lição 6a, cuja dimensão VC é 1. Para mostrar que uma dimensão é pelo menos \(r\), você precisa de um conjunto de \(r\) mensagens e de uma boa escolha de pares. Para mostrar que ela não passa de \(r\), tem que derrotar todo conjunto de \(r + 1\) mensagens e toda escolha.

Um verificador por força bruta concorda para duas, três e quatro pastas. Ele guarda cada regra como a tupla das pastas que ela dá a cinco scores, testa todo conjunto \(C\) e todo par não ordenado de pastas por mensagem (trocar as duas opções só muda o nome de \(B\)) e testa todas as combinações:

```python
from itertools import combinations, product

def shatters(H, C, k):
    H_C = {tuple(h[x] for x in C) for h in H}
    pairs = list(combinations(range(1, k + 1), 2))
    return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                   for B in product([0, 1], repeat=len(C)))
               for fs in product(pairs, repeat=len(C)))

def ndim(H, X, k):
    sizes = range(len(X) + 1)
    return max(r for r in sizes if any(
        shatters(H, C, k) for C in combinations(X, r)))

def levels(n, k):
    return [h for h in product(range(1, k + 1), repeat=n)
            if list(h) == sorted(h)]

print([ndim(levels(5, k), range(5), k) for k in (2, 3, 4)])
```

Ele imprime `[1, 2, 3]`.
:::

::: fold Dois rótulos: a prova e uma conferência em 300 classes aleatórias
**Proposição (dois rótulos).** Se \(k = 2\), então \(\mathrm{Ndim}(\mathcal H) = \mathrm{VCdim}(\mathcal H)\).

*Prova.* Com só dois rótulos, \(f_0(x) \ne f_1(x)\) quer dizer que \(\{f_0(x), f_1(x)\}\) é o conjunto inteiro de rótulos em todo ponto. Então as combinações são exatamente todas as \(2^{|C|}\) rotulagens de \(C\), e um conjunto fragmentado no sentido novo é fragmentado no sentido da lição 6a. No outro sentido, se \(\mathcal H\) fragmenta \(C\) no sentido da lição 6a, tome \(f_0\) constante no primeiro rótulo e \(f_1\) constante no segundo. As duas noções de fragmentação coincidem, então os maiores conjuntos fragmentados também. \(\blacksquare\)

No código, \(\mathcal H_C\) é a **restrição** da lição 6a da classe a \(C = \{c_1, \dots, c_r\}\), a lista das respostas diferentes que ela dá ali:

\[ \mathcal H_C = \{ (h(c_1), \dots, h(c_r)) : h \in \mathcal H \}. \]
Tip: Uma lista de respostas por regra, nas mensagens de C, com as repetidas contadas uma vez só.

```python
import random
from itertools import combinations, product

def shatters(H, C, k):
    H_C = {tuple(h[x] for x in C) for h in H}
    pairs = list(combinations(range(1, k + 1), 2))
    return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                   for B in product([0, 1], repeat=len(C)))
               for fs in product(pairs, repeat=len(C)))

def vc_shatters(H, C):
    return len({tuple(h[x] for x in C) for h in H}) == 2 ** len(C)

rng, every = random.Random(1), list(product([1, 2], repeat=4))
sets = [C for r in range(5) for C in combinations(range(4), r)]
classes = [rng.sample(every, rng.randint(1, 16))
           for _ in range(300)]
print(all(shatters(H, C, 2) == vc_shatters(H, C)
          for H in classes for C in sets))
```

Ele imprime `True`.
:::

## Uma lista curta de regras

Por que esse número compraria alguma coisa? A [lição 6b](../../06b-growth-function/3-page/3-page.html) funcionou porque uma classe de dimensão VC pequena só consegue produzir uma quantidade *polinomial* de rotulagens de \(m\) mensagens, e não todas as \(2^m\). Será que uma dimensão de Natarajan pequena faz a mesma coisa?

Conte um caso pequeno. Quatro mensagens podem ser arquivadas em três pastas de \(3^4 = 81\) jeitos, e a classe de todos eles tem dimensão de Natarajan 4. Uma classe de dimensão 1 nessas mensagens tem no máximo 36 regras:

**Lema de Natarajan.** Seja o conjunto de mensagens \(\mathcal X\) finito e \(\mathcal H \subseteq [k]^{\mathcal X}\). Então

::: formula
\[ \part{size}{|\mathcal H|} \le \part{msgs}{|\mathcal X|^{\part{d}{\mathrm{Ndim}(\mathcal H)}}} \cdot \part{pairs}{k^{2\,\mathrm{Ndim}(\mathcal H)}} \]

```python
n, k, d = 4, 3, 1
<<d|dim = d>>
<<msgs|by_messages = n ** dim>>
<<pairs|by_folders = k ** (2 * dim)>>
<<size|at_most>> = by_messages * by_folders
print(at_most, k ** n)
```

```text
36 81
```

- d: A dimensão de Natarajan, \(d\) para encurtar. Ela está nos dois expoentes.
  Here: \(d = 1\).
- msgs: O número de mensagens, elevado a \(d\).
  Here: \(4^1 = 4\).
- pairs: O número de pastas, elevado a \(2d\): um fator \(k^2\), mais que o número de pares de pastas, por dimensão.
  Here: \(3^2 = 9\).
- size: O número de regras da classe.
  Here: no máximo 36, contra 81 arquivamentos.
- all: **Uma classe de dimensão \(d\) em \(n\) mensagens tem no máximo \(n^d k^{2d}\) regras: um polinômio em \(n\), e não \(k^n\).**
  Here: \(36 < 81\).
:::

**Por que é verdade.** Esconda uma mensagem e chame-a de \(x_0\). Muitas regras agora ficam iguais. O que sobra de uma regra nas outras mensagens é o **rastro** dela.

[[diagram:natarajan-split]]

Conte cada rastro uma vez, e mais uma vez para cada par de pastas que ele pode assumir em \(x_0\). Se o rastro só admite uma pasta, ele vinha de uma regra, e foi contado uma vez. Se admite três, vinha de três regras, e é contado quatro vezes: uma, mais os pares \(\{1,2\}\), \(\{1,3\}\), \(\{2,3\}\). Nunca se conta a menos. Então as regras são no máximo os rastros mais, para cada par de pastas, a pilha dos rastros que aceitam as duas. (A figura escreve \(\mathcal H_{\mathcal X'}\) para os rastros e \(\mathcal H_{ij}\) para uma pilha.)

Cada um desses é um problema menor. Os rastros vivem numa mensagem a menos, com dimensão no máximo \(d\). Uma pilha tem dimensão no máximo \(d - 1\): se ela fragmenta alguma coisa, ponha \(x_0\) de volta, usando o par como as duas opções dele, e a classe inteira fragmenta uma mensagem a mais. Continue escondendo mensagens até não sobrar nenhuma para esconder, some tudo, e você fica abaixo de \(n^d k^{2d}\) para \(n\) mensagens.

Experimente com três mensagens e \(d = 1\). Cada pilha tem dimensão 0, então guarda no máximo um rastro. Com três pastas são três pilhas: no máximo 3 regras a mais que o número de rastros.

::: fold A prova completa do lema de Natarajan: o passo da divisão e depois indução
Fixe uma mensagem \(x_0\) e seja \(\mathcal X' = \mathcal X \setminus \{x_0\}\). Escreva \(\mathcal H_{\mathcal X'}\) para o conjunto dos rastros, as funções em \(\mathcal X'\) que as regras deixam. Para duas pastas \(i < j\), seja \(\mathcal H_{ij}\) o conjunto dos rastros que podem ser completados, dentro de \(\mathcal H\), *tanto* com \(x_0 \mapsto i\) quanto com \(x_0 \mapsto j\) (\(x_0 \mapsto i\) se lê “\(x_0\) é arquivada na pasta \(i\)”).

**O passo da divisão.**

::: formula
\[ \part{all}{|\mathcal H|} \le \part{traces}{|\mathcal H_{\mathcal X'}|} + \part{sum}{\sum_{1 \le i < j \le k}} \part{both}{|\mathcal H_{ij}|} \]

```python
from itertools import combinations

H = [(1, 1), (2, 1), (3, 1), (1, 2)]   # x0 comes first
<<traces|traces = {h[1:] for h in H}>>
ends = {i: {h[1:] for h in H if h[0] == i} for i in (1, 2, 3)}
extra = <<sum|sum(<<both|len(ends[i] & ends[j])>>
            for i, j in combinations((1, 2, 3), 2))>>
print(<<all|len(H)>>, len(traces), extra)
```

```text
4 2 3
```

- traces: As regras com \(x_0\) cortado fora, as repetidas contadas uma vez.
  Here: dois rastros, (1) e (2).
- both: Os rastros que podem terminar na pasta \(i\) e também na pasta \(j\).
  Here: o rastro (1) consegue isso para cada um dos três pares.
- sum: Some isso sobre todos os pares de pastas.
  Here: 3.
- all: **A classe não é maior que os rastros dela, mais um para cada rastro e cada par de pastas que ele pode assumir em \(x_0\).**
  Here: \(4 \le 2 + 3\).
:::

Por que vale: pegue um rastro que a classe completa de \(t\) jeitos, com \(t\) pastas diferentes em \(x_0\). Ele contribui com \(t\) do lado esquerdo. Do lado direito, contribui com 1 entre os rastros, mais 1 para cada um dos \(t(t-1)/2\) pares entre as pastas dele. E \(t \le 1 + t(t-1)/2\) para todo inteiro \(t \ge 1\), porque a diferença é \((t-1)(t-2)/2\), que é 0 para \(t = 1\) e \(t = 2\) e positiva dali em diante. Somando sobre todos os rastros, sai a desigualdade.

*Prova do lema.* Provamos um enunciado um pouco mais flexível: para todo inteiro \(d \ge 0\), toda classe em \(n \ge 1\) mensagens com \(\mathrm{Ndim} \le d\) tem no máximo \(n^d k^{2d}\) membros. O lema é o caso \(d = \mathrm{Ndim}(\mathcal H)\). (Se \(\mathcal X\) é vazio, há uma só função nele, e o lema diz \(1 \le 1\), com a convenção \(0^0 = 1\).)

*Caso \(d = 0\).* Se duas regras fossem diferentes em alguma mensagem \(x\), a mensagem sozinha \(\{x\}\) seria fragmentada, tendo como opções as duas pastas que elas dão a \(x\). Então todas as regras concordam em toda parte, \(|\mathcal H| \le 1 = n^0 k^0\).

*Caso \(n = 1\), \(d \ge 1\).* Uma classe numa mensagem tem no máximo \(k\) membros, e \(k \le k^{2d}\).

*Passo de indução, \(n \ge 2\), \(d \ge 1\).* Suponha o enunciado para todas as classes em \(n - 1\) mensagens e aplique o passo da divisão. Dois fatos sobre os pedaços:

1. \(\mathrm{Ndim}(\mathcal H_{\mathcal X'}) \le d\). Um conjunto \(C \subseteq \mathcal X'\) fragmentado pelos rastros é fragmentado por \(\mathcal H\) com as mesmas opções, porque cada rastro vem de uma regra que concorda com ele em \(C\).
2. \(\mathrm{Ndim}(\mathcal H_{ij}) \le d - 1\). Suponha que \(\mathcal H_{ij}\) fragmente \(C \subseteq \mathcal X'\) com as opções \(f_0, f_1\). Estenda as duas a \(C \cup \{x_0\}\) com \(f_0(x_0) = i\) e \(f_1(x_0) = j\), que são diferentes. Tome um \(B \subseteq C \cup \{x_0\}\) qualquer. Algum rastro \(g \in \mathcal H_{ij}\) dá a combinação pedida em \(C\) (para o conjunto \(B \setminus \{x_0\}\)). Como \(g\) está em \(\mathcal H_{ij}\), os dois completamentos, \(g\) com \(x_0 \mapsto i\) e \(g\) com \(x_0 \mapsto j\), estão em \(\mathcal H\): use o primeiro se \(x_0 \in B\) e o segundo se não. Então \(\mathcal H\) fragmenta \(C \cup \{x_0\}\), uma mensagem a mais que \(C\). Como \(\mathcal H\) não fragmenta nada maior que \(d\), \(|C| + 1 \le d\).

Pela hipótese de indução, \(|\mathcal H_{\mathcal X'}| \le (n-1)^d k^{2d}\), e cada \(|\mathcal H_{ij}| \le (n-1)^{d-1} k^{2(d-1)}\). Há \(k(k-1)/2 \le k^2\) pares \(i < j\). Então

::: formula
\[ \begin{gathered} |\mathcal H| \le \part{tr}{(n-1)^d k^{2d}} + \part{pr}{k^2 (n-1)^{d-1} k^{2d-2}} \\ = \part{fac}{k^{2d} (n-1)^{d-1} \big( (n - 1) + 1 \big)} \\ = \part{n}{k^{2d}\, n\, (n-1)^{d-1}} \le \part{end}{k^{2d} n^d} \end{gathered} \]

```python
n, k, d = 5, 3, 2
traces = <<tr|(n - 1) ** d * k ** (2 * d)>>
pairs = <<pr|k**2 * (n - 1) ** (d - 1) * k ** (2 * d - 2)>>
factored = <<fac|k ** (2 * d) * (n - 1) ** (d - 1) * ((n - 1) + 1)>>
tidy = <<n|k ** (2 * d) * n * (n - 1) ** (d - 1)>>
end = <<end|k ** (2 * d) * n ** d>>
print(traces + pairs, factored, tidy, end)
```

```text
1620 1620 1620 2025
```

- tr: A cota da indução para os rastros.
  Here: \(16 \cdot 81 = 1296\).
- pr: No máximo \(k^2\) pares, vezes a cota de cada \(\mathcal H_{ij}\).
  Here: \(9 \cdot 4 \cdot 9 = 324\).
- fac: Os dois termos têm em comum \(k^{2d}(n-1)^{d-1}\). Ponha em evidência.
  Here: continua 1620.
- n: O que sobra no parêntese é \(n\).
  Here: \(81 \cdot 5 \cdot 4 = 1620\).
- end: E \((n-1)^{d-1} \le n^{d-1}\).
  Here: \(1620 \le 2025\).
- all: **Os rastros e os pares juntos nunca passam de \(n^d k^{2d}\).**
  Here: a indução fecha.
:::

\(\blacksquare\)

Duas conferências em Python. O passo da divisão em 1.000 classes aleatórias de arquivamentos de quatro mensagens em três pastas:

```python
import random
from itertools import combinations, product

rng, n, k = random.Random(2), 4, 3
every = list(product(range(1, k + 1), repeat=n))
holds = []
for _ in range(1000):
    H = set(rng.sample(every, rng.randint(1, 40)))
    rest = {h[1:] for h in H}
    tails = {i: {h[1:] for h in H if h[0] == i}
             for i in range(1, k + 1)}
    both = sum(len(tails[i] & tails[j])
               for i, j in combinations(range(1, k + 1), 2))
    holds.append(len(H) <= len(rest) + both)
print(all(holds), len(holds))
```

Ele imprime `True 1000`. E o lema em si, em 200 classes aleatórias, com a dimensão achada por força bruta, guardando a pior razão \(|\mathcal H| / (n^d k^{2d})\) para cada \(d\):

```python
import random
from itertools import combinations as comb, product

def ndim(H, n, k):
    pairs = list(comb(range(1, k + 1), 2))
    def sh(C):
        H_C = {tuple(h[x] for x in C) for h in H}
        return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                       for B in product((0, 1), repeat=len(C)))
                   for fs in product(pairs, repeat=len(C)))
    return max(r for r in range(n + 1)
               if any(sh(C) for C in comb(range(n), r)))

rng, n, k = random.Random(2), 4, 3
every = list(product(range(1, k + 1), repeat=n))
worst = {}
for _ in range(200):
    H = rng.sample(every, rng.randint(1, 30))
    d = ndim(H, n, k)
    r = len(H) / (n ** d * k ** (2 * d))
    worst[d] = round(max(worst.get(d, 0), r), 4)
print(sorted(worst.items()))
```

Ele imprime `[(0, 1.0), (1, 0.1667), (2, 0.017), (3, 0.0006)]`. Nenhuma razão passa de 1. O 1 em \(d = 0\) é uma classe de uma regra só, em que o lema é exato. Para os níveis de urgência com três pastas em cinco scores, ele permite \(5^2 \cdot 3^4 = 2{,}025\) regras, e existem 21.
:::

## O que a revisão de lançamento leva

Com uma dimensão e uma contagem, o teorema fundamental da lição 6a volta. Numa frase: **a quantidade de rótulos que uma classe precisa cresce com a dimensão de Natarajan \(d\), o teto leva um logaritmo a mais, com o número de pastas \(k\) dentro, e o piso e o teto vêm cada um multiplicado por um número fixo que ninguém nos contou.** Aqui vão as duas pontas para as suas 300 pastas.

[[diagram:theorem-bounds]]

Os rótulos da revisão são limpos, então aqui está essa metade por inteiro.

**O teorema fundamental multiclasse, rótulos limpos.** Existem números fixos \(C_1, C_2 > 0\), os mesmos para toda classe, tais que vale o seguinte. Pegue qualquer classe \(\mathcal H\) de regras em \(k \ge 2\) pastas com \(\mathrm{Ndim}(\mathcal H) = d\), em que \(1 \le d < \infty\), o erro \(\varepsilon > 0\) que você aceita e a chance de falha \(\delta > 0\), os dois pequenos o bastante. Se alguma regra de \(\mathcal H\) é perfeita, os rótulos necessários, \(m_{\mathcal H}(\varepsilon, \delta)\), satisfazem as cotas abaixo. O piso precisa de \(d \ge 2\).

::: formula
\[ \begin{gathered} \part{floor}{C_1 \frac{d + \log(1/\delta)}{\varepsilon}} \le m_{\mathcal H}(\varepsilon, \delta) \\ \le \part{ceil}{C_2 \frac{\part{dl}{d \log\left( \part{inside}{kd/\varepsilon} \right)} + \log(1/\delta)}{\part{eps}{\varepsilon}}} \end{gathered} \]

```python
from math import log

k, eps, delta = 300, 0.05, 0.05
d_low, d_high = 8671, 9000        # your filter's d is in between
inside = <<inside|k * d_high / eps>>
dl = <<dl|d_high * log(inside)>>
<<floor|floor = (d_low + log(1 / delta)) / eps>>
<<ceil|ceiling = (dl + log(1 / delta)) / <<eps|eps>>>>
print(round(floor), round(ceiling))   # times C1 and C2
```

```text
173480 3204869
```

- inside: Pastas vezes dimensão sobre tolerância, dentro do logaritmo.
  Here: 54 milhões.
- dl: A dimensão vezes esse logaritmo.
  Here: \(9{,}000 \times 17.8\), com o maior \(d\) que o seu filtro pode ter.
- eps: Com uma regra perfeita na classe, você divide por \(\varepsilon\), e não por \(\varepsilon^2\).
  Here: 0,05.
- floor: Nenhum aprendiz consegue prometer com menos que isso, vezes \(C_1\).
  Here: cerca de 170.000, com o menor \(d\) que o seu filtro pode ter.
- ceil: Qualquer ERM dá conta com esta quantidade, vezes \(C_2\).
  Here: cerca de 3,2 milhões.
- all: **Os rótulos necessários crescem com \(d\), e o teto leva um logaritmo a mais.**
  Here: nenhum dos dois números é uma contagem de rótulos enquanto você não souber \(C_1\) e \(C_2\).
:::

A exigência de \(d \ge 2\) no piso não é enfeite. Se as únicas regras são as constantes, então \(d = 1\), e um único rótulo limpo diz qual é a pasta.

::: fold O teorema inteiro: rótulos com ruído e convergência uniforme também
**O teorema fundamental multiclasse.** Existem constantes absolutas \(C_1, C_2 > 0\) tais que, para toda classe \(\mathcal H \subseteq [k]^{\mathcal X}\) com \(k \ge 2\) pastas e \(\mathrm{Ndim}(\mathcal H) = d\), em que \(1 \le d < \infty\), e todos \(\varepsilon, \delta > 0\) pequenos o bastante, vale o seguinte.

*Convergência uniforme:* \(\mathcal H\) tem a propriedade de convergência uniforme, com

\[ C_1 \frac{d + \log(1/\delta)}{\varepsilon^2} \le m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta) \le C_2 \frac{d \log k + \log(1/\delta)}{\varepsilon^2}. \]
Tip: Os rótulos necessários para a nota de treino de toda regra ficar perto da nota verdadeira: pelo menos o que a dimensão pede, no máximo isso com log k, os dois sobre épsilon ao quadrado.

*Aprendizado PAC agnóstico* (nenhuma regra precisa ser perfeita): \(\mathcal H\) é PAC aprendível agnosticamente, com

::: formula
\[ \part{floor}{C_1 \frac{d + \log(1/\delta)}{\varepsilon^2}} \le \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \le \part{ceil}{C_2 \frac{\part{dk}{d \log k} + \part{conf}{\log(1/\delta)}}{\part{eps}{\varepsilon^2}}} \]

```python
from math import log

k, eps, delta = 300, 0.05, 0.05
d_low, d_high = 8671, 9000
dk = <<dk|d_high * log(k)>>
conf = <<conf|log(1 / delta)>>
eps2 = <<eps|eps ** 2>>
<<floor|floor = (d_low + conf) / eps2>>
<<ceil|ceiling = (dk + conf) / eps2>>
print(<<m|round(floor), round(ceiling)>>)
```

```text
3469598 20534815
```

- dk: A dimensão vezes o logaritmo do número de pastas.
  Here: \(9{,}000 \times \log 300\), com o maior \(d\) que o seu filtro pode ter.
- conf: O preço da confiança. \(\log\) é o logaritmo natural.
  Here: \(\log 20 \approx 3\).
- eps: Corte a tolerância pela metade, e os rótulos quadruplicam.
  Here: \(0.0025\).
- floor: Nenhum aprendiz dá conta com menos, vezes um \(C_1\) desconhecido.
  Here: cerca de 3,5 milhões vezes \(C_1\), com o menor \(d\).
- ceil: Qualquer ERM dá conta com esta quantidade, vezes um \(C_2\) desconhecido.
  Here: cerca de 20,5 milhões, vezes \(C_2\).
- m: Os rótulos que são de fato necessários ficam entre os dois.
  Here: só conhecemos as duas contas, sem as constantes.
- all: **Os rótulos necessários crescem com a dimensão. Entre o piso e o teto há só um \(\log k\).**
  Here: uma diferença de cerca de 6 vezes, antes das constantes.
:::

*Aprendizado PAC* (alguma regra de \(\mathcal H\) é perfeita): \(\mathcal H\) é PAC aprendível, com

\[ \begin{gathered} C_1 \frac{d + \log(1/\delta)}{\varepsilon} \le m_{\mathcal H}(\varepsilon, \delta) \\ \le C_2 \frac{d \log(kd/\varepsilon) + \log(1/\delta)}{\varepsilon}, \end{gathered} \]
Tip: De novo as cotas dos rótulos limpos: as duas sobre épsilon, e não épsilon ao quadrado.

em que o piso precisa de \(d \ge 2\).

Aqui, \(m^{\mathrm{UC}}_{\mathcal H}\) é o tamanho de amostra da lição 4, o bastante para a nota de treino de *toda* regra ficar a menos de \(\varepsilon\) da nota verdadeira, e \(m_{\mathcal H}\) são os rótulos de que o melhor aprendiz precisa, as duas coisas com probabilidade pelo menos \(1 - \delta\). \(C_1\) e \(C_2\) são números fixos, os mesmos para toda classe; o teorema não diz quais são.
:::

Então, com uma quantidade finita de pastas, **uma classe pode ser aprendida exatamente quando a dimensão de Natarajan é finita, e todo ERM aprende a classe.** Com o mesmo \(d\), dez vezes mais pastas, 3.000 em vez de 300, multiplica o \(\log k\) só por 1,4. Mas o seu filtro não fica com o mesmo \(d\). Ele tem uma lista de pesos para cada pasta, então dez vezes mais pastas é cerca de dez vezes a dimensão, e cerca de dez vezes os rótulos, tirando um fator de logaritmo.

**Por que os tetos valem.** A prova da lição 6b só olha quais das suas mensagens uma regra acerta, e o lema de Natarajan diz que há uma quantidade polinomial de jeitos de responder a elas.

**Por que os pisos valem.** Um problema de sim ou não se esconde dentro do problema das pastas. Num conjunto fragmentado, faça “sim” querer dizer “a primeira opção” e “não”, “a segunda”. Aí um aprendiz das suas pastas pode fazer o papel de um aprendiz de *todas* as rotulagens de sim ou não dessas \(d\) mensagens, e a lição 28 provou que ninguém aprende essas rotulagens com poucos rótulos.

As duas provas estão nos blocos dobrados logo abaixo. Uma observação honesta: os logaritmos exatos dos tetos, e a parte \(d/\varepsilon\) do piso de rótulos limpos, são enunciados aqui e não provados.

::: fold Os tetos: convergência uniforme a partir da contagem de Natarajan
A lição 6b provou uma forma mais fraca do teorema de dois rótulos, com \(1/\delta\) onde devia estar \(\log(1/\delta)\): com probabilidade pelo menos \(1 - \delta\), todo \(h\) tem \(|L_{\mathcal D}(h) - L_S(h)| \le (4 + 2\sqrt{\log \tau_{\mathcal H}(2m)})/(\delta\sqrt{2m})\), em que a **função de crescimento** \(\tau_{\mathcal H}(2m)\) é o maior \(|\mathcal H_C|\) sobre conjuntos \(C\) de \(2m\) pontos. Olhe de novo o passo 4 daquela prova. A única coisa que ele usou da classe foi que, depois de fixados os \(2m\) exemplos de treino e fantasmas, a perda 0-1 de cada exemplo depende de \(h\) só através do rótulo que \(h\) dá à mensagem daquele exemplo, então o número de vetores de perda distintos é no máximo \(|\mathcal H_C|\). Isso continua igualmente verdadeiro com 300 pastas: o fato de \(h\) arquivar certo a mensagem \(x_i\) só depende de \(h(x_i)\). Então o mesmo teorema vale para classes multiclasse.

A restrição \(\mathcal H_C\) é uma classe em no máximo \(2m\) mensagens que não consegue fragmentar mais do que \(\mathcal H\) fragmenta, então o lema de Natarajan dá \(|\mathcal H_C| \le (2m)^d k^{2d}\). Tirando os logaritmos, com probabilidade pelo menos \(1 - \delta\), para todo \(h \in \mathcal H\),

::: formula
\[ \part{gap}{|L_{\mathcal D}(h) - L_S(h)|} \le \frac{4 + 2\sqrt{\part{count}{d \log(2m) + 2d \log k}}}{\part{bottom}{\delta\sqrt{2m}}} \]

```python
from math import log, sqrt

d, k, delta = 2, 3, 0.1
for m in (10**3, 10**5, 10**7):
    count = <<count|d * log(2 * m) + 2 * d * log(k)>>
    bottom = <<bottom|delta * sqrt(2 * m)>>
    print(m, <<gap|round((4 + 2 * sqrt(count)) / bottom, 4)>>)
```

```text
1000 2.8741
100000 0.3295
10000000 0.0365
```

- count: O log da contagem de Natarajan em \(2m\) mensagens.
  Here: \(d = 2\), \(k = 3\), três pastas de urgência.
- bottom: Cresce como \(\sqrt m\), então a cota encolhe.
  Here: \(0.1\sqrt{2m}\).
- gap: O quanto a nota de treino de uma regra qualquer pode ficar longe da nota verdadeira.
  Here: 2,87 com mil rótulos, 0,037 com dez milhões.
- all: **A diferença encolhe como \(\sqrt{d(\log m + \log k)/m}\), para todas as regras de uma vez.**
  Here: inútil no começo, mas vai a zero.
:::

Ir a zero é tudo o que uma propriedade de convergência uniforme pede: para qualquer \(\varepsilon\), existe um \(m\) a partir do qual a cota fica abaixo de \(\varepsilon\). Então dimensão de Natarajan finita e uma quantidade finita de pastas dão convergência uniforme, e pela [lição 4](../../04-uniform-convergence/3-page/3-page.html) qualquer ERM é então um aprendiz agnóstico que dá certo.

As taxas mais precisas do teorema vêm de rodar as provas da lição 28 com o \((2m)^d k^{2d}\) de Natarajan no lugar do \((2em/d)^d\) de Sauer: o argumento de \(\varepsilon\)-net dá o teto realizável, com \(d\log(kd/\varepsilon)\) e tudo, e o argumento de Rademacher dá um teto agnóstico com \(d\log(kd/\varepsilon)\) onde o teorema tem \(d\log k\) (problema 3). Tirar esse \(\log(d/\varepsilon)\) a mais pede o encadeamento (*chaining*) que a lição 28 deixou sem provar também para dois rótulos.
:::

::: fold Os pisos: o disfarce, com a prova
Suponha que \(\mathrm{Ndim}(\mathcal H) = d\), mostrada por um conjunto \(C\) de \(d\) mensagens e opções \(f_0, f_1\). Imagine um problema de dois rótulos em \(C\): o rótulo 1 quer dizer “ela vai na primeira opção”, o rótulo 0, “na segunda”. A classe de *todas* as funções de sim ou não em \(C\) tem dimensão VC \(d\), e o piso da lição 28 diz que não dá para aprender essa classe agnosticamente com menos de \((d + \log(1/\delta))/(1024\,\varepsilon^2)\) rótulos, para \(\varepsilon \le 1/(8\sqrt2)\) e \(\delta \le 1/8\).

[[diagram:disguise]]

**Proposição (o disfarce).** Fixe \(C, f_0, f_1\) como acima e seja \(A\) um aprendiz multiclasse qualquer. Defina um aprendiz de dois rótulos \(A'\): dados exemplos de sim ou não \((x, b)\) com \(x \in C\), troque o rótulo de cada um para \((x, f_0(x))\) se \(b = 1\) e \((x, f_1(x))\) se \(b = 0\), rode \(A\) para obter \(h\) e devolva \(g(x) = \mathbb 1[h(x) = f_0(x)]\) (a **indicadora** \(\mathbb 1[\cdot]\) vale 1 quando a afirmação lá dentro vale e 0 caso contrário). Então, para toda distribuição \(\mathcal D'\) em \(C \times \{0, 1\}\), sendo \(\mathcal D\) a distribuição com os rótulos trocados, \(L_{\mathcal D'}(g) - \min_{b'} L_{\mathcal D'}(b') \le L_{\mathcal D}(h) - \min_{h' \in \mathcal H} L_{\mathcal D}(h')\), em que \(b'\) percorre todas as funções de sim ou não em \(C\).

Em palavras simples: **o aprendiz disfarçado nunca fica mais longe do melhor que o multiclasse.**

*Prova.* São dois fatos. Primeiro, \(g\) só erra onde \(h\) erra. Num exemplo cujo rótulo é a primeira opção, \(g\) erra exatamente quando \(h(x) \ne f_0(x)\), ou seja, exatamente quando \(h\) erra. Num exemplo cujo rótulo é a segunda opção, \(g\) erra quando \(h(x) = f_0(x)\), e aí \(h(x) \ne f_1(x)\), então \(h\) erra também. Tirando as esperanças, \(L_{\mathcal D'}(g) \le L_{\mathcal D}(h)\).

Segundo, a melhor função de sim ou não não é melhor que a melhor regra de \(\mathcal H\). Para cada função de sim ou não \(b'\) em \(C\), a fragmentação dá um \(h' \in \mathcal H\) que toma \(f_0\) onde \(b' = 1\) e \(f_1\) onde \(b' = 0\). Como \(h'(x)\) é sempre uma das duas opções, \(h'\) erra num exemplo exatamente quando \(b'\) erra, então \(L_{\mathcal D}(h') = L_{\mathcal D'}(b')\), e portanto \(\min_{h'} L_{\mathcal D}(h') \le \min_{b'} L_{\mathcal D'}(b')\). Subtraindo o segundo fato do primeiro, sai a afirmação. \(\blacksquare\)

Os dois fatos em 100.000 exemplos aleatórios com cinco pastas:

```python
import random

rng, k, n = random.Random(0), 5, 100_000
g_errs = h_errs = g_only = 0
for _ in range(n):
    f0, f1 = rng.sample(range(1, k + 1), 2)
    y, h = rng.choice([f0, f1]), rng.randint(1, k)
    g_wrong = (h == f0) != (y == f0)
    g_errs, h_errs = g_errs + g_wrong, h_errs + (h != y)
    g_only += g_wrong and h == y
print(round(g_errs / n, 4), round(h_errs / n, 4), g_only)
```

Ele imprime `0.5014 0.8014 0`: o aprendiz disfarçado erra em cerca de metade dos exemplos, o multiclasse em cerca de 80%, e em nenhum exemplo \(g\) erra enquanto \(h\) acerta.

Então, se \(A\) aprende \(\mathcal H\) agnosticamente com \(m\) exemplos, \(A'\) aprende agnosticamente, com \(m\) exemplos, uma classe de dois rótulos de dimensão VC \(d\), e o piso da lição 28 obriga \(m \ge (d + \log(1/\delta))/(1024\,\varepsilon^2)\): \(C_1 = 1/1024\) serve. No caso realizável o mesmo disfarce funciona: se \(\mathcal D'\) é rotulada por algum \(b'\), então \(\mathcal D\) é rotulada pelo \(h'\) correspondente, e \(L_{\mathcal D'}(g) \le L_{\mathcal D}(h)\), então qualquer piso realizável de dois rótulos nessas \(d \ge 2\) mensagens passa para cá. O que a lição 6a enunciou tem \(\varepsilon\) no lugar de \(\varepsilon^2\) (a lição 28 provou só a parte do \(\log(1/\delta)\), como problema). Para a convergência uniforme, lembre da lição 4 que uma amostra \(\varepsilon/2\)-representativa faz qualquer ERM ter acurácia \(\varepsilon\), então \(m_{\mathcal H}(\varepsilon, \delta) \le m^{\mathrm{UC}}_{\mathcal H}(\varepsilon/2, \delta)\). Escrevendo \(\varepsilon'\) para \(\varepsilon/2\), \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon', \delta) \ge m_{\mathcal H}(2\varepsilon', \delta) \ge C_1 (d + \log(1/\delta))/(4\varepsilon'^2)\): é o primeiro piso, com a constante dividida por 4.

E, se a dimensão é infinita, há um conjunto fragmentado de todo tamanho \(d\), cada um escondendo todas as funções de sim ou não em \(d\) mensagens, então nenhum tamanho de amostra basta: a classe não é aprendível.
:::

### E a dimensão do seu filtro?

A revisão ainda precisa do \(d\). A regra prática: **a dimensão de Natarajan é mais ou menos o número de pesos.** O seu filtro guarda 30 pesos para cada uma das 300 pastas, 9.000 ao todo, e a dimensão dele fica entre 8.671 e 9.000, contanto que os 30 números que descrevem uma mensagem possam ser quaisquer números reais.

Então a resposta honesta para a revisão não é um número, e sim uma regra: dez vezes os pesos, cerca de dez vezes os rótulos. As duas contas, cerca de 170.000 e 3,2 milhões, ainda precisam ser multiplicadas por \(C_1\) e \(C_2\), e esse piso é em boa parte o pedaço que não provamos.

Por que no máximo 9.000? Para cada mensagem fragmentada, subtraia as features da segunda opção das features da primeira. A primeira opção ganha da segunda quando os pesos dão a essa diferença um score acima de zero. Então os pesos agem como uma regra de sim ou não nesses vetores de diferença, e uma regra dessas em 9.000 dimensões não consegue dar todos os padrões de sim ou não a 9.001 deles.

::: fold Preditores lineares multiclasse: o teorema e a prova
O seu filtro é o **preditor linear multiclasse** da lição 17a com todo vetor de pesos permitido. Neste bloco, como lá, \(d\) é o comprimento dos vetores de features. Um **mapeamento de features sensível à classe** \(\Psi: \mathcal X \times [k] \to \mathbb R^d\) transforma uma mensagem \(x\) e uma pasta \(i\) num vetor \(\Psi(x, i)\), um vetor de pesos \(\mathbf w\) dá nota ao par pelo produto interno \(\langle \mathbf w, \Psi(x, i) \rangle\), e a mensagem vai para a pasta de maior score. A classe é

::: formula
\[ \part{cls}{\mathcal H_\Psi} = \left\{ \part{map}{x \mapsto} \part{arg}{\operatorname*{argmax}_{i \in [k]}} \part{score}{\langle \mathbf w, \Psi(x, i) \rangle} \;:\; \part{any}{\mathbf w \in \mathbb R^d} \right\} \]

```python
psi = {1: (1, 0), 2: (0, 1), 3: (-1, -1)}   # one message
w = (0.2, 0.9)                              # one rule
score = {i: <<score|w[0] * a + w[1] * b>> for i, (a, b) in psi.items()}
print(<<arg|max(score, key=score.get)>>)
```

```text
2
```

- score: Pesos vezes features, somados, para uma pasta.
  Here: 0,2; 0,9 e −1,1.
- arg: A pasta de maior score; empate vai para o menor número de pasta.
  Here: pasta 2.
- map (no code): “\(x\) vai para …” dá nome à função que faz isso com toda mensagem.
  Here: o programa faz para uma mensagem.
- any (no code): Qualquer vetor de \(d\) números reais pode ser o de pesos.
  Here: testamos um.
- cls (no code): Uma função para cada vetor de pesos.
  Here: \(d = 2\).
- all: **Uma regra por vetor de pesos, cada uma arquivando a mensagem na pasta de maior score.**
  Here: este \(\mathbf w\) diz pasta 2.
:::

**Teorema (preditores lineares multiclasse).** \(\mathrm{Ndim}(\mathcal H_\Psi) \le d\).

**Lema (nada de \(d + 1\) vetores).** Nenhum conjunto de \(d + 1\) vetores \(\mathbf u_1, \dots, \mathbf u_{d+1} \in \mathbb R^d\) é fragmentado pela classe das regras de sim ou não \(\mathbf v \mapsto \mathbb 1[\langle \mathbf w, \mathbf v \rangle \ge 0]\), \(\mathbf w \in \mathbb R^d\).

*Prova.* Quaisquer \(d + 1\) vetores em \(\mathbb R^d\) são linearmente dependentes: existem números \(a_1, \dots, a_{d+1}\), não todos zero, com \(\sum_i a_i \mathbf u_i = \mathbf 0\). Trocando o sinal de todos os \(a_i\), se for preciso, o conjunto \(I = \{i : a_i > 0\}\) não é vazio; seja \(J = \{i : a_i < 0\}\). Suponha que algum \(\mathbf w\) rotule todo \(\mathbf u_i\) com \(i \in I\) como 0 (logo \(\langle \mathbf w, \mathbf u_i \rangle < 0\)) e todo \(\mathbf u_j\) com \(j \in J\) como 1 (logo \(\langle \mathbf w, \mathbf u_j \rangle \ge 0\)). Então

::: formula
\[ \begin{gathered} \part{zero}{0} = \Big\langle \mathbf w, \part{dep}{\sum_i a_i \mathbf u_i} \Big\rangle \\ = \part{pos}{\sum_{i \in I} a_i \langle \mathbf w, \mathbf u_i \rangle} + \part{neg}{\sum_{j \in J} a_j \langle \mathbf w, \mathbf u_j \rangle} < 0 \end{gathered} \]

```python
u, a = [(1, 0), (0, 1), (1, 1)], [1, 1, -1]
w = (-2, -3)          # says no to u1, u2: they are I
dot = lambda v: w[0] * v[0] + w[1] * v[1]
dep = <<dep|[sum(c * v[t] for c, v in zip(a, u)) for t in (0, 1)]>>
pos = <<pos|sum(c * dot(v) for c, v in zip(a, u) if c > 0)>>
neg = <<neg|sum(c * dot(v) for c, v in zip(a, u) if c < 0)>>
print(dep, pos, neg, dot(u[2]) >= 0)
```

```text
[0, 0] -5 5 False
```

- dep: A dependência: esta combinação dos vetores é o vetor zero.
  Here: \(\mathbf u_1 + \mathbf u_2 - \mathbf u_3 = \mathbf 0\).
- zero (no code): Então o produto interno dela com qualquer coisa é 0.
  Here: a ponta esquerda da cadeia.
- pos: Números positivos vezes scores negativos: abaixo de zero, e há pelo menos um termo.
  Here: \(-2 - 3 = -5\).
- neg: Números negativos vezes scores de pelo menos zero: zero ou abaixo.
  Here: \(\mathbf w\) diz não a \(\mathbf u_3\) também, então esta soma é \(+5\) e o total é 0. Para dizer sim a \(\mathbf u_3\), ele teria que deixar isto \(\le 0\), e nenhum \(\mathbf w\) consegue.
- all: **Se todo o \(I\) tirasse “não” e todo o \(J\) tirasse “sim”, zero seria menor que zero.**
  Here: a rotulagem “0, 0, 1” não pode acontecer.
:::

A primeira soma tem pelo menos um termo, cada um positivo vezes negativo, e a segunda tem termos negativos vezes não negativos, então o total fica abaixo de 0. Isso é impossível: a dependência proíbe uma rotulagem, logo os vetores não são fragmentados. \(\blacksquare\)

Cem mil \(\mathbf w\) aleatórios nesses três vetores concordam:

```python
import random

u = [(1, 0), (0, 1), (1, 1)]
rng, seen = random.Random(0), set()
for _ in range(100_000):
    w = (rng.uniform(-1, 1), rng.uniform(-1, 1))
    seen.add(tuple(int(w[0] * a + w[1] * b >= 0) for a, b in u))
print(len(seen), sorted(set(
    (a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1))
    - seen))
```

Ele imprime `6 [(0, 0, 1), (1, 1, 0)]`: as duas rotulagens que faltam são a proibida e o espelho dela, que vêm da mesma dependência com os sinais trocados.

*Prova do teorema.* Seja \(C\) fragmentado por \(\mathcal H_\Psi\) com as opções \(f_0, f_1\). Para cada \(x \in C\), defina o **vetor de diferença**

\[ \rho(x) = \Psi(x, f_0(x)) - \Psi(x, f_1(x)). \]
Tip: As features da primeira opção menos as da segunda, de modo que o score dessa diferença é a vantagem da primeira opção.

[[diagram:difference-vector]]

Agora, os empates. Divida \(C\) em \(C_<\), as mensagens em que a primeira opção tem o número de pasta menor, e \(C_>\), as outras. Tome pesos \(\mathbf w\) que escolhem uma das duas opções em \(x\).

- Se \(x \in C_<\): escolher \(f_0(x)\) quer dizer que o score dela é o maior, então \(\langle \mathbf w, \rho(x) \rangle \ge 0\). Escolher \(f_1(x)\) quer dizer que \(f_1(x)\) tem o maior score e que nenhuma pasta de número menor empata com ela; \(f_0(x)\) tem número menor, então o score dela é estritamente mais baixo: \(\langle \mathbf w, \rho(x) \rangle < 0\).
- Se \(x \in C_>\): pelo mesmo raciocínio com os papéis trocados, escolher \(f_1(x)\) quer dizer \(\langle \mathbf w, -\rho(x) \rangle \ge 0\), e escolher \(f_0(x)\) quer dizer \(\langle \mathbf w, -\rho(x) \rangle < 0\).

Então faça \(\mathbf u(x) = \rho(x)\) em \(C_<\) e \(\mathbf u(x) = -\rho(x)\) em \(C_>\). A regra \(\mathbb 1[\langle \mathbf w, \mathbf u(x) \rangle \ge 0]\) diz sim exatamente nas mensagens de \(C_<\) em que \(f_0\) foi escolhida e nas mensagens de \(C_>\) em que \(f_1\) foi escolhida. Conforme \(B\) percorre todos os subconjuntos de \(C\), esse conjunto do sim, \((B \cap C_<) \cup (C_> \setminus B)\), também percorre todos os subconjuntos de \(C\) (a aplicação inverte a pertinência em \(C_>\) e a mantém em \(C_<\), e aplicar duas vezes devolve \(B\)). Então os vetores \(\mathbf u(x)\) são fragmentados. Eles também são todos diferentes: duas mensagens com o mesmo vetor teriam sempre a mesma resposta e não poderiam ser separadas. Pelo lema, há no máximo \(d\) deles, logo \(|C| \le d\). \(\blacksquare\)
:::

::: fold Uma lista de pesos por pasta: o piso de 8.671
Esta é a **construção multivetorial** da lição 17a: com mensagens \(\mathbf x \in \mathbb R^n\) e \(k\) pastas, \(\Psi(\mathbf x, y) \in \mathbb R^{kn}\) são \(k\) blocos de \(n\) entradas, todos zero menos o bloco \(y\), que guarda \(\mathbf x\):

::: formula
\[ \part{psi}{\Psi(\mathbf x, y)} = \big[\, \part{before}{\underbrace{0, \dots, 0}_{(y-1)n}},\ \part{x}{\underbrace{x_1, \dots, x_n}_{n}},\ \part{after}{\underbrace{0, \dots, 0}_{(k-y)n}} \,\big] \]

```python
x, y, k = [5, 7], 2, 3
n = len(x)
<<psi|psi>> = <<before|[0] * ((y - 1) * n)>> + <<x|x>> + <<after|[0] * ((k - y) * n)>>
print(psi)
```

```text
[0, 0, 5, 7, 0, 0]
```

- before: Um bloco de zeros para cada pasta antes de \(y\).
  Here: dois zeros.
- x: Os \(n\) números da própria mensagem, no bloco \(y\).
  Here: 5, 7.
- after: Zeros para as pastas depois.
  Here: dois zeros.
- psi: Um vetor de \(kn\) entradas.
  Here: 6 entradas.
- all: **Uma lista de pesos por pasta, e cada pasta dá nota à mensagem com a sua.**
  Here: a pasta 2 lê as entradas 3 e 4.
:::

**Corolário (multivetorial).** Para a construção multivetorial com \(n\) features e \(k\) pastas,

\[ (k - 1)(n - 1) \le \mathrm{Ndim}(\mathcal H_\Psi) \le kn. \]
Tip: A dimensão é pelo menos mais ou menos, e no máximo exatamente, o número de pesos.

Para o seu filtro, fica entre \(299 \times 29 = 8{,}671\) e \(300 \times 30 = 9{,}000\).

*Prova.* A cota superior é o teorema com \(d = kn\). Para a cota inferior, fragmentamos \((k-1)(n-1)\) mensagens explicitamente. Use a mensagem \(\mathbf x(i, j)\), para \(i \in [k-1]\) e \(j \in [n-1]\), com um 1 na feature \(j\), o número \(i\) na última feature e zeros no resto. Opções: \(f_0 = i\) e \(f_1 = i + 1\).

Fixe uma coluna \(j\) e olhe os scores de \(\mathbf x(1, j), \dots, \mathbf x(k-1, j)\). A pasta \(y\) dá a \(\mathbf x(i, j)\) o score \(w_{y,j} + i\, w_{y,n}\): uma reta em \(i\), com intercepto \(a_y = w_{y,j}\) e inclinação \(w_{y,n}\). Faça cada inclinação ser \(w_{y,n} = y\), a mesma para todas as colunas. As retas \(y\) e \(y + 1\) se cruzam onde \(a_y + iy = a_{y+1} + i(y+1)\), em \(i = a_y - a_{y+1}\); chame esse cruzamento de \(s_y\). Para \(i < s_y\), a reta \(y\) está estritamente acima, e para \(i > s_y\), a reta \(y + 1\). Agora escolha, para cada \(i\), \(s_i = i + 0.4\) se a combinação quer a pasta \(i\) em \(\mathbf x(i, j)\), e \(s_i = i - 0.4\) se quer a \(i + 1\); depois faça \(a_1 = 0\) e \(a_{y+1} = a_y - s_y\). Os cruzamentos crescem estritamente, \(s_i \le i + 0.4 < i + 0.6 \le s_{i+1}\).

Pegue a mensagem \(\mathbf x(i, j)\) e suponha que a combinação queira a pasta \(i\), ou seja, \(i < s_i\); também \(s_{i-1} \le i - 0.6 < i\). Comparando vizinhas, a reta \(i\) ganha da \(i + 1\) (porque \(i < s_i\)), que ganha da \(i + 2\) (porque \(i < s_{i+1}\)), e assim por diante para cima; e a reta \(i\) ganha da \(i - 1\) (porque \(i > s_{i-1}\)), que ganha da \(i - 2\), e assim para baixo. Tudo estritamente, então a pasta \(i\) vence sem empate. O caso em que a combinação quer \(i + 1\) é o mesmo argumento com \(s_i < i < s_{i+1}\). Os interceptos de cada coluna são escolhidos por conta própria, através das entradas \(w_{y,j}\), então toda combinação sobre todas as \((k-1)(n-1)\) mensagens é obtida. \(\blacksquare\)

O Python monta os pesos para cada uma das \(2^6\) combinações com \(k = 4\) pastas e \(n = 3\) features:

```python
from itertools import product

k, n = 4, 3
pts = [(i, j) for i in range(1, k) for j in range(1, n)]

def x(i, j):
    return [int(c == j) for c in range(1, n)] + [i]

def realize(want):
    w = {y: [0.0] * (n - 1) + [y] for y in range(1, k + 1)}
    for (i, j), label in want.items():
        t = i + 0.4 if label == i else i - 0.4
        w[i + 1][j - 1] = w[i][j - 1] - t
    return w

ok = 0
for B in product([0, 1], repeat=len(pts)):
    want = {p: p[0] + b for p, b in zip(pts, B)}
    w = realize(dict(sorted(want.items())))
    s = {p: [sum(a * b for a, b in zip(w[y], x(*p)))
             for y in range(1, k + 1)] for p in pts}
    ok += all(s[p].index(max(s[p])) + 1 == want[p]
              and s[p].count(max(s[p])) == 1 for p in pts)
print(len(pts), ok, 2 ** len(pts))
```

Ele imprime `6 64 64`: seis mensagens, todas as 64 combinações obtidas, cada uma com um vencedor só.
:::

::: fold Filtros feitos de filtros de sim ou não: um contra todos e qualquer redução
O **um contra todos** (*one-versus-all*) da lição 17a treina um filtro de sim ou não por pasta e arquiva a mensagem numa pasta cujo filtro diz sim, desempatando (vários sins, ou nenhum) pelo menor número de pasta. (A lição 17a escrevia as respostas como \(+1\) e \(-1\); aqui, sim é 1 e não é 0, o que escolhe a mesma pasta.) Se cada filtro vem de uma classe \(\mathcal H_{\mathrm{bin}}\) de dimensão VC \(d\), a classe multiclasse é

::: formula
\[ \begin{gathered} \mathcal H^{\mathrm{OvA}, k}_{\mathrm{bin}} = \big\{ \part{build}{T(h_1, \dots, h_k)} : \\ \part{from}{h_1, \dots, h_k \in \mathcal H_{\mathrm{bin}}} \big\} \\ T(h_1, \dots, h_k)(x) = \part{arg}{\operatorname*{argmax}_{i \in [k]}} \part{ans}{h_i(x)} \end{gathered} \]

```python
from itertools import product

H_bin = [lambda x, t=t: int(x > t) for t in (0.2, 0.8)]
rules = <<from|list(product(H_bin, repeat=3))>>

def <<build|T>>(hs, x):
    answers = <<ans|[h(x) for h in hs]>>
    return <<arg|1 + answers.index(max(answers))>>

print(len(rules), T((H_bin[1], H_bin[0], H_bin[0]), 0.5))
```

```text
8 2
```

- ans: O sim (1) ou não (0) de cada filtro.
  Here: 0, 1, 1.
- arg: A pasta de maior resposta, com empates para o menor número.
  Here: as pastas 2 e 3 empatam, então 2.
- build: A regra de pastas montada com os \(k\) filtros.
  Here: uma das regras.
- from: Toda escolha de \(k\) filtros.
  Here: \(2^3 = 8\).
- all: **Todo arquivador que você consegue montar com \(k\) filtros de sim ou não, um por pasta.**
  Here: 8 escolhas.
:::

O um contra todos é uma das muitas **reduções de multiclasse para binário**: treine \(l\) filtros de sim ou não e deixe uma regra fixa \(r: \{0,1\}^l \to [k]\) transformar as respostas deles numa pasta. O todos os pares (*all-pairs*) da lição 17a é outra, com \(l = \binom{k}{2}\). A classe é

::: formula
\[ \begin{gathered} \mathcal H^{r}_{\mathrm{bin}} = \big\{ R(h_1, \dots, h_l) : \\ h_1, \dots, h_l \in \mathcal H_{\mathrm{bin}} \big\} \\ R(h_1, \dots, h_l)(x) = \part{r}{r}\big(\part{ans}{h_1(x), \dots, h_l(x)}\big) \end{gathered} \]

```python
def r(bits):                  # first yes wins, else folder 1
    return 1 + bits.index(1) if 1 in bits else 1

filters = [lambda x, t=t: int(x > t) for t in (0.8, 0.2, 0.2)]
x = 0.5
answers = <<ans|[h(x) for h in filters]>>
print(answers, <<r|r(answers)>>)
```

```text
[0, 1, 1] 2
```

- ans: As respostas dos \(l\) filtros.
  Here: 0, 1, 1.
- r: A regra fixa lê as respostas e diz uma pasta.
  Here: pasta 2.
- all: **Todo arquivador que você consegue montar consultando \(l\) filtros de sim ou não e combinando as respostas com uma regra fixa.**
  Here: com \(r\) sendo a posição do primeiro 1, é o um contra todos, \(l = k\).
:::

**Lema (reduções).** Se \(\mathrm{VCdim}(\mathcal H_{\mathrm{bin}}) = d\) e \(ld \ge 4\), então \(\mathrm{Ndim}(\mathcal H^{r}_{\mathrm{bin}}) \le 3\, l d \log(l d)\). Em particular, \(\mathrm{Ndim}(\mathcal H^{\mathrm{OvA},k}_{\mathrm{bin}}) \le 3kd\log(kd)\) quando \(kd \ge 4\).

Para 300 filtros um contra todos de uma classe com \(d = 30\), isso dá cerca de 245.800.

*Prova.* Usamos o lema de Sauer numa forma que vale para todo \(c\), e não só \(c \ge d\): uma classe de dimensão VC \(d\) produz no máximo \(\sum_{i \le d}\binom{c}{i} \le (c + 1)^d\) rotulagens de \(c\) pontos. (Cada \(\binom{c}{i} \le c^i \le \binom{d}{i} c^i\), e o binômio de Newton soma \(\sum_{i \le d} \binom{d}{i} c^i\) em \((c + 1)^d\).)

Seja \(C\) fragmentado, e conte os vetores de pastas \(|(\mathcal H^r_{\mathrm{bin}})_C|\) de dois jeitos. Por baixo: as \(2^{|C|}\) combinações são todas vetores diferentes em \(C\), porque \(f_0(x) \ne f_1(x)\) em toda mensagem. Cada uma é obtida, então \(|(\mathcal H^r_{\mathrm{bin}})_C| \ge 2^{|C|}\). Por cima: as pastas que uma regra dá em \(C\) são determinadas pelas respostas dos seus \(l\) filtros em \(C\), que são \(l\) rotulagens de \((\mathcal H_{\mathrm{bin}})_C\). Há no máximo \(|(\mathcal H_{\mathrm{bin}})_C|^l\) jeitos de escolher, e Sauer dá \(|(\mathcal H_{\mathrm{bin}})_C| \le (|C| + 1)^d\). Juntando,

::: formula
\[ \part{mix}{2^{|C|}} \le \part{vec}{\left|(\mathcal H^r_{\mathrm{bin}})_C\right|} \le \part{lab}{\left|(\mathcal H_{\mathrm{bin}})_C\right|^{l}} \le \part{sauer}{(|C| + 1)^{ld}} \]

```python
c, l, d = 4, 4, 1            # 4 threshold filters on 4 scores
mixes = <<mix|2 ** c>>
labellings = <<lab|(c + 1) ** l>>     # thresholds: exactly c + 1 each
top = <<sauer|(c + 1) ** (l * d)>>
print(mixes, labellings, top)
```

```text
16 625 625
```

- mix: O que um conjunto fragmentado exige.
  Here: 16.
- vec (no code): Os vetores de pastas que a redução de fato produz em \(C\): pelo menos as combinações, no máximo o que os filtros conseguem.
  Here: algum número entre 16 e 625.
- lab: Uma rotulagem por filtro, \(l\) delas.
  Here: \(5^4 = 625\).
- sauer: A cota de Sauer, elevada à potência \(l\).
  Here: \(5^4\), a mesma coisa, porque limiares têm \(d = 1\).
- all: **Um conjunto fragmentado exige \(2^{|C|}\) vetores de pastas, mas \(l\) filtros só conseguem fazer uma quantidade polinomial.**
  Here: em \(c = 4\), tudo bem. Deixa de estar bem conforme \(c\) cresce.
:::

Escreva \(c = |C|\) e \(D = ld\); tirando logaritmos, \(c \log 2 \le D \log(c + 1)\). Falta ver que isso obriga \(c \le 3D\log D\) quando \(D \ge 4\). Seja \(\phi(c) = c\log 2 - D\log(c+1)\); sabemos que \(\phi(c) \le 0\), e mostramos que \(\phi(c) > 0\) para todo \(c > 3D\log D\). A inclinação de \(\phi\) é \(\log 2 - D/(c + 1)\), positiva quando \(c + 1 > D/\log 2 \approx 1.44D\); e \(3D\log D \ge 3D\log 4 > 4D\), então \(\phi\) é crescente dali de \(c_0 = 3D\log D\) em diante. Em \(c_0\), \(\phi(c_0) \ge 0\) diz que \(2^{c_0} \ge (c_0 + 1)^D\). O lado esquerdo é \(e^{3D\log D \cdot \log 2} = (D^{3\log 2})^D\), então, tirando a raiz \(D\)-ésima, é a desigualdade \(D^{3\log 2} \ge 3D\log D + 1\). Com \(3\log 2 \approx 2.079\), em \(D = 4\) o lado esquerdo é 17,9 e o direito, 17,6; e a inclinação do lado esquerdo, \(2.079 D^{1.079}\), ganha da do direito, \(3\log D + 3\), para todo \(D \ge 4\): em \(D = 4\) é 9,3 contra 7,2, e dali em diante a inclinação da esquerda sobe mais depressa, porque as taxas de variação das próprias inclinações são \(2.24 D^{0.079} \ge 2.24\) contra \(3/D \le 0.75\). Então \(\phi(c) > 0\) para \(c > c_0\), logo \(c \le 3D \log D\). \(\blacksquare\)

A condição \(D \ge 4\) é de verdade, não é enfeite: em \(D = 1, 2, 3\), a contagem permite conjuntos maiores que \(3D\log D\). O maior \(c\) que ela permite, ao lado de \(3D\log D\), e o último passo conferido numericamente:

```python
from math import log

def largest_c(D):
    c = 0
    while (c + 1) * log(2) <= D * log(c + 2):
        c += 1
    return c

for D in (1, 2, 3, 4, 10, 300, 9000):
    print(D, largest_c(D), round(3 * D * log(D), 1))
print(all(D ** (3 * log(2)) >= 3 * D * log(D) + 1
          for D in range(4, 10 ** 5)))
```

Ele imprime

```
1 1 0.0
2 5 4.2
3 10 9.9
4 16 16.6
10 59 69.1
300 3536 5133.4
9000 155193 245834.5
True
```

Quão apertada é a cota? Pegue o um contra todos com \(k = 4\) pastas sobre os limiares da lição 6a (dimensão VC 1) em seis scores, com toda regra montada e a dimensão achada por força bruta:

```python
from itertools import combinations as comb, product

def ndim(H, n, k):
    pairs = list(comb(range(1, k + 1), 2))
    def sh(C):
        H_C = {tuple(h[x] for x in C) for h in H}
        return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                       for B in product((0, 1), repeat=len(C)))
                   for fs in product(pairs, repeat=len(C)))
    return max(r for r in range(n + 1)
               if any(sh(C) for C in comb(range(n), r)))

n, k = 6, 4
H_bin = [tuple(int(x > t) for x in range(n))
         for t in range(-1, n)]

def T(hs):
    return tuple(1 + max(range(k), key=lambda i: (hs[i][x], -i))
                 for x in range(n))

H_ova = {T(hs) for hs in product(H_bin, repeat=k)}
print(len(H_bin), len(H_bin) ** k, len(H_ova), ndim(H_ova, n, k))
```

Ele imprime `7 2401 204 4`: sete rotulagens de limiar, \(7^4 = 2{,}401\) jeitos de escolher quatro filtros, só 204 regras de pastas diferentes. A dimensão é 4, igual a \(kd\), bem abaixo dos 16,6 do lema. Para algumas classes binárias o um contra todos fica muito menor que \(kd\) (problema 1), e para semiespaços ele é de fato da ordem de \(kd\) (problema 2).

[[diagram:ova-count]]
:::

## Dois aprendizes, nenhum erro

O teto do teorema fala por *todos* os ERMs ao mesmo tempo, e o preço disso é o \(\log k\) que vem nele. Veja o que acontece quando o \(k\) fica absurdo.

Nesta semana o time põe no ar as **pastas automáticas**. O usuário escolhe um grupo de remetentes, e o e-mail deles vai para uma pasta com o nome do grupo. O e-mail de todo o resto fica na caixa de entrada. Cada regra é um grupo \(A\):

\[ h_A(x) = \begin{cases} A & \text{se } x \in A, \\ \ast & \text{se } x \notin A. \end{cases} \]
Tip: E-mail de um remetente do grupo vai para a pasta com o nome do grupo; qualquer outra coisa ganha a estrela, que é a caixa de entrada.

Com 1.000 remetentes há \(2^{1000}\) grupos possíveis, e portanto essa quantidade de nomes de pasta, contando a caixa de entrada. Mesmo assim, a classe é minúscula no sentido de Natarajan: **a dimensão dela é 1.** Cada regra só consegue nomear um grupo, então duas mensagens nunca podem ser trocadas de forma independente.

::: fold A classe por extenso e por que a dimensão é 1
O domínio \(\mathcal X\) é o conjunto dos remetentes, finito ou infinito. Se for infinito, um grupo tem que ser **finito ou cofinito**: ou \(A\) é finito ou tudo o que está fora de \(A\) é. Escreva \(\mathcal P_f(\mathcal X)\) para a coleção desses grupos (com \(\mathcal X\) finito, todo grupo serve). Os rótulos são os próprios grupos, mais o rótulo especial \(\ast\), “caixa de entrada”. A classe é \(\mathcal H_{\mathrm{auto}} = \{h_A : A \in \mathcal P_f(\mathcal X)\}\), e \(h_\emptyset\), com o grupo vazio, deixa tudo na caixa de entrada.

**Proposição.** Se \(\mathcal X\) tem pelo menos um remetente, \(\mathrm{Ndim}(\mathcal H_{\mathrm{auto}}) = 1\).

*Prova.* Um remetente \(x\) é fragmentado com as opções \(\{x\}\) e \(\ast\): use \(h_{\{x\}}\) e \(h_\emptyset\). Agora suponha que dois remetentes \(x_1, x_2\) fossem fragmentados. Toda regra dá a cada remetente a caixa de entrada ou o nome do grupo dela, e uma regra que dá nome de grupo aos dois remetentes dá o *mesmo* grupo aos dois. Pelo menos uma opção em \(x_1\) é um nome de grupo, digamos \(A\) (as duas opções são diferentes, então não são as duas \(\ast\)). Do mesmo modo, \(x_2\) tem uma opção com nome de grupo \(A'\). A combinação que pega \(A\) em \(x_1\) e \(A'\) em \(x_2\) pede uma regra que nomeie dois grupos de uma vez, logo \(A = A'\), e a regra é \(h_A\) com os dois remetentes em \(A\). Mas aí a combinação que pega \(A\) em \(x_1\) e a *outra* opção em \(x_2\) pede uma regra que diga \(A\) em \(x_1\), que só pode ser \(h_A\), e \(h_A\) dá a \(x_2\) o rótulo \(A\) também, e não a outra opção. Nenhuma regra obtém isso, então não há dois remetentes fragmentados. \(\blacksquare\)

Uma conferência por força bruta com quatro remetentes e todos os 16 grupos:

```python
from itertools import combinations as comb, product

n = 4
groups = [frozenset(g) for r in range(1, n + 1)
          for g in comb(range(n), r)] + [frozenset()]
H = [tuple(A if x in A else "*" for x in range(n))
     for A in groups]
labels = list(groups[:-1]) + ["*"]

def shatters(C):
    H_C = {tuple(h[x] for x in C) for h in H}
    return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                   for B in product((0, 1), repeat=len(C)))
               for fs in product(comb(labels, 2), repeat=len(C)))

sizes = [r for r in (1, 2)
         if any(shatters(C) for C in comb(range(n), r))]
print(len(H), len(labels), sizes)
```

Ele imprime `16 16 [1]`: 16 regras, 16 rótulos em uso, e o único tamanho fragmentado entre 1 e 2 é o 1.
:::

Hoje ninguém criou pasta nenhuma ainda, então a verdade é “tudo na caixa de entrada”, e as suas 120 mensagens rotuladas dizem todas *caixa de entrada*. Qualquer grupo formado de remetentes que você não viu concorda com todas elas.

::: talk
**ERM bom:** Todo rótulo diz caixa de entrada. Quando não conheço um remetente, o e-mail dele fica na caixa de entrada.

**ERM ruim:** Por quê? Eu também acertei todos os rótulos. Todos os remetentes que nunca vi podem dividir uma pasta só deles.

**ERM bom:** Ninguém criou essa pasta.

**ERM ruim:** Ninguém disse que não criou. Zero erros de treino. Eu sou um ERM, você é um ERM.

**ERM bom:** A lição 6a disse que, com spam ou ok, todo ERM aprende, se é que alguma coisa aprende.

**ERM ruim:** Exato. Mesma classe, mesmos rótulos, mesmo teorema. Somos gêmeos.
:::

O seu colega de time colocou o ERM ruim no ar. E o e-mail é desequilibrado: um remetente de avisos gerais da empresa escreve 90% dele, e 999 remetentes raros, que quase não escrevem, dividem o resto por igual. A revisão quer esta promessa: **no máximo 5% do e-mail novo arquivado errado, com 95% de confiança, com no máximo 120 rótulos.** E a chefe paga por cada rótulo.

[[lab-act2]]

### Por que um deles se dá mal

O **ERM bom**, o aprendiz cauteloso, só pode errar quando a pasta de um usuário guarda mais que uma parcela \(\varepsilon\) do e-mail e nenhuma das suas \(m\) mensagens veio dela. Uma mensagem passa fora dessa pasta com probabilidade menor que \(1 - \varepsilon\), todas as \(m\) com probabilidade menor que \((1 - \varepsilon)^m\). Nem o número de remetentes nem o número de pastas aparece. Bastam cerca de \(\log(1/\delta)/\varepsilon\) rótulos: **60** aqui, 59 para ser exato.

O **ERM ruim**, o aprendiz afoito, esconde todo mundo que ele não viu. Com \(m\) rótulos, ele viu no máximo \(m\) dos 999 remetentes raros, então, para \(m\) até 499, pelo menos metade deles fica escondida, e isso é 5% do e-mail ou mais. Não é azar: toda sequência de treino faz isso. Para terminar abaixo de 5% em 95 de cada 100 vezes, ele precisa de cerca de **7.400** rótulos nesse e-mail, porque só uma mensagem em cada dez vem de um remetente raro.

O teorema não mentiu para o ERM ruim. Os nomes de pasta são \(2^{1000}\), então \(\log k = 1000 \log 2 \approx 693\), e um teto para todo ERM tem que pagar pelo pior.

Então é isto que quebra, em comparação com spam ou ok, mesmo com uma classe de dimensão 1:

- **Dois ERMs podem precisar de quantidades de rótulos completamente diferentes.** Qual deles você põe no ar agora faz parte do aprendiz.
- **Com infinitos remetentes, um ERM aprende e o outro nunca aprende.** Aí a classe é aprendível mas não tem convergência uniforme, coisa que uma quantidade finita de pastas nunca permite.

::: fold As duas afirmações, enunciadas e provadas, com as simulações
Suponha que a verdade seja \(h_A\) e que a sequência de treino \(S\) tenha uma mensagem rotulada com nome de grupo. Cada regra só consegue devolver um nome de grupo, o do grupo dela, então esse nome tem que ser \(A\), e só \(h_A\) o devolve: *todo* ERM devolve a verdade. Os ERMs só podem divergir quando todo rótulo é \(\ast\):

\[ S = \big( (x_1, \ast), \dots, (x_m, \ast) \big). \]
Tip: Uma sequência de treino em que toda mensagem ficou na caixa de entrada.

Aí qualquer \(h_B\) cujo grupo \(B\) evite todos os remetentes do treino é consistente. Duas escolhas:

- \(A_{\mathrm{good}}(S) = h_\emptyset\): deixe tudo na caixa de entrada.
- \(A_{\mathrm{bad}}(S) = h_{\{x_1, \dots, x_m\}^c}\): uma pasta para todo remetente não visto. Aqui, \({}^c\) é o **complemento**, todo o resto. Ele é cofinito, então a regra está na classe.

Os dois devolvem \(h_A\) quando aparece um nome de grupo, então os dois são ERMs.

Aqui estão eles numa sequência de treino de 60 rótulos, tirada de 1.000 remetentes, dos quais um escreve 90% do e-mail:

```python
import random

rng, n, m = random.Random(0), 1000, 60
p = [0.9] + [0.1 / (n - 1)] * (n - 1)
senders = rng.choices(range(n), weights=p, k=m)
seen = set(senders)
L_bad = sum(p[x] for x in range(n) if x not in seen)
L_good = 0.0
print(len(seen), round(L_bad, 4), L_good)
```

Ele imprime `9 0.0992 0.0`: 60 rótulos mostraram só 9 remetentes, e o ERM ruim esconde o e-mail dos outros 991.

**Afirmação (o ERM bom).** Sejam \(\varepsilon, \delta \in (0, 1)\), \(\mathcal D\) uma distribuição qualquer sobre os remetentes e a verdade um \(h_A \in \mathcal H_{\mathrm{auto}}\) qualquer. Se

\[ m \ge \frac{\log(1/\delta)}{\varepsilon}, \]
Tip: Os rótulos são pelo menos o log de um sobre a chance de falha, dividido pela tolerância: nada sobre remetentes ou pastas.

então, com probabilidade pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), \(L_{\mathcal D}(A_{\mathrm{good}}(S)) \le \varepsilon\).

*Prova.* \(A_{\mathrm{good}}\) devolve \(h_A\) (risco verdadeiro 0) ou \(h_\emptyset\). Ele só devolve \(h_\emptyset\) quando nenhum remetente do treino está em \(A\), e \(h_\emptyset\) erra exatamente no e-mail de \(A\), então \(L_{\mathcal D}(h_\emptyset) = \mathcal D(A)\), a chance de uma mensagem vir de \(A\). Logo uma falha precisa de duas coisas: \(\mathcal D(A) > \varepsilon\) e todos os \(m\) sorteios independentes fora de \(A\). Se \(\mathcal D(A) \le \varepsilon\), falhar é impossível. Caso contrário, cada sorteio cai fora de \(A\) com probabilidade \(1 - \mathcal D(A) < 1 - \varepsilon\), e, pela independência, todos os \(m\) caem fora com probabilidade menor que \((1 - \varepsilon)^m\). Por fim, \(1 - \varepsilon \le e^{-\varepsilon}\) (a reta \(1 - u\) fica abaixo da curva \(e^{-u}\), encostando em \(u = 0\)), então

::: formula
\[ \part{p}{(1 - \varepsilon)^m} \le \part{e}{e^{-\varepsilon m}} \le \part{l}{e^{-\log(1/\delta)}} = \part{d}{\delta} \]

```python
from math import exp, log

eps, delta, m = 0.05, 0.05, 60
p = <<p|(1 - eps) ** m>>
e = <<e|exp(-eps * m)>>
last = <<l|exp(-log(1 / delta))>>
print(round(p, 4), round(e, 4), round(last, 4), <<d|delta>>)
```

```text
0.0461 0.0498 0.05 0.05
```

- p: Todos os \(m\) sorteios passam fora do grupo.
  Here: 0,0461.
- e: A mesma coisa, arredondada para cima com \(1 - \varepsilon \le e^{-\varepsilon}\).
  Here: \(e^{-3} = 0.0498\).
- l: Porque \(\varepsilon m \ge \log(1/\delta)\).
  Here: \(e^{-\log 20}\).
- d: Que é simplesmente \(\delta\).
  Here: 0,05.
- all: **A chance de todo sorteio passar fora do grupo é no máximo \(\delta\).**
  Here: \(0.046 \le 0.05\).
:::

\(\blacksquare\)

O pior caso põe um pouco mais que \(\varepsilon\) do e-mail no grupo verdadeiro. Simulado com \(\varepsilon = \delta = 0.05\):

```python
import random
from math import ceil, exp, log

eps, delta = 0.05, 0.05
m = ceil(log(1 / delta) / eps)
rng, trials = random.Random(0), 100_000
fails = sum(all(rng.random() >= eps for _ in range(m))
            for _ in range(trials))
print(m, round((1 - eps) ** m, 4), round(exp(-eps * m), 4),
      round(fails / trials, 4))
```

Ele imprime `60 0.0461 0.0498 0.046`: com 60 rótulos, 100.000 sequências de treino simuladas falham 4,6% das vezes.

**Afirmação (o ERM ruim).** Seja \(\mathcal X = \{x_0, x_1, \dots, x_{n-1}\}\), com \(n \ge 2\) remetentes, e seja \(0 < \varepsilon \le 1/2\). Dê ao primeiro remetente quase todo o e-mail e espalhe o resto por igual:

\[ \begin{gathered} \mathcal D(x_0) = 1 - 2\varepsilon, \\ \mathcal D(x_i) = \frac{2\varepsilon}{n - 1} \ \text{ para } 1 \le i \le n - 1, \end{gathered} \]
Tip: Um remetente escreve todo o e-mail menos uma parcela 2ε, e os outros dividem essa parcela por igual.

e seja a verdade \(h_\emptyset\). Então, para todo \(m \le (n-1)/2\), *toda* sequência de treino de tamanho \(m\) leva \(A_{\mathrm{bad}}\) a um risco verdadeiro de pelo menos \(\varepsilon\). Com \(m \le (n-1)/6\), ele é pelo menos \(5\varepsilon/3\).

*Prova.* Com a verdade \(h_\emptyset\), todo rótulo é \(\ast\), então \(A_{\mathrm{bad}}\) erra em toda mensagem de um remetente não visto. No máximo \(m\) dos \(x_1, \dots, x_{n-1}\) podem aparecer em \(m\) exemplos, então pelo menos \(n - 1 - m\) ficam sem ser vistos, e

::: formula
\[ \part{risk}{L_{\mathcal D}(A_{\mathrm{bad}}(S))} \ge \part{unseen}{(n - 1 - m)} \part{each}{\frac{2\varepsilon}{n - 1}} = \part{tidy}{2\varepsilon - \frac{2\varepsilon m}{n-1}} \]

```python
n, m, eps = 1000, 499, 0.05
unseen = <<unseen|n - 1 - m>>
each = <<each|2 * eps / (n - 1)>>
<<risk|floor>> = unseen * each
tidy = <<tidy|2 * eps - 2 * eps * m / (n - 1)>>
print(unseen, round(floor, 4), round(tidy, 4))
```

```text
500 0.0501 0.0501
```

- unseen: Remetentes raros que nenhuma mensagem de treino pode ter mostrado.
  Here: pelo menos 500.
- each: A parcela do e-mail de um remetente raro.
  Here: cerca de 0,01%.
- risk: O e-mail de todo remetente escondido é arquivado errado.
  Here: pelo menos 5,005%.
- tidy: O mesmo produto, desenvolvido.
  Here: o mesmo valor.
- all: **O aprendiz afoito arquiva errado pelo menos o e-mail dos remetentes que ele não tinha como ter visto.**
  Here: ainda 5% com 499 rótulos.
:::

Com \(m \le (n-1)/2\), o lado direito é pelo menos \(\varepsilon\); com \(m \le (n-1)/6\), é pelo menos \(2\varepsilon - \varepsilon/3 = 5\varepsilon/3\). Isso vale para toda sequência de treino, logo com probabilidade 1. \(\blacksquare\)

Com 1.000 remetentes e \(m = 166\), o maior inteiro abaixo de \(999/6\), em 2.000 sequências de treino aleatórias:

```python
import random

n, eps = 1000, 0.05
p = [1 - 2 * eps] + [2 * eps / (n - 1)] * (n - 1)
m_max = (n - 1) // 6
rng, worst = random.Random(0), 1.0
for _ in range(2000):
    seen = set(rng.choices(range(n), weights=p, k=m_max))
    L_bad = sum(p[x] for x in range(n) if x not in seen)
    worst = min(worst, L_bad)
print(m_max, round(worst, 4), round(5 * eps / 3, 4))
```

Ele imprime `166 0.0969 0.0833`: o melhor que o ERM ruim chegou a fazer foi 9,7%, acima do piso de 8,3%.

**O que custa de verdade.** A afirmação diz até quando o ERM ruim *com certeza* falha. E quando é que ele costuma acertar? Ele precisa ter visto 500 dos 999 remetentes raros. Isto acompanha a chance de cada quantidade de remetentes vistos, uma mensagem de cada vez:

```python
n, m, chance = 999, 0, [1.0] + [0.0] * 999
while sum(chance[500:]) < 0.95:
    new = [0.0] * 1000
    for s in range(1000):
        fresh = 0.1 * (n - s) / n
        new[s] += chance[s] * (1 - fresh)
        if s < n:
            new[s + 1] += chance[s] * fresh
    chance, m = new, m + 1
print(m)
```

Ele imprime `7439`.

**Aprendível, mas não por todo ERM, e sem convergência uniforme.** Seja \(\mathcal X\) infinito, digamos todos os endereços de e-mail. O ERM bom continua aprendendo com \(\lceil \log(1/\delta)/\varepsilon \rceil\) rótulos (os colchetes arredondam para cima), então a classe é PAC aprendível. Mas, para qualquer \(m\), escolha \(n\) remetentes com \((n-1)/6 \ge m\) e ponha neles a distribuição da afirmação: o ERM ruim falha em toda sequência de treino de tamanho \(m\). Então número nenhum de rótulos faz dele um aprendiz. A convergência uniforme faria de *todo* ERM um aprendiz (lição 4), portanto esta classe não tem convergência uniforme. E o conjunto de rótulos é infinito, \(\log k = \infty\), então o teorema não diz nada sobre ela, e ainda bem.

A mesma história com 60 rótulos, desenhada:

[[diagram:good-bad-erm]]
:::

::: recap
- Com muitos rótulos, **fragmentado** quer dizer: duas pastas diferentes por mensagem, e toda combinação das duas aparece. O maior conjunto assim é a **dimensão de Natarajan**; com dois rótulos, ela é a dimensão VC.
- Uma classe de dimensão \(d\) em \(n\) mensagens tem no máximo \(n^d k^{2d}\) regras (**lema de Natarajan**), então, com uma quantidade finita de pastas, \(d\) finito quer dizer aprendível, e, com o mesmo \(d\), mais pastas custam cerca de \(\log k\).
- O seu filtro de 300 pastas tem \(d\) entre 8.671 e 9.000: mais ou menos o número de pesos.
- **Faz diferença qual é o ERM.** Dois aprendizes sem erro de treino podem precisar de quantidades de rótulos bem diferentes. Um teto para todo ERM paga \(\log k\), aqui cerca de 693.
:::

A revisão assina embaixo, e o aprendiz cauteloso vai para o ar. Na saída, você passa pela mesa da auditora. Ela está com o seu velho filtro de caixa mais justa da [lição 8](../../08-runtime-of-learning/3-page/3-page.html) aberto, aquele que desenha a menor caixa em volta do spam. Ela vai apagando as mensagens de treino dele uma por uma e treinando de novo depois de cada uma, e até agora a caixa não se mexeu. Quantas ela pode deixar, no mínimo? E as que ela jogou fora valeriam como prova?

## Ainda com fôlego?

Tudo daqui para baixo é para outro dia, com calma: uma ideia que não sobreviveu, um certificado para um ERM qualquer, o código e umas perguntas para tentar.

### Um bom ERM poderia sempre escapar do log k?

Aqui vai um palpite tentador, feito justamente sobre essa diferença: toda classe \(\mathcal H \subseteq [k]^{\mathcal X}\) tem complexidade amostral realizável

\[ m_{\mathcal H}(\varepsilon, \delta) = \tilde O\!\left( \frac{\mathrm{Ndim}(\mathcal H)}{\varepsilon} \right), \]
Tip: O palpite: algum aprendiz precisa só de mais ou menos a dimensão sobre a tolerância, não importa quantas pastas existam.
Formal: \(\tilde O\) (“O suave”) esconde constantes e potências de logaritmos de \(1/\varepsilon\), \(1/\delta\) e \(\mathrm{Ndim}(\mathcal H)\), e nenhum fator de \(k\).

Para as pastas automáticas o palpite vale: os 60 rótulos do ERM bom cabem nele. No geral, hoje se sabe que ele é **falso, mesmo com uma quantidade finita de pastas**. Em 2022, Brukhim, Carmon, Dinur, Moran e Yehudayoff construíram classes de dimensão de Natarajan 1, cada uma com uma quantidade finita de pastas, que precisam de tantos rótulos quanto você quiser quando há pastas suficientes. Coladas umas nas outras, elas dão uma classe que não é PAC aprendível de jeito nenhum. Então a dimensão de Natarajan decide *se* uma classe pode ser aprendida quando as pastas são em quantidade finita, e não além disso, e mesmo aí o \(k\) cobra um preço de verdade.

### Um certificado para todo ERM

Suponha que você não queira se preocupar com qual ERM foi para o ar. Com \(n\) remetentes a classe é finita, então vale a **garantia da classe finita** da lição 2: no caso realizável, todo ERM fica a menos de \(\varepsilon\) com probabilidade pelo menos \(1 - \delta\) quando \(m \ge \log(|\mathcal H|/\delta)/\varepsilon\). O lema de Natarajan limita \(|\mathcal H|\), então basta que

::: formula
\[ \part{m}{m} \ge \frac{\part{count}{d \log n + 2d \log k} + \part{conf}{\log(1/\delta)}}{\part{eps}{\varepsilon}} \]

```python
from math import ceil, log

n, d, eps, delta = 1000, 1, 0.05, 0.05
log_k = n * log(2)
count = <<count|d * log(n) + 2 * d * log_k>>
conf = <<conf|log(1 / delta)>>
<<m|need>> = ceil((count + conf) / <<eps|eps>>)
print(round(count, 1), need)
```

```text
1393.2 27924
```

- count: O log do \(n^d k^{2d}\) de Natarajan.
  Here: 1.393,2.
- conf: O preço da confiança.
  Here: \(\log 20\).
- eps: Divida pela tolerância.
  Here: 0,05.
- m: Rótulos que certificam um ERM qualquer.
  Here: 27.924.
- all: **A contagem de Natarajan, posta na garantia da classe finita, certifica qualquer ERM.**
  Here: 27.924 rótulos, contra 60 do ERM bom.
:::

Com a contagem exata \(|\mathcal H| = 2^{1000}\) no lugar, são 13.923. A diferença entre qualquer um desses dois números e 60 é o que custa, com estas provas, não escolher o seu ERM.

::: fold Os três números num programa só
```python
from math import ceil, log

n, d, eps, delta = 1000, 1, 0.05, 0.05
log_k = n * log(2)
natarajan = d * log(n) + 2 * d * log_k
every_erm = ceil((natarajan + log(1 / delta)) / eps)
direct = ceil((n * log(2) + log(1 / delta)) / eps)
good = ceil(log(1 / delta) / eps)
print(round(natarajan, 1), every_erm, direct, good)
```

Ele imprime `1393.2 27924 13923 60`.
:::

### Os algoritmos em código

::: fold Pseudocódigo, custo e um desafio para pôr a mão na massa
```
Shatters(H, C, labels):
  H_C ← { (h(x) for x in C) : h in H }
  para cada escolha de um par não ordenado {a_x, b_x}
        de rótulos por mensagem x em C:
    if todo B ⊆ C tem (a_x se x em B, senão b_x)_x em H_C:
      return verdadeiro
  return falso

Ndim(H, X, labels):
  d ← 0
  for r = 1, 2, ..., |X|:
    if nenhum C ⊆ X com |C| = r tem Shatters(H, C, labels):
      return d
    d ← r
  return d

GoodERM(S):
  if algum (x, y) em S tem y ≠ *: return h_y
  return h_∅

BadERM(S):
  if algum (x, y) em S tem y ≠ *: return h_y
  return h_A com A = remetentes que não estão em S
```

Parar no primeiro tamanho sem conjunto fragmentado é seguro: um subconjunto de um conjunto fragmentado é fragmentado com as mesmas opções, então, se nenhum conjunto de tamanho \(r\) é fragmentado, nenhum maior é.

**Custo do Shatters.** Montar \(\mathcal H_C\) leva \(O(|\mathcal H|\, r)\) de tempo e espaço para um conjunto de \(r\) mensagens. Há \(\binom{k}{2}\) pares não ordenados de pastas por mensagem, logo \(\binom{k}{2}^r\) escolhas, cada uma conferida contra \(2^r\) combinações a \(O(r)\) por consulta: tempo \(O(|\mathcal H|\, r + \binom{k}{2}^r 2^r r)\) no pior caso. O **Ndim** chama isso para todo conjunto de cada tamanho até \(d + 1\): \(\sum_{r \le d+1} \binom{n}{r}\) conjuntos, exponencial em \(d\). Serve para as classes minúsculas daqui, mas não tem salvação para o seu filtro de 300 pastas, e é por isso que, em classes de verdade, a gente acha a dimensão por prova, e não por busca.

**Custo dos ERMs.** Os dois varrem \(S\) uma vez, tempo \(O(m)\). O GoodERM não guarda nada além da resposta; o BadERM guarda os remetentes vistos, \(O(m)\) de espaço. Mesmo custo, mesmo erro de treino, futuros bem diferentes.

**Mão na massa.** Só a biblioteca padrão:

```python
from itertools import combinations, product

def levels(n, k):
    return [h for h in product(range(1, k + 1), repeat=n)
            if list(h) == sorted(h)]

def auto_folders(n):
    groups = [frozenset(g) for r in range(n + 1)
              for g in combinations(range(n), r)]
    return [tuple(A if x in A else "*" for x in range(n))
            for A in groups]

def shatters(H, C, labels): ...
def ndim(H, n, labels): ...
def good_erm(S, n): ...
def bad_erm(S, n): ...

if __name__ == "__main__":
    assert shatters(levels(3, 3), (0, 2), [1, 2, 3])
    assert not shatters(levels(3, 3), (0, 1, 2), [1, 2, 3])
    assert ndim(levels(5, 3), 5, [1, 2, 3]) == 2
    assert ndim(levels(5, 2), 5, [1, 2]) == 1
    H = auto_folders(4)
    labels = sorted({v for h in H for v in h}, key=str)
    assert ndim(H, 4, labels) == 1
    A = frozenset({1, 3})
    S = [(0, "*"), (2, "*"), (0, "*")]
    assert good_erm(S, 4) == ("*",) * 4
    assert bad_erm(S, 4) == ("*", A, "*", A)
    assert good_erm(S + [(3, A)], 4) == ("*", A, "*", A)
    assert bad_erm(S + [(3, A)], 4) == ("*", A, "*", A)
    print("ok")
```

1. Implemente `shatters`, `ndim` (com os rótulos passados explicitamente), `good_erm` e `bad_erm`. Uma hipótese é uma tupla de rótulos, um por mensagem; um rótulo de grupo é um `frozenset`; `"*"` é a caixa de entrada. Os ERMs devolvem a regra como uma tupla sobre os remetentes `0..n-1`.
2. Reproduza as dimensões 1, 2, 3 dos níveis de urgência com duas, três e quatro pastas, e 1 para as pastas automáticas em quatro remetentes.
3. Simule os dois ERMs com 1.000 remetentes e a distribuição da afirmação do ERM ruim com \(\varepsilon = 0.05\), para \(m = 60, 166, 500, 2{,}000\). Com que \(m\) o ERM ruim fica abaixo do risco verdadeiro \(\varepsilon\)? Compare com \((n-1)/2\).
4. Monte o um contra todos sobre limiares para \(k = 3\) em sete scores e calcule a dimensão. Dá \(kd\)?

Na tarefa 3: a afirmação só garante a falha até 499, e na maioria das vezes o ERM ruim fica abaixo de 5% por volta de 7.000.
:::

### Onde o pessoal escorrega

**“Com \(k\) rótulos, fragmentar quer dizer produzir todos os \(k^{|C|}\) arquivamentos.”** Não: é exigir demais. Os níveis de urgência nunca conseguem “score alto, pasta baixa”, e mesmo assim aprendem perfeitamente bem. Fragmentar pede toda combinação de *duas* pastas por mensagem, pastas que você escolhe.

**“Mais pastas quer dizer proporcionalmente mais rótulos.”** Não: com a mesma dimensão, mais pastas custam só cerca de \(\log k\). Mas a dimensão pode crescer com as pastas, e a do seu filtro cresce.

**“Qualquer ERM serve.”** Não: com dois rótulos, todo ERM aprende sempre que alguma coisa aprende. Com muitos rótulos, dois ERMs com o mesmo erro de treino podem precisar de quantidades de rótulos bem diferentes.

**“Se uma classe é aprendível, ela tem convergência uniforme.”** Não: as pastas automáticas sobre infinitos remetentes são aprendíveis e não têm. Essa equivalência vale com uma quantidade finita de pastas e quebra com infinitas.

### Pegou a ideia?

Escreva as respostas, com o raciocínio, antes de abrir.

::: pencil
Seja \(\mathcal X\) com pelo menos duas mensagens e \(k \ge 2\). Qual é a dimensão de Natarajan da classe das regras *constantes*, que arquivam toda mensagem na mesma pasta? Que combinação falha com duas mensagens? E a de *todas* as funções \(\mathcal X \to [k]\) com \(|\mathcal X| = n\)?

:::: answer Confira
**Regras constantes: 1.** Uma mensagem com as opções 1 e 2 é resolvida pelas constantes 1 e 2. Com duas mensagens, duas combinações que só diferem em \(x_1\) mantêm a pasta de \(x_2\), então uma regra constante teria que dar a \(x_1\) essa mesma pasta nas duas vezes. Só que as duas opções em \(x_1\) são diferentes. **Todas as funções: \(n\)**, com \(f_0 \equiv 1\) e \(f_1 \equiv 2\).
::::
:::

::: pencil
Na prova do lema de Natarajan, por que \(\mathrm{Ndim}(\mathcal H_{ij}) \le d - 1\)? Quais são as duas opções que a mensagem acrescentada \(x_0\) recebe? O que quebra se \(\mathcal H_{ij}\) guardar os rastros que podem ser completados com \(i\) *ou* com \(j\)?

:::: answer Confira
\(x_0\) recebe \(i\) e \(j\), que são diferentes porque \(i < j\). Um rastro que realiza uma combinação em \(C\) pode ser completado dos dois jeitos, então \(\mathcal H\) fragmenta \(C \cup \{x_0\}\) e \(|C| + 1 \le d\). Com “ou”, um rastro poderia se completar só com \(i\), a combinação que precisa de \(j\) em \(x_0\) ficaria sem regra, e a dimensão de \(\mathcal H_{ij}\) não teria por que cair, então a indução não fecharia.
::::
:::

::: pencil
A empresa compra uma menor: agora são 600 remetentes, \(\varepsilon = 0.05\), \(\delta = 0.01\). Ninguém criou pasta, um remetente escreve \(1 - 2\varepsilon\) do e-mail, e o resto é espalhado por igual entre os outros. (a) Quantos rótulos a afirmação do ERM bom pede? (b) Até quantos rótulos o aprendiz ruim *com certeza* arquiva errado pelo menos \(5\varepsilon/3\)? (c) Quantos rótulos certificam todo ERM, com a contagem exata \(|\mathcal H| = 2^{600}\)?

:::: answer Confira
(a) \(\lceil \log 100 / 0.05 \rceil = 93\). (b) \(m \le 599/6\), ou seja, até 99. (c) \(\lceil (600 \log 2 + \log 100)/0.05 \rceil = 8{,}410\).
::::
:::

### Problemas

As dicas vêm uma de cada vez, e não há solução completa.

**Problema 1 (quando um filtro por pasta não compra nada).** Você tem \(k \ge 2\) pastas e um número \(d > 0\). Invente uma classe de filtros de sim ou não de dimensão VC \(d\) tal que dar a cada pasta um filtro só dela deixe a classe de pastas com dimensão de Natarajan \(d\), e não \(kd\).

::: fold Dicas para o problema 1
1. Deixe os filtros poderem dizer sim só num conjunto fixo \(D\) de \(d\) mensagens. Qual é a dimensão VC dessa classe?
2. O que o um contra todos faz com uma mensagem fora de \(D\)? Ela consegue estar num conjunto fragmentado?
3. Em \(D\), que arquivamentos o um contra todos consegue produzir?
:::

**Problema 2 (e quando compra tudo).** Arrume as mensagens numa grade: um nível \(i \in [k-1]\) e uma coluna \(j \in [d-1]\). Um filtro de grade escolhe um nível de corte \(i_0\). Ele diz sim em tudo abaixo desse nível, não em tudo acima, e no próprio nível \(i_0\) responde como quiser, coluna por coluna. (a) Mostre que o um contra todos sobre filtros de grade tem dimensão de Natarajan \((d-1)(k-1)\). (b) Coloque cada ponto da grade em \(\mathbb R^d\) de modo que um semiespaço (não homogêneo) consiga copiar qualquer filtro de grade na grade inteira. (c) Conclua que o um contra todos sobre semiespaços em \(\mathbb R^d\) tem dimensão de Natarajan pelo menos \((d-1)(k-1)\).

::: fold Dicas para o problema 2
1. Em (a), use as opções \(f_0(i, j) = i\), \(f_1(i, j) = i + 1\), como no piso multivetorial, e pergunte qual filtro dispara primeiro.
2. A cota superior em (a) é só o tamanho do domínio.
3. Em (b), chame a sua colocação de \(\psi(i, j)\), e dê a ela um 1 na coordenada \(j\) e o valor \(i\) na última.
4. Em (c), um conjunto fragmentado por uma classe menor, levado através de \(\psi\), continua fragmentado.
:::

**Problema 3 (o teto agnóstico).** Adapte a prova da lição 28 para o teorema de dois rótulos, com o lema de Natarajan no lugar do de Sauer, para mostrar que, para algum \(C > 0\) universal e toda classe de dimensão de Natarajan \(d\), \(m_{\mathcal H}(\varepsilon, \delta) \le C \big(d\log(kd/\varepsilon) + \log(1/\delta)\big)/\varepsilon^2\) no caso agnóstico.

::: fold Dicas para o problema 3
1. Ache o único lugar em que o lema de Sauer limita \(|\mathcal H_C|\).
2. Ponha ali \(\log|\mathcal H_C| \le d\log(2m) + 2d\log k\).
3. Separe \(m\) de \(\log m\) com o lema do log da lição 6b: \(m \ge 4a\log(2a) + 2b\) implica \(m \ge a\log m + b\).
:::
