# A dimensão VC

## Infinitas regras, e mesmo assim aprende

“Abri um pull request.” A sua colega de time já virou a tela para você.

A equipe de dados passou a resumir cada mensagem a um único número entre 0 e 1, o **score de spam** dela. Quanto mais alto, mais a mensagem cheira a porcaria. O filtro novo que ela fez tem uma linha só:

> spam se o score de spam for maior que \(t\).

Não tem lista de features nem tabela de regras. O aprendiz (o programa que aprende com os exemplos) olha as mensagens rotuladas e escolhe o corte \(t\). Ela já testou: com algumas dezenas de rótulos, o corte caiu quase no mesmo lugar em que os usuários colocariam, e o filtro se saiu bem nas mensagens novas também.

O revisor leu o diff, leu de novo e digitou duas palavras: “Certificado como?”

Essa é fácil, você pensou. Desde a lição 2 você tem uma promessa exatamente para esse tipo de serviço. Pegue uma lista finita de regras \(\mathcal H\) com uma regra perfeita no meio, e deixe o ERM aprender: o ERM devolve uma regra com o menor número de erros nas mensagens de treino. Com probabilidade de pelo menos \(1 - \delta\), o risco verdadeiro dessa regra é de no máximo \(\varepsilon\), desde que você tenha esta quantidade de rótulos:

::: formula
\[ \part{m}{m} \ge \frac{\part{log}{\log\left(\part{ratio}{\part{size}{|\mathcal H|}/\part{delta}{\delta}}\right)}}{\part{eps}{\varepsilon}} \]

```python
from math import ceil, log

for size in (4, 2 ** 64, 10 ** 100):
    <<m|m>> = ceil(<<log|log(<<ratio|<<size|size>> / <<delta|0.05>>>>)>> / <<eps|0.1>>)
    print(m)
```

```text
44
474
2333
```

- size: Quantas regras há na lista. As barras querem dizer “quantos elementos ela tem”.
  Here: as quatro regras de uma feature da lição 1, depois \(2^{64}\), depois um 1 com cem zeros.
- delta: \(\delta\) (delta) é a chance de falha que você aceita. Você está apostando em rótulos sorteados, então não dá para pedir chance de falha zero.
  Here: 0,05, um lote de rótulos azarado em cada vinte.
- ratio: Uma lista mais comprida, ou uma chance de falha menor, deixa isto maior.
  Here: \(4/0.05 = 80\).
- log: O logaritmo natural, que transforma um número enorme num número modesto.
  Here: \(\log 80 \approx 4.38\).
- eps: \(\varepsilon\) (épsilon) é o risco verdadeiro que você aceita, a chance de rotular errado a próxima mensagem. Corte pela metade e você precisa do dobro de rótulos.
  Here: 0,1.
- m: O número de exemplos rotulados. Qualquer número pelo menos desse tamanho serve, então o código arredonda para cima com `ceil`.
  Here: \(4.38 / 0.1 = 43.8\), então 44.
- all: Os rótulos de que você precisa crescem com o logaritmo do tamanho da lista, dividido pelo risco que você tolera.
  Here: 44 para quatro regras, e a conta vai subindo conforme a lista cresce.
:::

(No Python, os decimais levam ponto no lugar da vírgula.)

**Com uma lista finita que contém a verdade, cerca de \(\log(|\mathcal H|/\delta)/\varepsilon\) rótulos bastam para o ERM chegar a um risco verdadeiro de no máximo \(\varepsilon\), com probabilidade de pelo menos \(1 - \delta\).** Agora conte a lista da sua colega: existe uma regra de limiar para cada número real \(t\), então a lista é infinita, o logaritmo dela é infinito, e a sua fórmula pede, com toda a solenidade, infinitos rótulos. A versão para mensagens que nenhuma regra acerta por completo, a da lição 4, tem o mesmo logaritmo dentro, então pede a mesma coisa.

Você ainda tentou escapar pela tangente: um computador guarda \(t\) em 64 bits, então dá para contar \(2^{64}\) limiares e se safar com 948 rótulos, com \(\varepsilon = \delta = 0.05\). Só que o revisor não engoliu, porque é só comprar uma máquina de 128 bits que a conta quase dobra, com a mesma regra e as mesmas mensagens.

::: fold Os 948, calculados
É o truque da discretização da lição 4: com no máximo \(2^{64}\) limiares diferentes, a fórmula das listas finitas volta a funcionar. Para \(\varepsilon = \delta = 0.05\):

```python
from math import ceil, log

eps = delta = 0.05
for bits in (64, 128):
    top = bits * log(2) + log(1 / delta)
    print(bits, ceil(top / eps))
```

O programa imprime `64 948` e depois `128 1835`. (A fórmula é a de cima, com \(\log 2^{64} = 64 \log 2\).)

“Quer dizer que os seus usuários rotulam o dobro de mensagens por causa do hardware?”, perguntou o revisor. Um número que muda com a máquina está medindo a máquina.

Para mensagens que nenhuma regra acerta por completo, ficar no máximo \(\varepsilon\) acima da melhor regra, com probabilidade \(1 - \delta\), é garantido com \(2 \log(2|\mathcal H|/\delta)/\varepsilon^2\) rótulos (lição 4). Com \(\varepsilon = 0.1\) e \(\delta = 0.05\), são 1.016 rótulos para quatro regras, 9.611 para \(2^{64}\) e 18.483 para \(2^{128}\). Mesmo logaritmo, mesma encrenca.
:::

E também não dá para dizer que o infinito é inofensivo. Na lição 5 você provou que a classe de **todas** as regras de sim ou não sobre um conjunto infinito de mensagens não tem como ser aprendida, não importa quem tente nem quantos rótulos tenha. Essa classe também é infinita, então o infinito *pode* ser fatal, e até agora você não tem nada que separe a classe da sua colega da classe do Theo.

Só que a dela aprende, você viu. O que será que um limiar tem que a contagem de regras não enxerga?

## Duas mensagens, infinitas regras

Primeiro, as regras da sua colega, escritas como se deve. Há uma para cada número real \(t\):

\[ h_t(x) = \mathbb 1[x > t]. \]
Tip: A regra com corte \(t\) responde 1, spam, quando o score passa de \(t\), e 0, ok, nos outros casos.

Aqui \(x\) é um score, e a **indicadora** \(\mathbb 1[\cdot]\) transforma “sim” em 1 e “não” em 0. Com \(t = 0.6\), um score de 0,75 recebe 1, spam, enquanto 0,3 e 0,6 recebem 0, ok. Todas elas juntas formam a classe dos **limiares**, \(\mathcal H_{\mathrm{thr}} = \{h_t : t \in \mathbb R\}\).

Agora esqueça o infinito por um minuto e pegue duas mensagens. Uma tem score de spam 0,3 e a outra 0,7. Uma regra de limiar dá um rótulo a cada uma, 1 para spam e 0 para ok, então uma regra, nessas duas mensagens, se resume a um par como \((0, 1)\): a primeira é ok, a segunda é spam.

::: guess
Existem infinitos limiares. Quantos **pares diferentes** esses limiares conseguem produzir nos scores 0,3 e 0,7?

- Infinitos, um por limiar: Cada limiar dá mesmo um par, mas um par são duas respostas de sim ou não. Quantos pares diferentes chegam a existir?
- Todos os 4: São todos os pares que existem, então como teto está ótimo, mas tente montar um por um. Será que algum resiste?
+ Só 3: Isso. Três, de quatro.
- Só 2: “Os dois ok” e “os dois spam” são fáceis. Procure um corte entre os dois scores.

---

Deslize o corte pela reta e olhe o par. Abaixo de 0,3, as duas mensagens estão acima do corte: \((1, 1)\). De 0,3 até um tiquinho antes de 0,7: \((0, 1)\). De 0,7 para cima: \((0, 0)\). Nada muda enquanto o corte anda dentro de um mesmo vão, então a lista acabou.

O par que falta é \((1, 0)\), spam em 0,3 e ok em 0,7. Um limiar que chama 0,3 de spam chama de spam tudo o que está acima de 0,3.
:::

[[diagram:restriction]]

**São infinitas regras, mas, em duas mensagens, elas só conseguem fazer três coisas diferentes.** O aprendiz só vê as mensagens de treino, e nelas há milhares de regras que são a mesma regra usando números diferentes.

Então vamos contar o que uma classe consegue *fazer*, e não o que ela contém. O conjunto de mensagens em que a gente testa a classe é \(C = \{c_1, \dots, c_m\}\), com \(m\) pontos tirados do **domínio** \(\mathcal X\), o conjunto de tudo o que pode chegar. (\(m\) de novo, mas aqui são mensagens quaisquer que a gente escolhe para testar a classe, e não as suas mensagens de treino.) Aqui o domínio são todos os scores de 0 a 1.

**Definição (restrição).** Seja \(\mathcal H\) uma classe de funções de \(\mathcal X\) em \(\{0, 1\}\), e seja \(C = \{c_1, \dots, c_m\} \subset \mathcal X\). A **restrição** de \(\mathcal H\) a \(C\) é o conjunto dos vetores de rótulos que as regras de \(\mathcal H\) produzem em \(C\):

::: formula
\[ \part{set}{\mathcal H_C} = \{ \part{vector}{(h(c_1), \dots, h(c_m))} : \part{every}{h \in \mathcal H} \} \part{inside}{\subseteq \{0, 1\}^m}. \]

```python
def threshold(t):
    return lambda x: int(x > t)

H = [threshold(t) for t in (0.1, 0.5, 0.9)]
C = [0.3, 0.7]
<<set|H_C>> = {<<vector|tuple(h(c) for c in C)>> <<every|for h in H>>}
print(sorted(H_C), <<inside|len(H_C) <= 2 ** len(C)>>)
```

```text
[(0, 0), (0, 1), (1, 1)] True
```

- vector: As respostas de uma regra nos pontos, escritas em ordem.
  Here: o corte 0,5 responde 0 em 0,3 e 1 em 0,7, então \((0, 1)\).
- every: Faça isso com todas as regras da classe. O código não tem como testar todas, então pega um limiar por vão, o que basta.
  Here: três regras fazem o papel de infinitas.
- set: As chaves juntam os vetores, e os dois-pontos se leem “tais que”. Um conjunto guarda cada vetor uma vez só, então os repetidos somem.
  Here: três vetores.
- inside: \(\{0, 1\}^m\) são todos os vetores de \(m\) zeros e uns, e \(\subseteq\) diz que os nossos estão entre eles. Então nunca passam de \(2^m\).
  Here: no máximo \(2^2 = 4\).
- all: A lista dos jeitos diferentes com que a classe consegue rotular esses pontos.
  Here: \(\{(0, 0), (0, 1), (1, 1)\}\).
:::

Cada vetor de \(\mathcal H_C\) se chama uma **rotulagem** de \(C\). **\(|\mathcal H_C|\), o número de rotulagens, é finito mesmo quando \(\mathcal H\) não é.** É nessa quantidade que a gente vai ficar de olho.

### Fragmentado, ou não

Algumas classes dão conta de todas as rotulagens que existem.

**Definição (fragmentação).** Uma classe \(\mathcal H\) **fragmenta** (em inglês, *shatters*) um conjunto finito \(C \subset \mathcal X\) quando \(\mathcal H_C\) contém todas as rotulagens de \(C\), ou seja, \(|\mathcal H_C| = 2^{|C|}\).

Aqui \(|C|\) é o número de pontos, e cada ponto a mais dobra o número de rotulagens. Os limiares fragmentam o ponto sozinho \(\{0.3\}\): um corte abaixo dele diz spam, um acima diz ok. Mas os limiares não fragmentam o par que você acabou de testar, porque uma das rotulagens desse par nunca aparece.

::: talk
**Contagem de regras:** Eu tenho infinitos limiares. Então eu sou poderosa, né?

**Fragmentação:** Mostre o que você faz com duas mensagens.

**Contagem de regras:** Três coisas diferentes.

**Fragmentação:** Uma lista de quatro regras consegue fazer quatro.

**Contagem de regras:** Mas eu sou *infinita*!

**Fragmentação:** Infinitas regras, três respostas diferentes. Eu conto as respostas.
:::

Então a pergunta que interessa é esta: qual é o maior conjunto que a classe ainda consegue fragmentar?

**Definição (dimensão VC).** A **dimensão VC** de \(\mathcal H\), que se escreve \(\mathrm{VCdim}(\mathcal H)\), é o maior tamanho de um conjunto \(C \subset \mathcal X\) que \(\mathcal H\) fragmenta. Se \(\mathcal H\) fragmenta conjuntos de todos os tamanhos finitos, a dimensão VC é infinita, e se escreve \(\infty\).

Em outras palavras, **a dimensão VC é o maior número de pontos que a classe consegue rotular de todos os jeitos possíveis.** O V e o C são de Vladimir Vapnik e Alexey Chervonenkis, que estudaram essa medida na União Soviética no fim dos anos 1960.

Para mostrar que uma dimensão VC é exatamente \(d\), você precisa mostrar duas coisas, e elas são bem diferentes:

1. **Algum** conjunto de \(d\) pontos é fragmentado. Pode escolher um camarada, porque um exemplo resolve.
2. **Todo** conjunto de \(d + 1\) pontos falha. Aqui um exemplo não prova nada, você precisa de um argumento que valha para qualquer conjunto. (Os maiores falham também: um conjunto fragmentado de \(d + 2\) pontos teria subconjuntos de \(d + 1\) fragmentados.)

Para os limiares, o passo 1 é um ponto qualquer. Passo 2: pegue dois pontos quaisquer \(c_1 < c_2\), e spam em \(c_1\) com ok em \(c_2\) é impossível. Então os limiares têm dimensão VC 1. Uma classe infinita de dimensão um.

Agora você testa uma segunda classe. Spam nem sempre fica “acima de uma linha”, pode ser uma faixa de scores, digamos de 0,4 a 0,8. A classe dos **intervalos**, \(\mathcal H_{\mathrm{int}}\), tem uma regra \(h_{a,b}(x) = \mathbb 1[a \le x \le b]\) para cada par de pontas \(a \le b\): spam exatamente quando o score está dentro da faixa.

::: pencil
Os intervalos fragmentam dois pontos, porque dá para não cobrir nenhum, cobrir um só ou os dois. Agora pegue três scores \(c_1 < c_2 < c_3\). Quantas das \(2^3 = 8\) rotulagens os intervalos conseguem produzir, e qual é a dimensão VC deles?

:::: answer Confira
Sete. A que falta é \((1, 0, 1)\): um intervalo que pega \(c_1\) e \(c_3\) pega tudo o que há no meio, inclusive \(c_2\). Isso vale para **quaisquer** três pontos, então nenhum trio é fragmentado. Já um par pode ser fragmentado, portanto \(\mathrm{VCdim} = 2\). (Se a faixa inclui ou não as próprias pontas, nada disso muda.)

O Python concorda. Pontas nos próprios pontos, mais uma ponta depois do último para o “spam em lugar nenhum”, cobrem todos os casos:

```python
def interval(a, b):
    return lambda x: int(a <= x <= b)

C = [1, 2, 3]
ends = C + [4]
H = [interval(a, b) for a in ends for b in ends if a <= b]
H_C = {tuple(h(c) for c in C) for h in H}
print(len(H_C), (1, 0, 1) in H_C)
```

O programa imprime `7 False`.
::::
:::

::: /guess

## Cace a rotulagem que falta

Agora é sua vez de cutucar. Cada ponto é uma mensagem na reta dos scores, e você diz que rótulo quer que cada uma receba. Aí a classe tenta entregar. Faça um palpite primeiro e depois saia à caça de alguma coisa que ela não consiga fazer.

[[lab]]

Teste as três opções e coloque mais pontos. Duas dessas classes batem num muro, por mais que você arraste os pontos, mas a terceira nunca bate, e essa terceira merece uma seção só dela.

::: fold Listas finitas: no máximo o log2 do tamanho
Se \(\mathcal H\) é finita, então \(|\mathcal H_C| \le |\mathcal H|\), já que toda rotulagem precisa de pelo menos uma regra que a produza. Fragmentar \(C\) exige \(2^{|C|}\) rotulagens, então é impossível quando \(2^{|C|} > |\mathcal H|\). Portanto,

\[ \mathrm{VCdim}(\mathcal H) \le \log_2 |\mathcal H|, \]
Tip: Uma lista finita de regras só consegue fragmentar tantos pontos quantas vezes dá para dividir a lista ao meio, porque cada ponto a mais dobra as rotulagens que ela precisa produzir.
Formal: Vale para toda classe finita \(\mathcal H\); é uma cota superior e pode ficar longe da dimensão VC verdadeira.

em que \(\log_2 16 = 4\) porque \(2^4 = 16\). As quatro regras de uma feature só, da lição 1, ficam com \(\log_2 4 = 2\): quatro regras fazem no máximo quatro rotulagens, o bastante para dois pontos, e menos que as oito que três pontos pedem. **Uma lista não fragmenta mais pontos do que o número de vezes que dá para cortar o tamanho dela ao meio.** A cota pode ser bem folgada. Pegue os scores \(1, 2, \dots, 16\) e os limiares neles:

```python
from itertools import combinations
from math import log2

def vc_dim(H, X):
    d = 0
    for size in range(1, len(X) + 1):
        for C in combinations(X, size):
            if len({tuple(h(c) for c in C) for h in H}) == 2 ** size:
                d = size
    return d

X = list(range(1, 17))
H = [lambda x, t=t: int(x > t) for t in range(17)]
print(len(H), vc_dim(H, X), round(log2(len(H)), 2))
```

O programa imprime `17 1 4.09`. Dezessete regras, dimensão VC 1. Com \(k\) scores há \(k + 1\) regras e a dimensão continua 1, então a diferença entre a cota e a dimensão de verdade cresce sem limite.
:::

::: fold Retângulos: quatro pontos sim, cinco pontos não
Dê a cada mensagem um segundo score, \(x_2\), para a reputação de quem mandou. Uma regra de **retângulo** diz spam quando cada um dos dois scores cai na sua faixa, com \(a_1 \le a_2\) e \(b_1 \le b_2\). A classe de todas as regras desse tipo é \(\mathcal H_{\mathrm{rec}}\):

::: formula
\[ \part{rule}{h(x_1, x_2)} = \mathbb 1[\part{first}{a_1 \le x_1 \le a_2} \part{and}{\text{ e }} \part{second}{b_1 \le x_2 \le b_2}] \]

```python
def rect(a1, a2, b1, b2):
    return lambda x1, x2: int(<<first|a1 <= x1 <= a2>> <<and|and>> <<second|b1 <= x2 <= b2>>)

<<rule|h = rect(0.5, 1.0, 0.0, 0.3)>>
print(h(0.8, 0.2), h(0.8, 0.6), h(0.3, 0.2))
```

```text
1 0 0
```

- first: O score de spam está na faixa dele.
  Here: \(0.5 \le 0.8 \le 1\), sim.
- second: O score de reputação está na faixa dele.
  Here: \(0 \le 0.2 \le 0.3\), sim, um remetente de ficha ruim.
- and: As duas coisas têm que valer.
  Here: o mesmo texto com cara de spam, vindo de um remetente conhecido, reputação 0,6, fica na caixa de entrada.
- rule: \(\mathbb 1[\dots]\) é a **indicadora**: 1 quando a afirmação de dentro é verdadeira, 0 quando não é.
  Here: spam, ok, ok.
- all: É a regra do intervalo duas vezes, uma por score, ligadas por um “e”.
  Here: desenhada num plano, a região do spam é um retângulo com lados paralelos aos eixos.
:::

**A dimensão VC dessa classe é 4.**

*Quatro pontos são fragmentados.* Coloque os quatro em losango: em cima, à direita, embaixo e à esquerda. Escolha quaisquer deles para ser spam. Um retângulo consegue embrulhar exatamente esses, porque cada ponto se destaca numa direção própria e pode ser deixado de fora puxando um lado para dentro. (Se não há nada para embrulhar, estacione um retângulo minúsculo bem longe.)

*Nenhum conjunto de cinco pontos é.* Pegue cinco quaisquer. Escolha um mais à esquerda, um mais à direita, um mais baixo e um mais alto. São no máximo quatro, então pelo menos um ponto, \(c_5\), ficou sem ser escolhido. Peça spam nos escolhidos e ok em \(c_5\). Um retângulo que contém os escolhidos vai do mais à esquerda ao mais à direita e do mais baixo ao mais alto, então as duas coordenadas de \(c_5\) estão dentro, e \(c_5\) leva spam. Essa rotulagem é impossível. \(\blacksquare\)

[[diagram:rectangles]]

Arraste os pontos e veja se consegue achar cinco que a classe fragmente.

[[lab-rect]]

Para conferir na força bruta, basta saber uma coisa: se algum retângulo faz uma rotulagem, o retângulo *mais justo* em volta dos pontos de spam também faz, porque ele fica dentro do outro. (No código, \((9, 9)\) é o ponto distante para o “nenhum spam”.)

```python
from itertools import product
import random

def realizable(C, ys):
    pos = [c for c, y in zip(C, ys) if y] or [(9, 9)]
    xs, zs = [p[0] for p in pos], [p[1] for p in pos]
    return all((min(xs) <= x <= max(xs) and
                min(zs) <= z <= max(zs)) == bool(y)
               for (x, z), y in zip(C, ys))

def shatters(C):
    ys = product([0, 1], repeat=len(C))
    return all(realizable(C, y) for y in ys)

diamond = [(0, 1), (1, 0), (0, -1), (-1, 0)]
r = random.Random(0).random
fives = [[(r(), r()) for _ in range(5)] for _ in range(10**4)]
print(shatters(diamond), sum(map(shatters, fives)))
```

O programa imprime `True 0`: o losango é fragmentado, e nenhum dos dez mil conjuntos aleatórios de cinco pontos é. Os conjuntos aleatórios são só um indício. A prova é o argumento lá de cima.
:::

::: fold É só contar os ajustes da regra? Não
Até aqui a dimensão VC bateu com a quantidade de números numa regra: um no limiar, dois no intervalo, quatro no retângulo. É um bom primeiro chute, mas não é lei.

Pegue uma regra com um ajuste só, \(\theta\) (teta). Ela é \(\mathbb 1[\sin(\theta x) > 0]\), vale para uma mensagem descrita por um número real qualquer \(x\) e diz spam quando o seno é positivo.

**Essa classe tem dimensão VC infinita.** Para qualquer \(n\), pegue os pontos \(1, 2, 4, \dots, 2^{n-1}\) e uma rotulagem qualquer \(y_1, \dots, y_n\). Escreva um número \(c\) em binário, logo depois da vírgula: o \(i\)-ésimo dígito é 0 se você quer o ponto \(i\) como spam e 1 se quer ok, e acrescente mais um 1 no final. Faça \(\theta = 2\pi c\). No ponto \(2^{i-1}\), o ângulo é \(2\pi \cdot 2^{i-1} c\). Multiplicar por \(2^{i-1}\) desloca os dígitos, e voltas completas não mudam um seno, então só os dígitos do \(i\)-ésimo em diante importam. Se eles começam com 0, você está na primeira metade da volta, onde o seno é positivo. Se começam com 1, já passou da metade, onde ele é negativo. (O 1 extra no final impede que você caia exatamente no 0 ou na metade.) Então todas as rotulagens saem. \(\blacksquare\)

```python
from itertools import product
from math import pi, sin

def theta(ys):
    digits = [1 - y for y in ys] + [1]
    return 2 * pi * sum(d / 2 ** i for i, d in enumerate(digits, 1))

points = [2 ** i for i in range(8)]
made = sum(all((sin(theta(ys) * x) > 0) == y
               for x, y in zip(points, ys))
           for ys in product([0, 1], repeat=8))
print(made, 2 ** 8)
```

O programa imprime `256 256`.
:::

## Quando uma classe consegue dizer qualquer coisa

Conheça a terceira classe. A classe das **uniões de intervalos**, \(\mathcal H_{\cup}\), diz spam quando o score cai em qualquer uma de uma quantidade finita de faixas, quantas você quiser. Peça a essa classe uma rotulagem qualquer de um conjunto qualquer, que ela embrulha cada ponto de spam numa faixinha e pronto, ou seja, fragmenta todo conjunto finito, e a dimensão VC é infinita.

Parece uma qualidade, mas é o memorizador da lição 1 fantasiado para a reta dos scores.

::: fold Veja a classe fragmentar doze pontos
```python
from itertools import product
import random

def bands_around(points, w=1e-9):
    return lambda x: int(any(abs(x - p) <= w for p in points))

rng = random.Random(0)
C = sorted(rng.random() for _ in range(12))
made = set()
for ys in product([0, 1], repeat=len(C)):
    h = bands_around([c for c, y in zip(C, ys) if y])
    made.add(tuple(h(c) for c in C))
print(len(made), 2 ** len(C))
```

O programa imprime `4096 4096`, todas as \(2^{12}\) rotulagens.
:::

E por que isso faria mal? Lembre a armadilha da lição 5: você pegava \(2m\) mensagens, deixava o aprendiz ver no máximo \(m\) rótulos e escolhia os rótulos das outras para castigá-lo. A única coisa capaz de segurar você era uma classe: a verdade tinha que ser uma das regras da classe. Mas, se a classe fragmenta essas \(2m\) mensagens, **toda** rotulagem é uma das regras da classe. A restrição não restringe nada.

O estrago cabe numa frase. **Se uma classe consegue rotular algum conjunto de \(2m\) mensagens de todos os jeitos, então, traga o aprendiz que trouxer, existe um mundo que a classe acerta por completo e em que, com \(m\) rótulos, pelo menos 1 de cada 7 tentativas termina com o aprendiz errando pelo menos 1 de cada 8 mensagens.**

**Corolário (fragmentação derrota todo aprendiz).** Suponha que algum conjunto de \(2m\) mensagens seja fragmentado por \(\mathcal H\), uma classe de regras de \(\mathcal X\) em \(\{0, 1\}\). Então, para qualquer aprendiz \(A\), existe um mundo, uma distribuição \(\mathcal D\) sobre \(\mathcal X \times \{0, 1\}\), em que algum \(h \in \mathcal H\) nunca erra, \(L_{\mathcal D}(h) = 0\), e mesmo assim, depois de \(m\) rótulos, \(L_{\mathcal D}(A(S)) \ge 1/8\) com probabilidade de pelo menos \(1/7\) sobre \(S \sim \mathcal D^m\).

Aqui \(A(S)\) é a regra, qualquer que seja, que o aprendiz devolve depois de ver a sequência de treino \(S\).

::: fold O porquê, em três linhas
*Prova.* A prova do No-Free-Lunch usou só \(2m\) mensagens, então rode essa prova em \(C\). Cada rotulagem de \(C\) que o adversário pode escolher é, porque \(\mathcal H\) fragmenta \(C\), o comportamento em \(C\) de algum \(h \in \mathcal H\), e esse \(h\) tem risco verdadeiro 0 no mundo construído a partir dessa rotulagem. Então cada um dos mundos que o adversário usa é um mundo que \(\mathcal H\) acerta por completo, e a conclusão vale sem mudar nada. \(\blacksquare\)

Por exemplo, a classe de todas as regras nas dezesseis mensagens da lição 1 rotula essas dezesseis de todos os jeitos, então, com \(m = 8\) rótulos, dá para pegar qualquer aprendiz no contrapé.
:::

Uma classe capaz de explicar quaisquer rótulos não aprendeu nada com os que viu. E, se uma classe consegue fazer isso com conjuntos de todos os tamanhos, não há quantidade de rótulos que baste para todos os mundos. Nas palavras da lição 3, essa classe não é **PAC aprendível**: nenhum aprendiz consegue prometer, a partir de uma quantidade suficiente de rótulos, risco verdadeiro de no máximo \(\varepsilon\) com probabilidade de pelo menos \(1 - \delta\) em todo mundo que a classe acerta por completo.

**Teorema (dimensão VC infinita quer dizer não PAC aprendível).** Se \(\mathrm{VCdim}(\mathcal H) = \infty\), então \(\mathcal H\) não é PAC aprendível.

*Prova.* Suponha que um aprendiz \(A\) PAC aprenda \(\mathcal H\). Escolha \(\varepsilon < 1/8\) e \(\delta < 1/7\), e seja \(m\) o número de rótulos que \(A\) pede. A dimensão VC é infinita, então \(\mathcal H\) fragmenta um conjunto de tamanho \(2m\). Pelo corolário, existe um mundo, que \(\mathcal H\) acerta por completo, em que com probabilidade de pelo menos \(1/7 > \delta\) o risco verdadeiro do aprendiz é de pelo menos \(1/8 > \varepsilon\). Portanto, a promessa não se cumpre. \(\blacksquare\)

Então \(\mathcal H_{\cup}\) já era. Não tem orçamento que salve.

## O teorema que separa o joio do trigo

Essa era a má notícia. Agora vem a boa, que é o centro desta parte inteira do curso. **Para regras de sim ou não, “dá para aprender” e “tem dimensão VC finita” são a mesma coisa, e o ERM puro e simples dá conta de aprender.**

Ou seja, você nunca precisa de um aprendiz mais esperto para tornar uma classe aprendível. Se alguma coisa consegue aprender a classe, “devolva a regra com menos erros nas mensagens de treino” também consegue. E, com dimensão VC finita, você ainda leva a **convergência uniforme** da lição 4: com rótulos suficientes, a nota de treino de toda regra fica perto da nota verdadeira, todas as regras ao mesmo tempo, tirando alguns raros lotes azarados.

O nome disso tudo é **teorema fundamental do aprendizado estatístico**. O teorema pega seis propriedades que não têm nada a ver uma com a outra e diz que uma classe que tem uma delas tem as seis.

::: fold O enunciado completo, com as seis caras
Antes, duas palavras. **ERM** (minimização do risco empírico) devolve uma regra com o menor número de erros nas mensagens de treino. O aprendizado PAC **agnóstico** (lição 3) é a versão sem desculpas: nenhuma regra precisa ser perfeita, e com rótulos suficientes o aprendiz fica no máximo \(\varepsilon\) acima da melhor, com probabilidade de pelo menos \(1 - \delta\).

**O teorema fundamental do aprendizado estatístico.** Pegue uma classe \(\mathcal H\) de regras de \(\mathcal X\) em \(\{0, 1\}\), avaliadas com a perda 0-1 (um rótulo errado custa 1). Estas seis afirmações são todas verdadeiras ou todas falsas juntas:

1. \(\mathcal H\) tem convergência uniforme.
2. Toda regra ERM aprende \(\mathcal H\) agnosticamente.
3. Alguma coisa aprende \(\mathcal H\) agnosticamente.
4. Alguma coisa aprende \(\mathcal H\) quando existe uma regra perfeita (isso é PAC).
5. Toda regra ERM faz isso.
6. \(\mathrm{VCdim}(\mathcal H)\) é finita.

Uma afirmação sobre médias, quatro sobre aprendizes e um passatempo de rotular pontinhos: **uma propriedade só**.

[[diagram:theorem-map]]

Seis dessas setas são passos curtos, provados no próximo bloco. A tracejada, que vai da dimensão VC finita de volta à convergência uniforme, é difícil. Por enquanto a gente aceita essa no fiado e já põe para trabalhar, e mais adiante você recebe a prova.
:::

::: fold As setas curtas entre as seis caras
**1 dá 2.** É a lição 4. Suponha que a sequência de treino \(S\) seja \(\varepsilon/2\)-representativa: a nota de treino \(L_S(h)\) de toda regra difere no máximo \(\varepsilon/2\) da nota verdadeira. Seja \(h_S\) o que o ERM devolve e \(h\) uma regra qualquer da classe.

::: steps
\(L_{\mathcal D}(h_S) \le L_S(h_S) + \varepsilon/2\)
Why: \(S\) é representativa, então \(h_S\) parece no máximo \(\varepsilon/2\) melhor do que é.

\(L_S(h_S) + \varepsilon/2 \le L_S(h) + \varepsilon/2\)
Why: ninguém erra menos no treino que o escolhido pelo ERM.

\(L_S(h) + \varepsilon/2 \le L_{\mathcal D}(h) + \varepsilon\)
Why: de novo porque \(S\) é representativa, agora para \(h\).
:::

Então \(h_S\) fica no máximo \(\varepsilon\) acima da melhor regra, e a convergência uniforme entrega uma \(S\) assim com probabilidade de pelo menos \(1 - \delta\), desde que haja rótulos suficientes.

**2 dá 3.** Uma regra ERM é um aprendiz. Se essa regra consegue, a classe é PAC aprendível agnosticamente.

**3 dá 4, e 2 dá 5.** PAC é o caso particular em que alguma regra tem risco verdadeiro 0. Aí “no máximo \(\varepsilon\) acima da melhor regra” quer dizer “risco verdadeiro de no máximo \(\varepsilon\)”. Mesmo aprendiz, mesmo número de rótulos.

**4 dá 6, e 5 dá 6.** Leia de trás para a frente. Com dimensão VC infinita, nenhum aprendiz PAC aprende \(\mathcal H\), então a 4 falha. Uma regra ERM bem-sucedida seria um aprendiz PAC, então a 5 falha também.

**A seta difícil, 6 dá 1,** precisa de duas ideias. Primeira: uma classe de dimensão VC \(d\) só produz uma quantidade polinomial de rotulagens em \(m\) pontos, mais ou menos \(m^d\) em vez de \(2^m\) (o **lema de Sauer**). Segunda: uma versão mais fina da conta da lição 4, em que poucas rotulagens já bastam para a convergência uniforme. A gente vai chamar isso de um **tamanho efetivo** pequeno.
:::

::: fold Convergência uniforme, vista em 200 scores
Na lição 1, “remetente desconhecido é spam” errava 25% dos exemplos e 50% de todas as mensagens: uma diferença de 0,25 entre como a regra parecia e como ela era. Uma sequência de treino \(S\) é **\(\varepsilon\)-representativa** quando nenhuma regra da classe tem uma diferença maior que \(\varepsilon\): todo \(h \in \mathcal H\) tem \(|L_S(h) - L_{\mathcal D}(h)| \le \varepsilon\), em que \(L_S\) é a fração de \(S\) que \(h\) erra. Uma classe tem convergência uniforme quando existe um número \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\), que depende só de \(\varepsilon\) e \(\delta\), tal que essa quantidade de exemplos, ou mais, forma uma sequência \(\varepsilon\)-representativa com probabilidade de pelo menos \(1 - \delta\), para toda \(\mathcal D\).

Aqui estão os limiares em 200 scores uniformes, com \(t^\star = 0.6\), conferidos nos cortes \(0, 0.01, \dots, 1\). Com scores uniformes, o risco verdadeiro de \(h_t\) é a distância \(|t - 0.6|\):

```python
import random

rng, t_star, m, eps = random.Random(0), 0.6, 200, 0.1
xs = [rng.random() for _ in range(m)]

def L_S(t):
    return sum((x > t) != (x > t_star) for x in xs) / m

ts = [i / 100 for i in range(101)]
gap = max(abs(L_S(t) - abs(t - t_star)) for t in ts)
print(round(gap, 4), gap <= eps)
```

O programa imprime `0.035 True`: a maior diferença nesses 101 limiares é de 3,5 pontos percentuais. Conferindo todos os cortes, o pior caso é 4,4, então essa sequência é 0,1-representativa.
:::

A dimensão VC não diz só sim ou não. Em linhas gerais, **\(d\), a dimensão VC, assume o serviço que era do \(\log |\mathcal H|\)**: os rótulos de que você precisa crescem com \(d\), fora umas constantes que o teorema não diz quanto valem (e, quando alguma regra é perfeita, talvez com um \(\log(1/\varepsilon)\) a mais).

::: fold O preço exato, com as constantes desconhecidas
**O teorema fundamental, versão quantitativa.** Seja \(\mathcal H\) como acima, com \(\mathrm{VCdim}(\mathcal H) = d < \infty\). Então existem dois números positivos fixos \(C_1\) e \(C_2\), que servem para toda classe assim, e que limitam, por baixo e por cima, quantos rótulos são necessários para a convergência uniforme, o aprendizado PAC agnóstico e o aprendizado PAC. Para uma classe com pelo menos duas regras, e \(\varepsilon\) e \(\delta\) pequenos, os números \(m^{\mathrm{UC}}_{\mathcal H}\), \(m^{\mathrm{ag}}_{\mathcal H}\) e \(m_{\mathcal H}\) (cada um em \(\varepsilon, \delta\)) obedecem às cotas abaixo. O piso para mensagens sem ruído precisa de um pouco mais: duas das regras têm que concordar numa mensagem e discordar em outra. (Se as únicas regras são “sempre spam” e “sempre ok”, um único rótulo sem ruído já diz tudo.)

Três expressões dão conta de tudo. Vamos chamá-las de \(A\), \(B\) e \(D\):

::: formula
\[ \begin{gathered} \part{a}{A = \dfrac{d + \log(1/\delta)}{\varepsilon^2}} \\ \part{b}{B = \dfrac{d + \log(1/\delta)}{\varepsilon}} \\ \part{dd}{D = \dfrac{d \log(1/\varepsilon) + \log(1/\delta)}{\varepsilon}} \\ \part{uc}{C_1 A \le m^{\mathrm{UC}}_{\mathcal H} \le C_2 A} \\ \part{ag}{C_1 A \le m^{\mathrm{ag}}_{\mathcal H} \le C_2 A} \\ \part{pac}{C_1 B \le m_{\mathcal H} \le C_2 D} \end{gathered} \]

```python
from math import log

d, eps, delta = 1, 0.05, 0.05
<<a|A = (d + log(1 / delta)) / eps ** 2>>
<<b|B = (d + log(1 / delta)) / eps>>
<<dd|D = (d * log(1 / eps) + log(1 / delta)) / eps>>
<<uc|uc = A>>
<<ag|ag = A>>
<<pac|low, high = B, D>>
print(round(uc), round(ag), round(low), round(high))
```

```text
1598 1598 80 120
```

- a: \(d\) é a dimensão VC e \(\log(1/\delta)\) é o preço da confiança. Dividir por \(\varepsilon^2\) quer dizer que metade da tolerância custa quatro vezes mais rótulos.
  Here: para os limiares, \(d = 1\), então \(A\) dá cerca de 1.598.
- b: O mesmo numerador, dividido só por \(\varepsilon\).
  Here: cerca de 80.
- dd: Como o \(B\), com um \(\log(1/\varepsilon)\) a mais junto do \(d\).
  Here: cerca de 120.
- uc: A convergência uniforme tem um piso e um teto do mesmo formato. \(C_1\) e \(C_2\) são **constantes absolutas**: números fixos, os mesmos para qualquer classe e qualquer mundo. O teorema diz que as constantes existem, e não quanto valem.
  Here: uma constante vezes 1.598.
- ag: O aprendizado agnóstico custa o mesmo, a menos das constantes.
  Here: de novo uma constante vezes 1.598.
- pac: Quando alguma regra é perfeita, metade da tolerância custa cerca do dobro de rótulos.
  Here: entre uma constante vezes 80 e uma constante vezes 120.
- all: Os rótulos que uma classe pede crescem com a dimensão VC mais o log de um sobre a chance de falha, divididos pela tolerância ao quadrado, ou, em linhas gerais, pela tolerância quando alguma regra é perfeita.
  Here: a forma das contas, e não quantidades de rótulos, porque as constantes são desconhecidas.
:::

A prova dessas cotas pede ferramentas que a gente ainda não tem. Fica para mais adiante.

Um aviso sobre o alcance: isso vale para rótulos de sim ou não e a perda 0-1. Alguns outros problemas têm teoremas parecidos, como a regressão com perda absoluta ou quadrática. Mas não todos: há problemas que dá para aprender sem convergência uniforme, e problemas em que o ERM falha enquanto outro aprendiz consegue.
:::

## Quantos rótulos, afinal?

Então os limiares são aprendíveis. “Que beleza”, diz o revisor, “mas quantos rótulos?” Aí o teorema fica meio calado, porque as constantes do teorema são desconhecidas. Para o filtro da sua colega, dá para chegar a um número de verdade, na mão.

::: guess
A meta: risco verdadeiro de no máximo 5%, com probabilidade de pelo menos 95%. O truque dos 64 bits pedia 948 rótulos. E um argumento que nunca conta regras, precisa de quantos?

- Cerca de 948: Seria uma triste coincidência. Os 948 vinham quase todos dos 64 bits.
+ Menos de 100: Isso. 74.
- Nenhum número finito: Esse é o destino das uniões, e não dos limiares.

---

São 74 rótulos, e dá para ver por que tão poucos.
:::

Coloque o corte verdadeiro, aquele que os usuários carregam na cabeça, em \(t^\star\) (“t estrela”). A gente supõe que esse corte existe (é a **realizabilidade** da lição 3: alguma regra da classe é perfeita), e que os scores se espalham de modo que nenhum score sozinho tem uma probabilidade só dele.

O resto é como antes. \(\mathcal D\) é como as mensagens chegam de fato, a sequência de treino \(S\) são as suas \(m\) mensagens rotuladas, cada uma sorteada de \(\mathcal D\) independentemente das outras, e o ERM devolve uma regra \(h_S\) com o menor número de erros em \(S\).

Agora marque uma tira de scores logo à esquerda de \(t^\star\), larga o bastante para que uma fração \(\varepsilon\) de todas as mensagens caia nela. Marque outra logo à direita.

[[diagram:strips]]

O pulo do gato está na figura: **Se as suas mensagens rotuladas têm pelo menos uma em cada tira, o corte aprendido fica preso entre elas.** Ele ainda pode estar um pouco fora do lugar, mas toda mensagem que o corte aprendido erra está dentro de uma das tiras, e uma tira tem só \(\varepsilon\) das mensagens, então o único jeito de falhar é alguma tira não ganhar rótulo nenhum, e isso fica muito improvável muito depressa.

**Afirmação (os limiares são PAC aprendíveis).** Suponha que a rotulagem verdadeira seja \(h_{t^\star}(x) = \mathbb 1[x > t^\star]\) e que nenhum score sozinho tenha probabilidade positiva, e sejam \(\varepsilon, \delta \in (0, 1)\). Então todo aprendiz ERM para limiares, com \(m \ge \log(2/\delta)/\varepsilon\) exemplos, devolve uma regra \(h_S\) com \(L_{\mathcal D}(h_S) \le \varepsilon\) com probabilidade de pelo menos \(1 - \delta\).

Aqui está esse número de rótulos, peça por peça.

::: formula
\[ \part{m}{m} \ge \frac{\part{log}{\log(\part{two}{2}/\part{delta}{\delta})}}{\part{eps}{\varepsilon}} \]

```python
from math import ceil, log

for eps, delta in ((0.1, 0.1), (0.05, 0.05)):
    <<m|m>> = ceil(<<log|log(<<two|2>> / <<delta|delta>>)>> / <<eps|eps>>)
    print(m)
```

```text
30
74
```

- two: Um para cada tira que pode ficar vazia. Esse 2 está no lugar onde antes ficava o tamanho da lista.
  Here: 2, apesar de existirem infinitos limiares.
- delta: A chance de falha que você aceita.
  Here: 0,1 e depois 0,05.
- log: O logaritmo natural de novo.
  Here: \(\log 20 \approx 3.00\), depois \(\log 40 \approx 3.69\).
- eps: O risco verdadeiro que você aceita. É também a fração das mensagens em cada tira.
  Here: 0,1 e depois 0,05.
- m: Arredonde para um número inteiro de rótulos.
  Here: 30, depois 74.
- all: Quando a verdade é um limiar, cerca de \(\log(2/\delta)/\varepsilon\) rótulos bastam, seja qual for o limiar que você pegar entre os que concordam com todos eles.
  Here: uma classe infinita, pelo preço de uma lista de duas regras.
:::

Então a **complexidade amostral** \(m_{\mathcal H_{\mathrm{thr}}}(\varepsilon, \delta)\), o número de rótulos que a classe pede, é de no máximo \(\lceil \log(2/\delta)/\varepsilon \rceil\), em que \(\lceil \cdot \rceil\) arredonda para cima.

O pull request da sua colega ganha um certificado: 74 rótulos garantem um risco de no máximo 5%, com 95% de confiança. E o revisor assina.

::: fold A prova completa, em cinco passos
*Prova.* A notação \((a, b]\) quer dizer todo score acima de \(a\) e até \(b\), com o \(b\) incluído e o \(a\) não.

::: steps
**As tiras.** Escolha \(a_0 < t^\star\) de modo que uma fração \(\varepsilon\) das mensagens tenha o score em \((a_0, t^\star]\), e \(a_1 > t^\star\) de modo que uma fração \(\varepsilon\) caia em \((t^\star, a_1]\). Se todas as mensagens de um lado somam \(\varepsilon\) ou menos, faça \(a_0 = -\infty\), ou \(a_1 = +\infty\).
Why: nenhum score sozinho tem probabilidade positiva, então a fração de \((a, t^\star]\) cresce sem saltos conforme \(a\) desliza para a esquerda.

**O que o ERM pode devolver.** Seja \(b_0\) o maior score entre os exemplos ok (\(-\infty\) se não houver nenhum) e \(b_1\) o menor entre os de spam (\(+\infty\) se não houver). O ERM devolve um \(h_t\) com \(b_0 \le t < b_1\).
Why: \(h_{t^\star}\) não erra nada em \(S\), então o menor número de erros é zero, e \(h_t\) não erra nada exatamente quando todo score ok é no máximo \(t\) e todo score de spam fica acima dele.

**Onde o \(h_t\) pode errar.** \(h_t\) só discorda da verdade entre \(t\) e \(t^\star\).
Why: nos outros lugares, os dois cortes ficam do mesmo lado do score.

**Dois exemplos bastam.** Se \(S\) tem um exemplo em cada tira, então \(a_0 < b_0 \le t\) e \(t < b_1 \le a_1\), de modo que a discordância fica dentro de uma tira e \(L_{\mathcal D}(h_S) \le \varepsilon\). Um lado que foi para o infinito não precisa de exemplo.
Why: um exemplo na tira da esquerda é ok, um na da direita é spam.

**Uma tira vazia é coisa rara.** Uma mensagem não cai numa dada tira com probabilidade \(1 - \varepsilon\), então nenhuma das \(m\), independentes, cai nela com probabilidade \((1 - \varepsilon)^m \le e^{-\varepsilon m}\). São duas tiras, então no máximo o dobro disso, e \(2 e^{-\varepsilon m} \le \delta\) exatamente quando \(m \ge \log(2/\delta)/\varepsilon\). \(\blacksquare\)
Why: \(1 - \varepsilon \le e^{-\varepsilon}\), da lição 2, e a cota da união: a chance de acontecer um ou outro de dois eventos ruins é no máximo a soma das chances.
:::

O último passo numa linha:

::: formula
\[ \part{chance}{\mathbb P_{\part{draw}{S \sim \mathcal D^m}}\left[ \part{bad}{L_{\mathcal D}(h_S) > \varepsilon} \right]} \le \part{two}{2}\, \part{one}{e^{-\varepsilon m}} \]

```python
from math import exp

eps, m = 0.1, 30
<<one|one_strip = exp(-eps * m)>>
<<chance|ceiling>> = <<two|2 *>> one_strip
print(round(one_strip, 4), round(ceiling, 4))
```

```text
0.0498 0.0996
```

- bad (no code): O evento ruim: a regra que você recebeu é pior do que você tolera.
  Here: erra mais de 10% das mensagens.
- draw (no code): A sorte está na sequência de treino, \(m\) mensagens sorteadas independentemente de \(\mathcal D\).
  Here: os seus 30 rótulos.
- one: Um teto para a chance de uma tira específica ficar vazia. \(e \approx 2.718\).
  Here: cerca de 5% (o valor exato é \(0.9^{30} \approx 0.042\)).
- two: A vazia pode ser qualquer uma das duas tiras.
  Here: o dobro dos 5%.
- chance: A chance de uma sequência de treino azarada é no máximo essa.
  Here: um pouco menos que \(\delta = 10\%\).
- all: Você falha no máximo tantas vezes quanto o dobro da chance de uma tira ficar vazia.
  Here: no máximo 9,96%.
:::
:::

::: fold Veja o pior aprendiz tentar furar a promessa
Entre todos os limiares que concordam com os rótulos, este aprendiz sempre pega o de maior risco verdadeiro. Aqui \(t^\star = 0.6\), os scores são uniformes e \(\varepsilon = \delta = 0.1\).

```python
import math
import random

eps, delta, t_star = 0.1, 0.1, 0.6
m = math.ceil(math.log(2 / delta) / eps)

def worst_risk(S):
    b0 = max([x for x, y in S if y == 0], default=0.0)
    b1 = min([x for x, y in S if y == 1], default=1.0)
    return max(t_star - b0, b1 - t_star)

rng, trials, fails = random.Random(0), 100_000, 0
for _ in range(trials):
    xs = [rng.random() for _ in range(m)]
    fails += worst_risk([(x, int(x > t_star)) for x in xs]) > eps
print(m, fails / trials)
```

O programa imprime `30 0.08507`. Mesmo a escolha mais azarada falha cerca de 8,5% das vezes (o valor exato é \(2(0.9)^{30} - 0.8^{30} \approx 8.35\%\)), abaixo dos 10% prometidos.
:::

::: /guess

## As newsletters tomaram o topo

Uma semana antes do lançamento, o marketing começou a mandar as newsletters da própria empresa. Elas vêm entupidas de links e da palavra “FREE”, e o serviço de score passou a dar a elas os scores mais altos de todos, só que os usuários marcam essas mensagens como **ok**.

Spam não é mais tudo o que passa de um corte, agora é uma faixa, \([a^\star, b^\star]\), com newsletters inofensivas acima dela. A chefe passou na sua mesa e disse: “160 rótulos, até sexta.”

O revisor continua exigindo a mesma coisa: risco verdadeiro de no máximo 5%, **certificado** com 95% de confiança. Certificado quer dizer provado antes de olhar, e não observado numa rodada de sorte. Você tem três classes para escolher:

- **Limiares**, dimensão VC 1, os que você acabou de certificar.
- **Intervalos**, dimensão VC 2.
- **Uniões de intervalos**, que conseguem expressar qualquer desenho de faixas que o marketing inventar. Dimensão VC infinita.

Escolha a classe e quantos rótulos, e mande para produção. O laboratório mostra, antes de você treinar, se a sua escolha vem com certificado. Pode perder uma rodada primeiro, está liberado.

[[lab-act2]]

Por que 148? As **uniões** não tinham certificado com orçamento nenhum: elas rotulam qualquer mensagem de qualquer jeito. Os **limiares** têm um certificado, mas esse certificado começa com “se a verdade é um limiar”, e nesta semana não é. Os **intervalos** conseguem dizer a verdade, e a dimensão VC deles é finita, então algum número de rótulos tinha que funcionar.

O seu aprendiz pega o **intervalo mais justo**, do menor score de spam que viu até o maior, então nunca chama de spam uma mensagem ok. O único erro possível é deixar passar spam nas duas pontas. Coloque uma tira em cada ponta. Se as duas receberem um exemplo de spam, tudo o que escapou cabe dentro das tiras. As duas têm que dividir os seus 5%, então cada uma fica com \(\varepsilon/2\), e uma tira com metade da largura precisa do dobro de rótulos para ser acertada. Duas vezes 74: 148.

[[diagram:ends]]

Foram duas ferramentas para dois serviços. **Quando a classe consegue dizer a verdade, primeiro a dimensão VC diz se algum orçamento resolve, e depois um argumento direto acha o número.** O teorema geral não daria conta, porque guarda as constantes para si, e as que a prova consegue entregar são grandes demais para um orçamento de 160.

## Resumindo

::: recap
- O que importa é o que uma classe consegue **fazer** com \(m\) mensagens, e não quantas regras ela tem. \(\mathcal H_C\) lista as rotulagens, e a classe **fragmenta** \(C\) quando faz todas as \(2^{|C|}\).
- A **dimensão VC** é o maior tamanho que ela consegue fragmentar: limiares 1, intervalos 2, uniões de intervalos infinita.
- **Teorema fundamental** (rótulos de sim ou não, perda 0-1): dimensão VC finita, ser PAC aprendível, ser PAC aprendível agnosticamente, aprender com ERM e convergência uniforme são uma propriedade só. Uma seta ainda está no fiado.
- Na reta dos scores, 74 rótulos certificam um limiar e 148 certificam um intervalo: risco de no máximo 5%, com 95% de confiança.
:::

## O próximo bug

As newsletters ficam na caixa de entrada (um intervalo mais justo nunca chama de spam uma mensagem ok), quase todo o spam vai para a pasta de spam, e o revisor já assinou duas vezes. Mas repare no que sustenta essa assinatura: os 148 saíram de duas tiras, e as tiras precisam que todo rótulo esteja **certo**: um exemplo de spam de verdade perto de cada ponta prende o intervalo no lugar.

Aí a equipe de produto colocou um botão “é spam” em toda caixa de entrada. Antes, cada rótulo custava a tarde de alguém, e agora chegam cinco milhões de cliques por semana, de graça. Só que cliques são distraídos, e cerca de um em cada vinte está errado. Um clique sonolento de “é spam” numa newsletter em 0,97 estica o seu intervalo mais justo até 0,97. Com cinco milhões de cliques, nenhum intervalo concorda com todos, e as tiras não têm o que dizer.

O teorema fundamental diz que uma dimensão VC finita continua bastando, para o ERM em rótulos com ruído. Mas só passando pela seta que você aceitou no fiado. Será que é verdade? E quantos cliques distraídos são necessários para isso?

## Ainda com fôlego?

Os cliques podem esperar, e daqui para baixo é extra, na ordem que você quiser.

::: fold O certificado do intervalo, enunciado e provado
**Afirmação (intervalos, aprendiz do intervalo mais justo).** Suponha que a verdade seja um intervalo \([a^\star, b^\star]\) e que nenhum score sozinho tenha probabilidade positiva. Então o aprendiz do intervalo mais justo, com \(m \ge 2\log(2/\delta)/\varepsilon\) exemplos, tem \(L_{\mathcal D}(h_S) \le \varepsilon\) com probabilidade de pelo menos \(1 - \delta\).

::: formula
\[ \part{m}{m} \ge \frac{\part{double}{2} \part{log}{\log(2/\delta)}}{\part{eps}{\varepsilon}} \]

```python
from math import ceil, log

eps = delta = 0.05
<<m|m>> = ceil(<<double|2 *>> <<log|log(2 / delta)>> / <<eps|eps>>)
print(m)
```

```text
148
```

- log: O mesmo logaritmo dos limiares, com o mesmo “2” das duas tiras que podem ficar vazias.
  Here: \(\log 40 \approx 3.69\).
- eps: O risco verdadeiro que você aceita, somando as duas pontas.
  Here: 0,05.
- double: Cada tira só tem \(\varepsilon/2\), e dividir pela metade de \(\varepsilon\) é o mesmo que dobrar.
  Here: o dobro da conta do limiar.
- m: Arredonde para cima.
  Here: \(2 \times 3.69 / 0.05 \approx 147.6\), então 148.
- all: O certificado do intervalo custa o dobro do certificado do limiar.
  Here: 148, e sobram 12.
:::

*Prova.* O aprendiz devolve \([x_{\min}, x_{\max}]\), o menor e o maior score de spam em \(S\) ou, se não houver nenhum, um intervalo \([a, a]\) que não contém exemplo (e, portanto, como nenhum score sozinho tem probabilidade, não contém mensagem). Os scores de spam ficam dentro de \([a^\star, b^\star]\), então o intervalo aprendido só erra no spam de verdade que deixa de fora. Escreva \(\mathcal D(I)\) para a fração das mensagens cujo score cai em \(I\), e \([a, x)\) para “de \(a\) até \(x\), sem incluir o \(x\)”. Quando há spam em \(S\):

::: formula
\[ \part{risk}{L_{\mathcal D}(h_S)} = \part{left}{\mathcal D([a^\star, x_{\min}))} + \part{right}{\mathcal D((x_{\max}, b^\star])} \]

```python
a, b = 0.55, 0.9
junk = [0.57, 0.66, 0.81, 0.88]
<<left|below = min(junk) - a>>
<<right|above = b - max(junk)>>
<<risk|risk = below + above>>
print(round(below, 2), round(above, 2), round(risk, 2))
```

```text
0.02 0.02 0.04
```

- left: O spam abaixo do menor spam que você viu. Com scores uniformes, a fração de uma tira é a largura dela.
  Here: de 0,55 a 0,57.
- right: O spam acima do maior.
  Here: de 0,88 a 0,9.
- risk: Tudo o que o aprendiz erra.
  Here: 4% das mensagens.
- all: O intervalo mais justo só erra nas duas pontas.
  Here: 0,02 mais 0,02.
:::

Se \(\mathcal D([a^\star, b^\star]) \le \varepsilon\), até a resposta vazia tem risco de no máximo \(\varepsilon\). Caso contrário, pegue as tiras \([a^\star, a']\) e \([b', b^\star]\) nas duas pontas, cada uma com fração exatamente \(\varepsilon/2\). Elas não se sobrepõem, já que a faixa inteira tem mais que \(\varepsilon\). Um exemplo na tira da esquerda é spam, então \(x_{\min} \le a'\) e o erro da esquerda é de no máximo \(\varepsilon/2\). Na direita vale o mesmo. Portanto, para falhar é preciso uma tira vazia. Cada uma fica vazia com probabilidade \((1 - \varepsilon/2)^m \le e^{-\varepsilon m/2}\), e a cota da união dá \(\mathbb P[L_{\mathcal D}(h_S) > \varepsilon] \le 2e^{-\varepsilon m/2}\), que é no máximo \(\delta\) quando \(m \ge 2\log(2/\delta)/\varepsilon\). \(\blacksquare\)

O Python pode testar isso em cem mil lotes.

```python
from math import ceil, log
import random

eps = delta = 0.05
m = ceil(2 * log(2 / delta) / eps)
a, b = 0.55, 0.9

def tightest_risk(xs):
    junk = [x for x in xs if a <= x <= b]
    if not junk:
        return b - a
    return (min(junk) - a) + (b - max(junk))

rng = random.Random(0)
runs = [tightest_risk([rng.random() for _ in range(m)])
        for _ in range(100_000)]
print(m, sum(r > eps for r in runs) / len(runs))
```

O programa imprime `148 0.00433`. O certificado promete falhar no máximo 5% das vezes, e aqui falha 0,4% das vezes. É só um teto, e bem alto.
:::

### Teste o que ficou

Escreva uma resposta, com o motivo, antes de abrir.

**1. Duas regras tímidas e um corte que não pode sair de \([0, 1]\).** (a) Uma classe tem só duas regras: sempre ok e sempre spam. Qual é a dimensão VC dessa classe? (b) Agora pegue os limiares \(\mathbb 1[x > t]\) em scores de \([0, 1]\), com \(t\) permitido só em \([0, 1]\). Quais pontos sozinhos essa classe fragmenta, e qual é a dimensão VC dela?

::: fold Confira a resposta da pergunta 1
(a) Em um ponto, os dois rótulos aparecem, então esse ponto é fragmentado. Em dois pontos, só aparecem \((0,0)\) e \((1,1)\), então nenhum par é. Dimensão VC 1, que é igual a \(\log_2 2\).

(b) O ponto 0 **não** é fragmentado: \(0 > t\) é falso para todo \(t \ge 0\). Todo ponto \(c\) com \(0 < c \le 1\) é: \(t = 0\) diz spam e \(t = c\) diz ok. Nenhum par é fragmentado, como antes. Então a dimensão continua 1. Para mostrar que a dimensão é pelo menos 1, um conjunto fragmentado basta.
:::

**2. Duas faixas.** Imagine uma regra que diz spam quando o score está em um de **no máximo dois** intervalos. Ache a dimensão VC, com as duas metades da prova.

::: fold Confira a resposta da pergunta 2
É 4. Quatro pontos quaisquer: ao longo da reta, os de spam formam no máximo dois blocos, e um intervalo por bloco resolve. Cinco pontos quaisquer \(c_1 < \dots < c_5\): peça \((1,0,1,0,1)\). São três blocos. Um intervalo que cobre dois pontos de spam cobre o ponto ok que está entre eles, então dois intervalos não cobrem três blocos separados.
:::

### Onde o pessoal escorrega

**“Uma classe infinita não dá para aprender.”** Dá, sim: os limiares são infinitos e, quando a verdade é um limiar, 74 rótulos certificam com \(\varepsilon = \delta = 0.05\).

**“Para a dimensão VC ser pelo menos \(d\), todo conjunto de \(d\) pontos tem que ser fragmentado.”** Não, um conjunto basta. O “todo” é da outra metade, em que todos os conjuntos de \(d + 1\) pontos têm que falhar.

**“Classe maior é mais segura.”** Não é: as uniões conseguem expressar qualquer desenho de faixas que o marketing inventar, e não certificam nenhum.

### ERM na reta dos scores

Rótulos de verdade às vezes vêm errados, então pode ser que nenhuma regra acerte todos. ERM continua querendo dizer “o menor número de erros no treino”, e na reta dos scores o ERM é rápido.

::: fold Pseudocódigo e quanto custa
Cada um recebe uma sequência de treino \(S\) de \(m\) exemplos \((x_i, y_i)\).

```
ERM-Threshold(S):
  agrupe S por score, em ordem crescente: (x, total de spam, total de ok)
  t ← -∞;  errors ← número de exemplos ok;  best ← errors
  para cada grupo (x, j, k), em ordem:
    errors ← errors + j - k
    se errors < best: best ← errors;  t ← x
  devolva h_t, best

ERM-Interval(S):
  agrupe S por score, em ordem crescente: (x, total de spam, total de ok)
  best_gain ← 0;  best ← intervalo vazio
  run_gain ← 0;  run_start ← nenhum
  para cada grupo (x, j, k), em ordem:
    w ← j - k
    se run_start é nenhum ou run_gain ≤ 0:
      run_gain ← w;  run_start ← x
    senão:
      run_gain ← run_gain + w
    se run_gain > best_gain:
      best_gain ← run_gain;  best ← [run_start, x]
  devolva best, (número de exemplos de spam) - best_gain
```

O **ERM-Threshold** começa abaixo de todos os scores, onde cada exemplo ok é um erro, e vai subindo um score por vez. Passar por um grupo transforma o spam dele em erro e os ok dele em acerto, então a contagem muda em \(j - k\). Scores iguais andam juntos, porque nenhum limiar consegue separar os dois.

O **ERM-Interval** conta de outro jeito. Um intervalo erra o spam que fica fora e os ok que ficam dentro, então os erros do intervalo são (todo o spam) menos (spam dentro menos ok dentro). Dê a cada grupo o peso \(j - k\) e ache a sequência de grupos vizinhos com a maior soma, ou nada, se toda sequência for negativa. É a velha varredura do subvetor de soma máxima.

Lembre o \(O(\cdot)\) da lição 2: crescimento de no máximo uma constante vezes o que está dentro. Os dois levam tempo \(O(m \log m)\) para ordenar e \(O(m)\) para varrer, em espaço \(O(m)\). Quando algum intervalo é perfeito, o intervalo mais justo resolve em \(O(m)\), sem ordenar. A força bruta da lição 2 custa \(O(m |\mathcal H|)\). Aqui a classe é infinita e mesmo assim a varredura termina, pelo mesmo motivo que faz a teoria funcionar: nos seus scores só existem \(O(m^2)\) rotulagens diferentes.
:::

::: fold Mão na massa
Só a biblioteca padrão.

```python
import random

S = [(0.05, 0), (0.12, 0), (0.20, 0), (0.33, 0), (0.41, 1),
     (0.47, 0), (0.52, 1), (0.58, 1), (0.63, 1), (0.70, 1),
     (0.74, 0), (0.81, 1), (0.88, 1), (0.95, 0)]

def erm_threshold(S): ...
def erm_interval(S): ...

def errors(h, S):
    return sum(h(x) != y for x, y in S)

def brute_threshold(S):
    ts = [-1.0] + [x for x, _ in S]
    return min(errors(lambda x: x > t, S) for t in ts)

def brute_interval(S):
    xs = [x for x, _ in S]
    hs = [lambda x: False] + [lambda x, a=a, b=b: a <= x <= b
                              for a in xs for b in xs if a <= b]
    return min(errors(h, S) for h in hs)

if __name__ == "__main__":
    t, e = erm_threshold(S)
    assert e == 3 == errors(lambda x: x > t, S)
    (a, b), e = erm_interval(S)
    assert e == 2 == errors(lambda x: a <= x <= b, S)
    rng = random.Random(0)
    for _ in range(2000):
        R = [(round(rng.random(), 1), rng.randint(0, 1))
             for _ in range(rng.randint(1, 25))]
        assert erm_threshold(R)[1] == brute_threshold(R)
        assert erm_interval(R)[1] == brute_interval(R)
```

1. Implemente `erm_threshold`, que devolve `(t, mistakes)`, e `erm_interval`, que devolve `((a, b), mistakes)`, ou `(None, mistakes)` para o intervalo vazio. Os dois têm que rodar em \(O(m \log m)\). Os testes aleatórios arredondam os scores para uma casa decimal de propósito, para os empates serem comuns.
2. Por que basta as versões de força bruta testarem só os scores de treino como pontas?
3. Meça, em 10.000 sequências de treino aleatórias de 148 scores uniformes, com intervalo verdadeiro \([0.55, 0.9]\), com que frequência o risco verdadeiro do intervalo mais justo passa de 0,05.
:::

::: fold Mão na massa: uma solução e as respostas
```python
import random
from itertools import groupby

def groups(S):
    for x, g in groupby(sorted(S), key=lambda e: e[0]):
        ys = [y for _, y in g]
        yield x, sum(ys), len(ys) - sum(ys)

def erm_threshold(S):
    errors = sum(1 - y for _, y in S)
    best, t = errors, -1.0
    for x, j, k in groups(S):
        errors += j - k
        if errors < best:
            best, t = errors, x
    return t, best

def erm_interval(S):
    gain, best, run, start = 0, None, 0, None
    for x, j, k in groups(S):
        if start is None or run <= 0:
            run, start = j - k, x
        else:
            run += j - k
        if run > gain:
            gain, best = run, (start, x)
    return best, sum(y for _, y in S) - gain

def risk(xs, a=0.55, b=0.9):
    junk = [x for x in xs if a <= x <= b]
    return (min(junk) - a) + (b - max(junk)) if junk else b - a

rng = random.Random(1)
bad = sum(risk([rng.random() for _ in range(148)]) > 0.05
          for _ in range(10_000))
print(bad / 10_000)
```

O programa imprime `0.0056`. Na tarefa 2: mover uma ponta entre dois scores vizinhos não muda nenhum rótulo em \(S\), então toda rotulagem que um intervalo consegue fazer já é feita com as pontas em scores de treino. O intervalo vazio a gente acrescenta à mão.
:::

### Problemas

::: pencil
**Caixas em mais dimensões.** Agora uma mensagem traz \(n\) scores, e uma regra de caixa diz spam quando cada score está na faixa dele. Mostre que a dimensão VC dessas caixas é \(2n\).

:::: answer Confira
**Pelo menos \(2n\).** Pegue os \(2n\) pontos com uma coordenada \(+1\) ou \(-1\) e as outras 0. Cada um se destaca numa direção própria, então, para qualquer escolha de pontos de spam, encolha a caixa \([-1, 1]^n\) nas faces dos outros: um \(+1\) excluído no eixo \(i\) ganha limite superior 0 ali, um \(-1\) excluído ganha limite inferior 0. Se não há spam, use uma caixa bem longe.

**No máximo \(2n\).** Pegue \(2n + 1\) pontos quaisquer. Em cada eixo, escolha um ponto com a menor e um com a maior coordenada. São no máximo \(2n\) escolhidos, então sobra um ponto. Uma caixa que contém todos os escolhidos cobre a amplitude inteira de cada eixo, então contém o que sobrou também.
::::
:::

::: pencil
**Intervalos com sinal.** Um intervalo com sinal tem pontas \(a \le b\) e um sinal \(s \in \{0, 1\}\): rótulo \(s\) dentro de \([a, b]\) e \(1 - s\) fora. Ache a dimensão VC dessa classe, com as duas metades da prova.

:::: answer Confira
É 3. Ao longo dos pontos em ordem, um intervalo com sinal dá um bloco de \(s\) cercado de \(1 - s\), então o rótulo muda no máximo duas vezes. Em 3 pontos, cada uma das 8 rotulagens muda no máximo duas vezes, e todas têm esse formato, então todas são feitas: fragmentado. Em 4 pontos quaisquer em ordem, \((1,0,1,0)\) muda três vezes, então nenhum conjunto de 4 pontos é fragmentado.
::::
:::
