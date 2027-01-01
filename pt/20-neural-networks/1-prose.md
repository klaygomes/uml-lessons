# Redes neurais

## O filtro que ache as próprias pistas

O seu filtro de faturas da lição 19 vai para o ar com certificado, um teto provado para os erros dele em e-mail que ele não viu, e a vida fica boa por um tempo. Aí chega um tipo novo de spam, e todo filtro que você tem deixa passar.

Você puxa algumas centenas dessas mensagens e lê. Não tem palavra que entregue, nem lista de remetentes que pegue. Então uma colega desenha o gráfico de dois números que o servidor de e-mail já anota de toda mensagem, sem ninguém ter inventado feature nenhuma: **a hora do envio** e **o tamanho**. Estique cada um para ir de −1 a 1, e a mensagem vira um ponto \(u = (u_1, u_2)\) num quadrado. Aqui, \(u_1\) é a hora do envio (−1 no começo do dia, 1 no fim) e \(u_2\) é o tamanho (−1 para a mensagem mais curta, 1 para a mais longa). Vamos chamar esses dois números de **sinais crus**.

E lá está o spam novo, dentro de um triângulo inclinado com vértices em \((-0.6, -0.6)\), \((0.6, -0.2)\) e \((-0.2, 0.6)\). O triângulo cobre 16% do quadrado. Dentro dele, tudo é spam. Fora, tudo é ok, a não ser por 2% das mensagens, que os usuários rotulam sem prestar atenção.

Por que todo filtro antigo deixa passar? Para começar, nenhum deles nunca olhou para esses dois números. (Uma árvore ou uma votação de vizinhos conseguiria aprender alguma coisa com eles, mas ninguém tinha entregado os dois números para elas.) E o remédio de sempre não ajuda muito: uma feature feita à mão, como “enviada de manhã”, corta o quadrado com uma reta em pé ou deitada. Um semiespaço, a ferramenta da lição 9a, corta com uma reta inclinada. Um triângulo é o que fica dentro de *três* retas ao mesmo tempo.

Olhe para trás, para todos os filtros que você montou. Cada feature em que eles se apoiam foi alguém que inventou: os quatro bits da lição 1, as contagens de palavras, os scores da lição 19. **Será que um filtro consegue inventar as próprias features**, direto dos sinais crus, e aprender em cima delas a regra do spam, tudo a partir de e-mail rotulado? É isso que faz uma rede neural, um tipo de aprendiz (o programa que aprende com os exemplos). Hoje você vai montar uma na mão, fazer no lápis um único passo de treino e conseguir um certificado para ela: um teto para os erros em mensagens novas, provado, que vale com 95% de confiança.

## Três retas e uma mensagem

Primeiro o menor caso: um lado do triângulo. Chame de lado 1. É a reta em que \(3u_1 - u_2 + 1.2\) vale 0, e o triângulo fica onde esse número é positivo. Então aqui vai uma maquininha. Multiplique os dois sinais por 3 e por −1, some 1,2 e responda +1 se o total for positivo e −1 se não for. Na mensagem \((0.3, -0.1)\) o total é \(0.9 + 0.1 + 1.2 = 2.2\). Positivo, então ela diz +1.

Essa máquina você já conhece: é um semiespaço. Mas olhe para a resposta dela de um jeito novo. “Esta mensagem está do lado de dentro do lado 1” é um fato sobre a mensagem que não estava nos seus dados um instante atrás. É uma feature nova, e ninguém precisou pensar num nome para ela.

Monte mais duas máquinas para os outros dois lados: pesos −1 e 3 com a constante 1,2, e depois pesos −1 e −1 com a constante 0,4. Agora toda mensagem tem três features novas, e ela está no triângulo exatamente quando as três são +1. Uma última máquina resolve isso. Ela soma as três features, subtrai 2 e pega o sinal. Com as três +1, dá \(3 - 2 = 1\). Basta um −1 para dar no máximo \(1 + 1 - 1 - 2 = -1\). É um AND lógico.

[[diagram:hidden-features]]

::: pencil
Chega uma mensagem à tarde, um pouco mais longa que a média: \((0.5, 0.5)\). Passe a mensagem pelas quatro máquinas na mão. Quais são as três features dela, e qual é o veredito?

:::: answer Confira
As features são \(+1, +1, -1\), a partir dos totais \(2.2\), \(2.2\) e \(-0.5 - 0.5 + 0.4 = -0.6\). A última máquina recebe \(1 + 1 - 1 - 2 = -1\): ok. A mensagem passou do lado comprido.
::::
:::

::: fold As mesmas quatro máquinas em Python, com seis mensagens
```python
def sign(a):
    return 1 if a > 0 else -1

hidden = [(3, -1, 1.2), (-1, 3, 1.2), (-1, -1, 0.4)]

def network(u1, u2):
    o = [sign(w1 * u1 + w2 * u2 + b) for w1, w2, b in hidden]
    return o, sign(sum(o) - 2)

for u in [(0, 0), (0.3, -0.1), (-0.4, -0.4),
          (0.5, 0.5), (-0.8, 0), (-0.9, -0.9)]:
    print(u, *network(*u))
```

Ele imprime

```
(0, 0) [1, 1, 1] 1
(0.3, -0.1) [1, 1, 1] 1
(-0.4, -0.4) [1, 1, 1] 1
(0.5, 0.5) [1, 1, -1] -1
(-0.8, 0) [-1, 1, 1] -1
(-0.9, -0.9) [-1, -1, 1] -1
```

Cada linha é uma mensagem, as três features novas dela e o rótulo (+1 spam, −1 ok). A mensagem \((-0.8, 0)\), cedo e de tamanho médio, falha no lado 1. A \((-0.9, -0.9)\), bem cedo e bem curta, falha em dois lados.
:::

Pare e olhe o que acabou de acontecer. Quatro máquinas, nenhuma fazendo nada mais esperto que “pesar, somar e pegar o sinal”, fizeram o que nenhum semiespaço sozinho consegue. Três delas transformaram dois sinais crus em três features úteis, e a quarta combinou as três. E as features saíram de uns pesos e de mais nada. **Se desse para aprender os pesos a partir de e-mail rotulado, as features se montariam sozinhas.** Guarde essa ideia e vá brincar com as retas.

[[lab]]

## O que faz uma camada

Aqui está a ideia inteira, antes de qualquer símbolo. **Cada neurônio da primeira camada traça uma reta no quadrado e responde a uma pergunta: de que lado da minha reta está esta mensagem? A camada seguinte nunca vê a mensagem. Ela só combina essas respostas em respostas novas.** Uma camada é uma fileira de neurônios, e cada fileira transforma os números de baixo em números mais úteis.

Agora os nomes, só os necessários. Cada maquininha é um **neurônio**. Ele multiplica cada número que recebe por um **peso** só daquele número, soma tudo e passa o total por uma função fixa, escrita \(\sigma\) (sigma) e chamada **função de ativação**. Uma delas você já usou: a **sign** (a função sinal) responde +1 se o total \(a\) é positivo e −1 caso contrário, o sim ou não do seu triângulo. A outra de que você vai precisar é suave. A **sigmoide**, \(1/(1 + e^{-a})\), sobe de 0 a 1 e vale \(1/2\) em \(a = 0\). Em \(a = 0.4\) ela diz \(0.599\). Daqui em diante, fórmula com \(\sigma\) quer dizer a sigmoide, e é essa suavidade que vai nos salvar na hora de treinar.

Embaixo da primeira camada ficam os sinais, mais um **neurônio constante** que sempre diz 1, de modo que o termo de viés vira só mais um peso. O número de camadas acima dos sinais é a **profundidade** da rede: o seu detector de triângulo tem profundidade 2.

A fiação é fixada antes de você ver qualquer dado, e **aprender é só escolher os pesos**. Mesmos fios, outros pesos, outro filtro. Com −2 na última constante, o seu detector diz spam dentro do triângulo. Troque por +2, e ele diz spam quando *qualquer* lado é satisfeito.

::: fold A mesma coisa, escrita direito: grafo, passagem para a frente e classe
**Definição (rede feedforward).** Uma **rede neural feedforward** é um grafo direcionado \(G = (V, E)\) sem ciclos, uma **função de pesos** \(w: E \to \mathbb R\) e uma função de ativação \(\sigma: \mathbb R \to \mathbb R\).

O conjunto \(V\) guarda os neurônios. O conjunto \(E\) guarda as setas, chamadas **arestas**: a aresta \((v, v')\) diz que a saída de \(v\) alimenta \(v'\). A função de pesos dá a cada aresta um número real só dela, e “sem ciclos” quer dizer que, seguindo as setas, você nunca dá uma volta.

**Definição (camadas).** Numa rede em camadas, \(V\) se divide em **camadas** \(V_0, V_1, \dots, V_T\), disjuntas e não vazias, e toda aresta vai de alguma camada \(V_{t-1}\) para a seguinte, \(V_t\).

- \(V_0\) é a **camada de entrada**: um neurônio por sinal cru, que entrega aquele sinal, mais um **neurônio constante**, que sempre entrega 1. Com \(n\) sinais, \(V_0\) tem \(n + 1\) neurônios.
- \(V_1, \dots, V_{T-1}\) são as **camadas ocultas**, cujas saídas não são nem a entrada nem a resposta. Cada uma pode ter um neurônio constante só dela.
- \(V_T\) é a **camada de saída**.

As constantes 1,2, 1,2, 0,4 e −2 do seu detector de triângulo são simplesmente os pesos das arestas que saem dos neurônios constantes. Três números descrevem o formato de uma rede: a **profundidade** \(T\), o **tamanho** \(|V|\) (as barras contam elementos) e a **largura** \(\max_t |V_t|\), o número de neurônios da camada mais larga. O detector tem profundidade 2, tamanho \(3 + 4 + 1 = 8\) e largura 4.

Um neurônio constante oculto não tem arestas chegando. Um neurônio sem arestas chegando recebe total 0, então, pela definição, entrega \(\sigma(0)\): isso é −1 para a *sign* e \(1/2\) para a sigmoide, e não 1. Para essas duas ativações não faz diferença, porque qualquer constante diferente de zero dá conta: você pode escalar ou trocar o sinal dos pesos das arestas que saem dele. Por isso escrevemos que todo neurônio constante oculto entrega 1. (Um neurônio de limiar tem \(\sigma(0) = 0\), e aí o truque falha. Não colocamos nenhum numa rede aqui.)

Uma terceira ativação, o **limiar** \(\mathbb 1[a > 0]\), responde 1 se \(a > 0\) e 0 caso contrário. As camadas são numeradas de baixo para cima, o neurônio \(i\) da camada \(t\) é \(v_{t,i}\), e elas são calculadas uma depois da outra, de baixo para cima, começando com \(o_{0,i}(x) = x_i\) para os sinais e \(o_{0,n+1}(x) = 1\) para a constante.

::: formula
\[ \begin{aligned} \part{input}{a_{t+1,j}(x)} &= \part{sum}{\sum_{r \,:\, (v_{t,r},\, v_{t+1,j}) \in E}} \part{weight}{w\big((v_{t,r}, v_{t+1,j})\big)}\, \part{below}{o_{t,r}(x)}, \\ \part{out}{o_{t+1,j}(x)} &= \part{act}{\sigma}\big(a_{t+1,j}(x)\big). \end{aligned} \]

```python
import math

<<act|sigma = lambda a: 1 / (1 + math.exp(-a))>>
<<below|below = [0.5, -0.5, 1.0]>>
<<weight|weights = [1.0, -1.0, 0.0]>>
<<input|a>> = <<sum|sum(<<weight|w>> * <<below|o>> for w, o in zip(weights, below))>>
<<out|o>> = <<act|sigma>>(a)
print(a, round(o, 4))
```

```text
1.0 0.7311
```

- below: A saída do neurônio \(r\) da camada de baixo, já calculada.
  Here: para \(v_{1,1}\), os dois sinais, 0,5 e −0,5, e depois a constante 1.
- weight: O número na aresta que sobe do neurônio \(r\) até o nosso.
  Here: 1, −1 e 0.
- sum: Some sobre todo \(r\) cuja aresta até o nosso neurônio está no grafo. Neurônio que não está ligado a ele não conta, e é por isso que o código só lista os ligados.
  Here: \(0.5 + 0.5 + 0\).
- input: A soma ponderada que chega ao neurônio.
  Here: \(a_{1,1} = 1.0\).
- act: A função de ativação, aplicada a esse número.
  Here: a sigmoide.
- out: O que o neurônio passa para a camada de cima.
  Here: \(o_{1,1} = 0.7311\).
- all: **Um neurônio soma as saídas ligadas a ele, cada uma vezes o peso do seu fio, e passa o total pela ativação.**
  Here: entra 1,0 e sai 0,7311.
:::

Fixados o grafo, a ativação e os pesos, a rede é uma função \(h_{V,E,\sigma,w}\) dos \(n\) sinais crus para as saídas da camada de cima. A tripla \((V, E, \sigma)\) é a **arquitetura**.

**Definição (a classe de uma arquitetura).** \(\mathcal H_{V,E,\sigma}\) é o conjunto de todas as funções que a arquitetura calcula quando os pesos variam:

::: formula
\[ \begin{aligned} \part{class}{\mathcal H_{V,E,\sigma}} = \{\, &\part{net}{h_{V,E,\sigma,w}} \;:\; \\ &\part{weights}{w \text{ é uma aplicação de } E \text{ em } \mathbb R} \,\}. \end{aligned} \]

```python
def sign(a):
    return 1 if a > 0 else -1

def <<net|h(w, u)>>:
    hidden, out = w
    o = [sign(a * u[0] + b * u[1] + c) for a, b, c in hidden]
    return sign(sum(v * x for v, x in zip(out, o + [1])))

sides = [(3, -1, 1.2), (-1, 3, 1.2), (-1, -1, 0.4)]
<<weights|w_and = (sides, (1, 1, 1, -2))>>
<<weights|w_or = (sides, (1, 1, 1, 2))>>
<<class|for u in [(0, 0), (0.5, 0.5), (-0.9, -0.9)]:>>
    print(u, h(w_and, u), h(w_or, u))
print(sum(len(r) for r in sides) + len(w_and[1]))
```

```text
(0, 0) 1 1
(0.5, 0.5) -1 1
(-0.9, -0.9) -1 1
13
```

- net: A função que você obtém depois que todo peso tem um valor.
  Here: `h`, para a arquitetura do triângulo.
- weights: Um número real por aresta. Cada escolha de números é uma escolha de \(w\).
  Here: duas escolhas que têm em comum os nove primeiros pesos e diferem num número, o −2 ou o +2.
- class: Junte as funções de todas as escolhas de \(w\). Os dois-pontos se leem “tais que”.
  Here: o programa só consegue experimentar dois membros, `w_and` e `w_or`.
- all: **Toda função que dá para obter de uma fiação fixa e uma ativação fixa escolhendo os pesos.**
  Here: um membro desta classe é descrito por 13 números reais, que é a quantidade de arestas.
:::
:::

## Uma camada a mais, uma forma nova

Escolher uma classe é escolher um viés indutivo, então está na hora das perguntas da lição 5. Até onde um filtro desses consegue chegar perto da verdade? De quantos rótulos ele precisa? E dá para achar bons pesos? Vamos responder nessa ordem.

No quadrado dos sinais crus, cada neurônio de *sign* oculto é um semiespaço. Um AND em cima diz +1 exatamente na região que fica do lado de dentro de todas as retas. Essa região é um **politopo convexo**, no plano um polígono sem reentrâncias. Então \(k\) neurônios de reta mais uma constante dão qualquer politopo convexo de \(k\) lados. Spam em duas manchas separadas, ou numa forma com reentrâncias? Acrescente uma camada: um AND por politopo e um OR no topo. Agora você tem qualquer **união de politopos**, e com uma quantidade suficiente deles dá para chegar perto de qualquer forma que você consiga desenhar.

[[diagram:polytopes]]

::: fold As duas portas são um único neurônio de *sign*: o lema, conferido em 510 entradas
**Lema (um neurônio de *sign* é uma porta AND ou uma porta OR).** Alimente um neurônio de *sign* com \(k\) valores, cada um +1 ou −1, por \(k\) arestas, e acrescente uma aresta vinda de um neurônio constante. Uma escolha de pesos faz o neurônio responder +1 só quando todos os \(k\) valores são +1; outra faz ele responder +1 assim que um deles for:

::: formula
\[ \begin{aligned} \part{and}{\bigwedge_{i=1}^k x_i} &= \operatorname{sign}\Big( \part{andbar}{1 - k} + \part{sum}{\sum_{i=1}^k x_i} \Big), \\ \part{or}{\bigvee_{i=1}^k x_i} &= \operatorname{sign}\Big( \part{orbar}{k - 1} + \sum_{i=1}^k x_i \Big). \end{aligned} \]

```python
def sign(a):
    return 1 if a > 0 else -1

x = [1, 1, -1]
k = len(x)
<<sum|total = sum(x)>>
<<and|both = sign(<<andbar|1 - k>> + total)>>
<<or|either = sign(<<orbar|k - 1>> + total)>>
print(total, both, either)
```

```text
1 -1 1
```

- sum: O número de entradas +1 menos o número de entradas −1.
  Here: \(1 + 1 - 1 = 1\).
- andbar: O AND põe o sarrafo tão alto que só a casa cheia passa.
  Here: \(1 - 3 = -2\), o −2 do seu triângulo.
- and: \(\bigwedge\) quer dizer “todos são +1”, com +1 valendo verdadeiro.
  Here: \(\operatorname{sign}(-2 + 1) = -1\).
- orbar: O OR põe o sarrafo tão baixo que um +1 basta.
  Here: \(3 - 1 = 2\).
- or: \(\bigvee\) quer dizer “pelo menos um é +1”.
  Here: \(\operatorname{sign}(2 + 1) = 1\).
- all: **Um −1 afunda um neurônio AND; um +1 levanta um neurônio OR.**
  Here: dois +1 e um −1 dão AND não, OR sim.
:::

*Prova.* Se todas as entradas são +1, a soma é \(k\). Se exatamente \(j \ge 1\) delas são −1, a soma é \(k - 2j \le k - 2\). Para o AND, todas +1 dão \(1 - k + k = 1 > 0\), e qualquer −1 dá no máximo \(1 - k + k - 2 = -1\). Para o OR é a imagem no espelho: todas −1 dão \(k - 1 - k = -1\), e qualquer +1 dá pelo menos \(k - 1 + (2 - k) = 1\). \(\blacksquare\)

Uma negação é um único peso −1. E aqui vai toda entrada, para \(k\) de 1 a 8:

```python
import itertools

def sign(a):
    return 1 if a > 0 else -1

checked = 0
for k in range(1, 9):
    for x in itertools.product([-1, 1], repeat=k):
        conj = 1 if all(v == 1 for v in x) else -1
        disj = 1 if any(v == 1 for v in x) else -1
        assert sign(1 - k + sum(x)) == conj
        assert sign(k - 1 + sum(x)) == disj
        checked += 1
print(checked)
```

Ele imprime `510`.
:::

::: fold A rede de profundidade 3 para uma estrela de seis pontas, conferida em 40.401 mensagens
Pegue o triângulo e a imagem espelhada dele pelo centro do quadrado (as mesmas três retas, com os pesos que vêm dos sinais negados). A camada 1 tem as seis retas, a camada 2 tem um AND por triângulo, e a saída é o OR dos dois.

```python
def sign(a):
    return 1 if a > 0 else -1

T1 = [(3, -1, 1.2), (-1, 3, 1.2), (-1, -1, 0.4)]
T2 = [(-w1, -w2, b) for w1, w2, b in T1]

def score(w, u):
    return w[0] * u[0] + w[1] * u[1] + w[2]

def inside(T, u):
    return all(score(w, u) > 0 for w in T)

def depth_three(u):
    o1 = [sign(score(w, u)) for w in T1 + T2]
    o2 = [sign(sum(o1[:3]) - 2), sign(sum(o1[3:]) - 2)]
    return sign(sum(o2) + 1)

grid = [(i / 100 - 1, j / 100 - 1)
        for i in range(201) for j in range(201)]
truth = [1 if inside(T1, u) or inside(T2, u) else -1
         for u in grid]
print(sum(depth_three(u) != t for u, t in zip(grid, truth)))
print(round(sum(t == 1 for t in truth) / len(grid), 2))
```

Ele imprime `0` erros e depois `0.22`: a estrela cobre 22% do quadrado.
:::

Os desenhos são bonitos, mas a sala de correio funciona com bits, e aqui a notícia é melhor ainda. **Uma rede de *sign* com uma camada oculta calcula qualquer regra que exista sobre \(n\) entradas de sim ou não.** O truque é quase trapaça: dê um neurônio oculto a cada entrada que deve ser rotulada como spam, faça ele disparar naquela entrada e em nenhuma outra, e deixe a saída fazer o OR de todos.

Um neurônio por entrada de spam pode significar perto de \(2^n\) neurônios. Será que é só um truque preguiçoso? Não quando uma única fiação tem que servir para todas as regras: aí ela precisa de uma quantidade exponencial de neurônios, ligue como ligar. A prova está num bloco fechado mais adiante, na hora de contar.

E tem mais: **o que um programa calcula depressa, uma rede de tamanho modesto também calcula**, porque um programa que termina a tempo pode ser desenrolado em portas AND, OR e NOT, e cada porta é um neurônio.

::: fold Toda função booleana em profundidade 2, e programas rápidos em redes pequenas
Um computador guarda cada número em \(b\) bits, então tudo o que ele calcula a partir de \(n\) números é na verdade calculado a partir de \(nb\) bits. Uma **função booleana** recebe \(n\) bits, cada um escrito como +1 ou −1, e responde +1 ou −1. Existem \(2^{2^n}\) delas, 256 já para \(n = 3\). Quais uma rede de *sign* consegue calcular?

**Afirmação (para bits, uma camada oculta basta).** Para cada número de entradas \(n\) existe uma fiação \((V, E)\) de profundidade 2 cujos pesos de *sign* podem ser ajustados para dar a regra que você quiser de \(\{\pm 1\}^n\) em \(\{\pm 1\}\): a classe \(\mathcal H_{V,E,\operatorname{sign}}\) contém todas.

O truque em uma linha: dê um neurônio oculto a cada entrada que deve ser rotulada +1 e faça o OR desses neurônios. Para reconhecer o padrão \(u = (1, 1, -1)\), um neurônio conta concordâncias menos discordâncias e exige nota máxima. No \(u\) em si, a contagem é 3; qualquer outra coisa tira no máximo 1.

*Prova.* Tome \(|V_0| = n + 1\), \(|V_1| = 2^n + 1\) e \(|V_2| = 1\), com todas as arestas possíveis entre camadas vizinhas. Fixe uma função \(f\), e sejam \(u_1, \dots, u_k\) as entradas que ela rotula +1.

Antes, um fato sobre vetores de \(\pm 1\). O produto interno \(\langle x, u \rangle = \sum_{i=1}^n x_i u_i\) soma \(n\) termos, cada um +1 onde \(x\) e \(u\) concordam e −1 onde diferem. Se \(x = u\), ele vale \(n\). Se \(x \neq u\), pelo menos um termo é −1, então ele é no máximo \((n - 1) - 1 = n - 2\).

::: formula
\[ \begin{aligned} \part{g}{g_i(x)} &= \operatorname{sign}\big(\part{match}{\langle x, u_i \rangle} - \part{bar}{n + 1}\big), \\ \part{f}{f(x)} &= \operatorname{sign}\Big( \part{sum}{\sum_{i=1}^k g_i(x)} + \part{lift}{k - 1} \Big). \end{aligned} \]

```python
def sign(a):
    return 1 if a > 0 else -1

n, x = 3, (1, -1, 1)
us = [(1, 1, -1), (1, -1, 1), (-1, -1, -1)]
<<match|score = [sum(a * b for a, b in zip(x, u)) for u in us]>>
<<g|g = [sign(s <<bar|- n + 1>>) for s in score]>>
<<f|out = sign(<<sum|sum(g)>> <<lift|+ len(us) - 1>>)>>
print(score, g, out)
```

```text
[-1, 3, -1] [-1, 1, -1] 1
```

- match: O quanto a entrada concorda com o padrão guardado \(u_i\).
  Here: um 3 perfeito no segundo padrão, −1 nos outros.
- bar: Colocado logo abaixo da nota máxima.
  Here: \(-3 + 1 = -2\).
- g: O detector do padrão \(i\). Ele diz +1 só no próprio padrão.
  Here: só o segundo dispara.
- sum: Some os \(k\) detectores.
  Here: \(-1 + 1 - 1 = -1\).
- lift: A constante do OR: um +1 basta.
  Here: \(3 - 1 = 2\).
- f: O neurônio de saída.
  Here: \(\operatorname{sign}(-1 + 2) = 1\).
- all: **Um neurônio por entrada de spam reconhece exatamente aquela entrada, e a saída diz spam se algum deles reconhecer.**
  Here: \(x\) é um dos três padrões, então spam.
:::

Por que funciona para todo \(x\): o neurônio \(g_i\) recebe \(n - n + 1 = 1\) quando \(x = u_i\), e no máximo \(n - 2 - n + 1 = -1\) caso contrário, então entrega +1 exatamente em \(u_i\). Os pesos dele são as coordenadas de \(u_i\) nas arestas que vêm dos sinais e \(-n + 1\) na aresta que vem da constante. Dê esses pesos aos neurônios ocultos \(1, \dots, k\). Aos outros neurônios ocultos, dê pesos inofensivos (todos zero, para entregarem \(\operatorname{sign}(0) = -1\), com peso 0 nas arestas até a saída), e faça do último neurônio oculto uma constante 1, com peso 1 na aresta que vem da constante de entrada e 0 nas outras.

Na saída, se \(x\) é um dos \(u_i\), exatamente um \(g_i\) é +1 e \(k - 1\) são −1, então o total é \(1 - (k - 1) + k - 1 = 1\): saída +1. Se \(x\) não é nenhum deles, todos os \(k\) são −1 e o total é \(-k + k - 1 = -1\): saída −1. Se \(k = 0\), a soma vazia é 0 e o total é −1, o que está certo para a função que é sempre −1. A aresta de cada \(g_i\) até a saída tem peso 1, e a aresta que vem da constante oculta tem peso \(k - 1\). \(\blacksquare\)

[[diagram:boolean-depth-two]]

O Python consegue montar essa rede para todas as 256 funções de três bits e conferir cada uma em todas as entradas:

```python
import itertools

def sign(a):
    return 1 if a > 0 else -1

n = 3
cube = list(itertools.product([-1, 1], repeat=n))

def depth_two(f):
    us = [u for u in cube if f[u] == 1]
    def h(x):
        g = [sign(sum(a * b for a, b in zip(x, u)) - n + 1)
             for u in us]
        return sign(sum(g) + len(us) - 1)
    return h

count = 0
for labels in itertools.product([-1, 1], repeat=len(cube)):
    f = dict(zip(cube, labels))
    h = depth_two(f)
    count += all(h(x) == f[x] for x in cube)
print(count, 2 ** len(cube))
```

Ele imprime `256 256`.

**Programas.** AND, OR e NOT são as portas de um **circuito booleano**, e um programa que termina dentro de um número conhecido de passos pode ser desenrolado num circuito, passo depois de passo.

**Fato (programas rápidos cabem em redes pequenas).** Pegue um programa, formalmente uma máquina de Turing, que com \(n\) bits de entrada sempre responde em no máximo \(T(n)\) passos. Alguma rede de *sign* com no máximo \(c\,T(n)^2 + b\) neurônios dá as mesmas respostas, em que os números \(b\) e \(c\) são os mesmos para todo \(n\).

Não vamos provar: é um resultado padrão sobre circuitos, não sobre aprendizado. Então os preditores que rodam em tempo polinomial ficam todos em classes de redes de tamanho polinomial.
:::

## De trás para a frente

Então os pesos existem. Como achar? A *sign* não ajuda: empurre um peso um pouquinho, e a saída não se mexe ou dá um salto. Para treinar, trocamos a função *sign* pela sigmoide e usamos uma perda sem degraus, que desce de leve. O rótulo volta a ser 1 para spam e 0 para ok, e uma resposta paga **metade do quadrado do desvio**. O que importa, no fim, é a média disso em todo o e-mail.

O plano é o SGD da lição 14a: sorteie um exemplo, ache a inclinação da perda dele para cada peso e dê um passinho ladeira abaixo. O único problema novo é a inclinação. Então vamos calcular na mão, numa rede tão pequena que dá para fazer na mão: dois sinais, dois neurônios no meio e um em cima.

[[diagram:layered-graph]]

O neurônio \(i\) da camada \(t\) é \(v_{t,i}\), contando as camadas a partir dos sinais. O total que ele recebe é \(a_{t,i}\), e o que ele diz é a saída, \(o_{t,i} = \sigma(a_{t,i})\). Então, na figura, \(v_{1,1}\) recebe 1,0 e diz 0,7311. Agora pegue uma mensagem spam, \(x = (0.5, -0.5)\) com \(y = 1\), e passe a mensagem pela rede até o topo.

[[diagram:forward]]

A rede diz 0,8299, e a perda é \(\tfrac12 (0.8299 - 1)^2 \approx 0.01448\). Nada mau, mas não é 1. Para que lado você deve girar o peso 2, na aresta do neurônio oculto \(v_{1,1}\) até a saída?

Faça três perguntas simples, cada uma respondida por um número da sua própria rede.

1. **A resposta errou por quanto?** Saída menos rótulo: \(o_2 - y = -0.1701\). É exatamente a velocidade com que metade do quadrado do desvio muda quando a saída se mexe (a metade está ali para a conta sair limpa assim). É negativo: mais saída, menos desvio.
2. **Quanto o neurônio de saída reage neste ponto?** Quanto a saída dele se mexe quando o total se mexe. Numa sigmoide, isso é o valor vezes um menos o valor (está provado num bloco dobrado mais abaixo): \(0.8299 \cdot 0.1701 = 0.1412\).
3. **O que veio pelo fio?** O peso multiplica \(o_{1,1} = 0.7311\), então cada unidade a mais no peso faz o total andar isso.

Taxas em cadeia se multiplicam: \((-0.1701) \cdot 0.1412 \cdot 0.7311 = -0.0176\). **Então aumente o 2.** Uma inclinação negativa diz que subir este peso diminui o desvio, e faz sentido: você quer mais saída, e o fio carrega um número positivo. Dê um passinho contra a inclinação, aqui a metade dela (o tamanho do passo é escolha sua), de 2 para 2,0088, e passe a mensagem de novo. A saída vai de 0,8299 para 0,8308, e a perda de 0,01448 para 0,01432. O erro diminuiu.

Agora dê nome às peças. O quanto a perda depende da saída de um neurônio é a **culpa** desse neurônio, escrita \(\delta_{t,i}\): para o neurônio de saída é só \(o - y\). E o \(W\) não tem mistério: são os mesmos pesos, escritos numa tabela para cada fileira de arestas, em que \(W_{t-1,i,j}\) fica no fio que sobe do neurônio \(j\) até o neurônio \(i\) da fileira \(t\). As três perguntas viram uma linha.

::: formula
\[ \part{slope}{\frac{\partial\, \text{perda}}{\partial W_{t-1,i,j}}} = \part{blame}{\delta_{t,i}}\; \part{bend}{\sigma'(a_{t,i})}\; \part{wire}{o_{t-1,j}}. \]

```python
<<blame|blame = -0.1701>>
o2 = 0.8299
<<bend|bend = o2 * (1 - o2)>>
<<wire|wire = 0.7311>>
<<slope|slope>> = blame * bend * wire
print(round(bend, 4), round(slope, 4))
```

```text
0.1412 -0.0176
```

- blame: A culpa do neurônio que o peso alimenta. No topo, é simplesmente \(o - y\).
  Here: −0,1701. Negativa, porque mais saída quer dizer menos perda.
- bend: O quanto aquele neurônio reage agora: a inclinação da sigmoide, \(\sigma(a)(1 - \sigma(a))\).
  Here: 0,1412.
- wire: O valor que viaja pela aresta.
  Here: \(o_{1,1} = 0.7311\).
- slope: \(W_{t-1,i,j}\) é o peso na aresta que sobe de \(v_{t-1,j}\) até \(v_{t,i}\), e \(\partial\) indica uma derivada parcial: cutuque só este peso e segure todos os outros.
  Here: −0,0176.
- all: **A inclinação de um peso é a culpa do neurônio que ele alimenta, vezes o quanto esse neurônio reage, vezes o valor no fio.**
  Here: a inclinação é negativa, então aumentar o peso 2 faz a perda cair.
:::

Agora, mais um passo para baixo no mesmo caminho, até os pesos que alimentam \(v_{1,1}\). Esse neurônio só chega à perda passando pela saída, através do peso 2 dele. Então a culpa dele é a culpa da saída, carregada fio abaixo: peso vezes o quanto reage vezes culpa, \(\delta_{1,1} = 2 \cdot 0.1412 \cdot (-0.1701) \approx -0.0480\). Essa distribuição de culpa de cima para baixo se chama **backpropagation** (retropropagação). (Um neurônio que alimenta vários outros soma o que volta de todos.)

::: pencil
Termine o caminho você. O peso do sinal \(u_1 = 0.5\) até \(v_{1,1}\) é 1, e o quanto \(v_{1,1}\) reage é \(\sigma'(a_{1,1}) = 0.1966\). Qual é a inclinação desse peso, e para que lado você gira?

:::: answer Confira
Culpa vezes o quanto reage vezes o fio: \((-0.048) \cdot 0.1966 \cdot 0.5 \approx -0.0047\). Negativa, então aumente o 1. Você acabou de fazer backpropagation numa rede.
::::
:::

Faça isso para os nove pesos, subtraia de cada um \(0.5\) vezes a inclinação dele e passe a mensagem de novo. A saída sobe de 0,8299 para 0,8332, e a perda cai de 0,01448 para 0,01391. **Isso é uma rede neural aprendendo.** É um passinho minúsculo, e o treino leva muitos milhares deles. Quer ver? Aqui estão três neurônios de feature aprendendo o seu triângulo a partir de 12.000 mensagens rotuladas. Nada para provar por enquanto, é só assistir.

[[lab-watch]]

::: broccoli
Quando o seu backpropagation der números esquisitos, teste do jeito tosco: cutuque um peso em um milionésimo, rode a rede de novo e divida a mudança da perda pelo cutucão. Tem que dar a inclinação. É também por isso que ninguém treina assim: cutucar custa uma passagem para a frente por peso, enquanto o backpropagation tira todas as \(|E|\) inclinações de uma passagem para a frente e uma para trás, em tempo \(O(|V| + |E|)\).
:::

::: fold Backpropagation completo: jacobianas, regra da cadeia e a recursão provada
Três ferramentas do cálculo e depois a recursão.

**Derivadas parciais e a jacobiana.** Para \(f: \mathbb R^n \to \mathbb R\), a **derivada parcial** em relação à coordenada \(i\) em \(\mathbf w\) é a derivada comum, em 0, de \(g(a) = f(w_1, \dots, w_i + a, \dots, w_n)\). O **gradiente** lista todas as \(n\). Para \(f: \mathbb R^n \to \mathbb R^m\), a **jacobiana** \(J_{\mathbf w}(f)\) é a tabela \(m \times n\) cuja entrada na linha \(i\), coluna \(j\), é a derivada parcial da saída \(i\) em relação à entrada \(j\). Com uma saída só, é o gradiente escrito como linha.

Precisamos de duas jacobianas. Uma aplicação linear \(f(\mathbf w) = A\mathbf w\) tem jacobiana \(A\): a saída \(i\) é \(\sum_j A_{ij} w_j\), cuja derivada em \(w_j\) é \(A_{ij}\). E aplicar a sigmoide a cada coordenada de um vetor \(\boldsymbol\theta\) tem jacobiana diagonal, \(\operatorname{diag}(\sigma'(\boldsymbol\theta))\): a saída \(i\) depende só de \(\theta_i\). A derivada da sigmoide tem um formato enxuto.

::: formula
\[ \part{slope}{\sigma'(a)} = \part{middle}{\frac{1}{(1 + e^{a})(1 + e^{-a})}} = \part{value}{\sigma(a)}\part{rest}{\big(1 - \sigma(a)\big)}. \]

```python
import math

a = 1.5846
<<value|s = 1 / (1 + math.exp(-a))>>
<<middle|middle = 1 / ((1 + math.exp(a)) * (1 + math.exp(-a)))>>
<<slope|numeric = (1 / (1 + math.exp(-a - 1e-6)) - s) / 1e-6>>
print(round(numeric, 4), round(middle, 4), round(s * <<rest|(1 - s)>>, 4))
```

```text
0.1412 0.1412 0.1412
```

- slope: A derivada da sigmoide. O código a mede cutucando \(a\).
  Here: em \(a_2 = 1.5846\).
- middle: Derive \((1 + e^{-a})^{-1}\) e sai \(e^{-a}/(1 + e^{-a})^2\), que é isto.
  Here: 0,1412.
- value: A própria sigmoide.
  Here: 0,8299.
- rest: Um menos ela, que é igual a \(e^{-a}/(1 + e^{-a})\), então o produto volta a ser \(e^{-a}/(1 + e^{-a})^2\).
  Here: 0,1701.
- all: **A inclinação da sigmoide é o valor dela vezes um menos o valor**, máxima (\(1/4\)) em \(a = 0\) e minúscula lá longe.
  Here: 0,1412 de três jeitos.
:::

**A regra da cadeia.** Para \(g: \mathbb R^k \to \mathbb R^n\) e \(f: \mathbb R^n \to \mathbb R^m\):

::: formula
\[ \part{whole}{J_{\mathbf w}(f \circ g)} = \part{outer}{J_{g(\mathbf w)}(f)}\; \part{inner}{J_{\mathbf w}(g)}. \]

```python
import math

sigma = lambda a: 1 / (1 + math.exp(-a))
A, w, h = [[1.0, -2.0], [0.5, 3.0]], [0.3, -0.1], 1e-6
g = lambda w: [r[0] * w[0] + r[1] * w[1] for r in A]
F = lambda w: [sigma(t) for t in g(w)]
<<outer|outer = [sigma(t) * (1 - sigma(t)) for t in g(w)]>>
<<inner|inner = A>>
chain = [[round(outer[i] * inner[i][j], 4) for j in (0, 1)]
         for i in (0, 1)]
up = lambda j: [w[0] + h * (j == 0), w[1] + h * (j == 1)]
<<whole|numeric = [[round((F(up(j))[i] - F(w)[i]) / h, 4)
            for j in (0, 1)] for i in (0, 1)]>>
print(chain)
print(numeric)
```

```text
[[0.235, -0.47], [0.1243, 0.7458]]
[[0.235, -0.47], [0.1243, 0.7458]]
```

- inner: A jacobiana da primeira aplicação, \(g(\mathbf w) = A\mathbf w\), em \(\mathbf w\).
  Here: o próprio \(A\).
- outer: A jacobiana da segunda aplicação, tomada onde ela é de fato avaliada, em \(g(\mathbf w)\). Na sigmoide ela é diagonal, então o código guarda só a diagonal.
  Here: duas inclinações.
- whole: A jacobiana das duas em sequência, aqui medida cutucando cada coordenada.
  Here: uma tabela 2 por 2.
- all: **Taxas de variação ao longo de uma esteira se multiplicam**, como matrizes.
  Here: \(J_{\mathbf w}(\sigma \circ g) = \operatorname{diag}(\sigma'(A\mathbf w))\, A\), duas vezes.
:::

**Matrizes para as camadas.** Seja \(V_t = \{v_{t,1}, \dots, v_{t,k_t}\}\), de modo que \(k_t = |V_t|\). Junte os pesos entre as camadas \(t\) e \(t + 1\) numa matriz \(W_t\) com \(k_{t+1}\) linhas e \(k_t\) colunas, em que \(W_{t,i,j}\) é o peso da aresta de \(v_{t,j}\) até \(v_{t+1,i}\). Onde não há aresta, ponha uma **aresta fantasma** de peso 0. Isso não muda nada: uma derivada parcial segura todos os outros pesos, e um peso 0 não acrescenta nada a soma nenhuma. Então podemos tratar todo par de neurônios de camadas vizinhas como ligado: as entradas de uma camada são \(\mathbf a_t = W_{t-1} \mathbf o_{t-1}\), e as saídas são \(\mathbf o_t = \sigma(\mathbf a_t)\). Neurônios constantes não recebem pesos e não precisam de inclinação; eles ficam em \(\mathbf o_{t-1}\) com o valor 1.

**Os pesos de uma camada.** Congele tudo menos \(W_{t-1}\), de modo que \(\mathbf o_{t-1}\) fica fixo. Seja \(\ell_t\) a perda como função das saídas da camada \(t\) (“passe estas saídas pelo resto da rede e dê nota ao resultado”). Como função de \(W_{t-1}\), a perda é \(\ell_t(\sigma(W_{t-1}\mathbf o_{t-1}))\). Liste os pesos linha por linha num único vetor \(\mathbf w_{t-1}\). Então \(W_{t-1}\mathbf o_{t-1} = O_{t-1}\mathbf w_{t-1}\), em que a linha \(i\) da matriz \(O_{t-1}\) tem \(\mathbf o_{t-1}\) nas colunas dos pesos que entram no neurônio \(i\), e zeros no resto. A regra da cadeia, aplicada duas vezes, dá

::: formula
\[ \part{all}{J_{\mathbf w_{t-1}}(\text{perda})} = \part{blames}{J_{\mathbf o_t}(\ell_t)}\, \part{bends}{\operatorname{diag}(\sigma'(\mathbf a_t))}\, \part{values}{O_{t-1}}. \]

```python
W0 = [[1.0, -1.0, 0.0], [0.5, 0.5, -0.5]]
o0 = [0.5, -0.5, 1.0]
<<blames|blames = [-0.048049, 0.024025]>>
<<bends|bends = [0.196612, 0.235004]>>
<<values|O = [o0 + [0, 0, 0], [0, 0, 0] + o0]>>
<<all|J = [sum(blames[i] * bends[i] * O[i][c] for i in (0, 1))
     for c in range(6)]>>
w = W0[0] + W0[1]
print([sum(p * q for p, q in zip(row, w)) for row in O])
print([round(x, 4) for x in J])
```

```text
[1.0, -0.5]
[-0.0047, 0.0047, -0.0094, 0.0028, -0.0028, 0.0056]
```

- values: A linha \(i\) multiplica só os pesos do neurônio \(i\), pelos valores que estão nos fios deles.
  Here: duas linhas de seis, e \(O_0 \mathbf w_0\) devolve \(\mathbf a_1 = (1.0, -0.5)\).
- blames: A linha das culpas, \(\boldsymbol\delta_t = J_{\mathbf o_t}(\ell_t)\).
  Here: \(\boldsymbol\delta_1\).
- bends: As inclinações da sigmoide, numa diagonal. O código guarda só a diagonal.
  Here: em \(\mathbf a_1\).
- all: **A entrada de cada peso recolhe uma culpa, um “quanto reage” e um valor de fio**, que é a fórmula da inclinação que você usou na mão.
  Here: todas as seis inclinações que entram na camada oculta.
:::

**A culpa, de cima para baixo.** No topo, \(\ell_T(\mathbf u) = \tfrac12\|\mathbf u - y\|^2\), cujo gradiente é \(\mathbf u - y\), então \(\boldsymbol\delta_T = \mathbf o_T - y\). Abaixo do topo, o que as saídas da camada \(t\) custam é o que elas produzem uma camada acima: \(\ell_t(\mathbf u) = \ell_{t+1}(\sigma(W_t \mathbf u))\). A regra da cadeia em \(\mathbf u = \mathbf o_t\), onde \(W_t \mathbf o_t = \mathbf a_{t+1}\), dá \(\boldsymbol\delta_t = \boldsymbol\delta_{t+1}\operatorname{diag}(\sigma'(\mathbf a_{t+1}))\,W_t\). Escrita uma entrada de cada vez, ela diz que a culpa de um neurônio é a soma, sobre os neurônios que ele alimenta, de peso vezes culpa vezes o quanto o neurônio reage. \(\blacksquare\)

::: formula
\[ \part{mine}{\delta_{t,i}} = \part{sum}{\sum_{j=1}^{k_{t+1}}} \part{weight}{W_{t,j,i}}\, \part{above}{\delta_{t+1,j}}\, \part{bend}{\sigma'(a_{t+1,j})}. \]

```python
<<weight|W = [[2.0]]>>
<<above|blame_above = [-0.1701]>>
<<bend|bend_above = [0.1412]>>
i = 0
<<mine|blame>> = <<sum|sum(<<weight|W[j][i]>> * <<above|blame_above[j]>> * <<bend|bend_above[j]>>
           for j in range(len(W)))>>
print(round(blame, 3))
```

```text
-0.048
```

- weight: A aresta que sobe do nosso neurônio até o neurônio \(j\) da camada de cima.
  Here: 2.
- above: A culpa desse neurônio de cima, já calculada, porque vamos de cima para baixo.
  Here: −0,1701.
- bend: A inclinação da sigmoide nesse neurônio de cima.
  Here: 0,1412.
- sum: Some sobre todos os \(k_{t+1}\) neurônios da camada de cima. (Um neurônio que o nosso não alimenta tem peso 0 aqui.)
  Here: é um só.
- mine: A culpa do nosso neurônio.
  Here: −0,048.
- all: **A culpa de um neurônio é a soma, sobre os neurônios que ele alimenta, de peso vezes culpa vezes o quanto cada um reage.**
  Here: um neurônio em cima, então um produto só.
:::

Aqui estão as duas passagens e todas as nove inclinações da rede pequena:

[[diagram:backprop]]

```python
import math

def sigma(a):
    return 1 / (1 + math.exp(-a))

def d_sigma(a):
    return sigma(a) * (1 - sigma(a))

W0 = [[1.0, -1.0, 0.0], [0.5, 0.5, -0.5]]
W1 = [2.0, -1.0, 0.5]
o0, y = [0.5, -0.5, 1.0], 1.0
a1 = [sum(w * o for w, o in zip(row, o0)) for row in W0]
o1 = [sigma(a) for a in a1] + [1.0]
a2 = sum(w * o for w, o in zip(W1, o1))
delta2 = sigma(a2) - y
delta1 = [W1[i] * delta2 * d_sigma(a2) for i in range(2)]
g1 = [delta2 * d_sigma(a2) * o for o in o1]
g0 = [[delta1[i] * d_sigma(a1[i]) * o for o in o0]
      for i in range(2)]
print(round(delta2, 4), [round(d, 4) for d in delta1])
print([round(g, 4) for g in g1])
print([[round(g, 4) for g in row] for row in g0])
```

Ele imprime

```
-0.1701 [-0.048, 0.024]
[-0.0176, -0.0091, -0.024]
[[-0.0047, 0.0047, -0.0094], [0.0028, -0.0028, 0.0056]]
```
:::

O que você viu é um loop: sorteia um exemplo, roda o backpropagation, dá um passo, e de novo. A receita da lição 14a precisa de quatro mudanças para redes.

- **Comece ao acaso, perto de zero, e não em zero.** Com todos os pesos em 0, e todo neurônio de uma camada ligado aos mesmos vizinhos, os neurônios ocultos calculam a mesma coisa, recebem a mesma inclinação e continuam gêmeos para sempre. A camada inteira age como um neurônio só.
- **Deixe o tamanho do passo \(\eta_i\) mudar** de um passo para outro, como na lição 14b. Sem convexidade, a agenda (*schedule*) de passos pesa mais, e na prática ele é achado na base da tentativa e erro.
- **Fique com os melhores pesos**, julgados num conjunto de validação (lição 11), em vez de tirar a média deles como na lição 14a.
- Se quiser, **multe os pesos grandes**, minimizando \(L_{\mathcal D}(\mathbf w) + \frac{\lambda}{2}\|\mathbf w\|^2\) como na lição 13a.

O gradiente da multa é \(\lambda \mathbf w\), então um passo a partir dos pesos \(\mathbf w^{(i)}\), com \(\mathbf v_i\) sendo o gradiente no exemplo sorteado, é este.

::: formula
\[ \part{next}{\mathbf w^{(i+1)}} = \part{now}{\mathbf w^{(i)}} - \part{step}{\eta_i} \big( \part{grad}{\mathbf v_i} + \part{shrink}{\lambda \mathbf w^{(i)}} \big). \]

```python
<<now|w = [2.0, -1.0, 0.5]>>
<<grad|v = [-0.0176, -0.0091, -0.024]>>
<<step|eta>>, lam = 0.5, 0.01
<<next|w_next>> = [wi - eta * (vi + <<shrink|lam * wi>>) for wi, vi in zip(w, v)]
print([round(x, 4) for x in w_next])
```

```text
[1.9988, -0.9905, 0.5095]
```

- now: Os pesos antes do passo.
  Here: os três pesos que entram na saída.
- grad: As inclinações que o backpropagation acabou de calcular.
  Here: as desses três pesos.
- shrink: O puxão a mais na direção de zero, que vem da multa.
  Here: \(0.01 \cdot 2 = 0.02\) no primeiro peso.
- step: O quanto andar.
  Here: 0,5.
- next: Os pesos depois do passo.
  Here: três números um pouco diferentes.
- all: **Dê o passo contra o gradiente do exemplo e, além disso, encolha cada peso um pouquinho na direção de zero.**
  Here: o primeiro peso foi *para baixo*, embora a inclinação dele diga para cima, porque o encolhimento (0,01) ganhou do empurrão (0,0088).
:::

::: fold A armadilha de começar em zero, com três neurônios ocultos
Aqui, spam quer dizer “do lado de dentro do lado comprido do triângulo”.

```python
import math, random

def sigma(a):
    return 1 / (1 + math.exp(-a))

def sgd(W0, W1, steps, rng, eta=0.5):
    for _ in range(steps):
        u = [rng.uniform(-1, 1), rng.uniform(-1, 1)]
        y = float(-u[0] - u[1] + 0.4 > 0)
        o0 = u + [1.0]
        a1 = [sum(w * o for w, o in zip(r, o0)) for r in W0]
        o1 = [sigma(a) for a in a1] + [1.0]
        o2 = sigma(sum(w * o for w, o in zip(W1, o1)))
        d2 = (o2 - y) * o2 * (1 - o2)
        for i in range(len(W0)):
            d1 = W1[i] * d2 * o1[i] * (1 - o1[i])
            W0[i] = [w - eta * d1 * o for w, o in zip(W0[i], o0)]
        W1[:] = [w - eta * d2 * o for w, o in zip(W1, o1)]
    return W0

rng = random.Random(0)
zero = sgd([[0.0] * 3 for _ in range(3)], [0.0] * 4, 2000, rng)
print([[round(w, 3) for w in r] for r in zero])
```

Ele imprime `[[-2.46, -2.323, 0.377], [-2.46, -2.323, 0.377], [-2.46, -2.323, 0.377]]`: depois de 2.000 passos, três cópias de um neurônio só. Aqui, `d2` é a culpa vezes o quanto a saída reage, e `d1`, a mesma coisa para o neurônio oculto `i`.
:::

Para constar, eis em símbolos a ladeira que o SGD desce, com \(\mathbf w\) para todos os pesos listados num vetor comprido.

::: formula
\[ \begin{aligned} \part{loss}{\Delta(h_{\mathbf w}(x), y)} &= \part{half}{\tfrac12} \part{miss}{\|h_{\mathbf w}(x) - y\|^2}, \\ \part{risk}{L_{\mathcal D}(\mathbf w)} &= \part{mean}{\mathop{\mathbb E}_{(x,y) \sim \mathcal D}} \big[ \Delta(h_{\mathbf w}(x), y) \big]. \end{aligned} \]

```python
<<mean|mail = [(0.83, 1), (0.10, 0), (0.50, 1)]>>
losses = [<<half|0.5 *>> <<miss|(out - y) ** 2>> for out, y in mail]
<<risk|risk>> = <<mean|sum(losses) / len(mail)>>
print(<<loss|[round(d, 4) for d in losses]>>, round(risk, 4))
```

```text
[0.0145, 0.005, 0.125] 0.0481
```

- miss: A distância ao quadrado entre o que a rede disse e o rótulo. Com uma saída só, é a diferença ao quadrado.
  Here: 0,83 para uma mensagem spam é um desvio de 0,17.
- half: Uma comodidade: ela cancela o 2 que a derivada traz para baixo.
  Here: metade de cada desvio ao quadrado.
- loss: A **perda quadrática** de um exemplo, escrita com o delta maiúsculo.
  Here: três exemplos, três perdas.
- mean: \((x, y) \sim \mathcal D\) se lê “o exemplo é sorteado de \(\mathcal D\)”, e \(\mathbb E\) é a média sobre esses sorteios.
  Here: três mensagens igualmente prováveis fazem o papel de \(\mathcal D\).
- risk: O risco dos pesos.
  Here: 0,0481.
- all: **O risco de um vetor de pesos é o desvio quadrado médio da rede numa mensagem sorteada.**
  Here: a maior parte vem daquele único 0,5, que é um “sei lá”.
:::

## Ninguém promete os melhores pesos

Hora de as duas metades desta lição se encontrarem.

::: talk
**Expressividade:** Me dê neurônios suficientes e eu desenho qualquer coisa. Triângulos, estrelas, toda função de bits.

**Treino:** Desenhar, tudo bem. Mas achar os pesos, você consegue?

**Expressividade:** Os pesos existem. Eu provo.

**Treino:** “Existem” é uma palavra linda. Eu tenho 12.000 rótulos e uma tarde.

**Expressividade:** Então teste todas as combinações de pesos.

**Treino:** Treze pesos de 8 bits cada? São \(2^{104}\) combinações. Pode começar.

**Expressividade:** E o que você faz, então?

**Treino:** Começo num lugar qualquer, desço a ladeira e vejo onde vou parar. Sem promessa.
:::

O Treino está certo em não prometer nada. Pegue uma rede de *sign* com uma camada oculta de três ou mais neurônios de feature, todo sinal cru ligado a cada um deles, e uma saída. **Conforme cresce o número de sinais crus, achar os pesos com o menor número de erros de treino é NP-difícil.** Quem cresce são os sinais; três neurônios já bastam. Então ninguém conhece um método rápido que sempre ache esses pesos, e ninguém espera que apareça um.

Não dá para driblar? Pedir só *quase* o menor número de erros não salva você: para algumas redes pequenas, até isso está fora do alcance computacional. Uma rede maior? Se a própria verdade precisa de muitos semiespaços, cerca de uma potência do número de sinais \(n\), como \(\sqrt n\), então, sob uma premissa da criptografia em que muita gente acredita, nenhum aprendiz eficiente, de tipo nenhum, consegue aprender toda verdade dessas. Para uma verdade feita de três semiespaços só, esse resultado não diz nem que sim nem que não.

::: fold O enunciado exato
**Fato (treinar três neurônios é NP-difícil).** Mantenha uma camada oculta com \(k \ge 3\) neurônios de feature e uma constante, toda entrada ligada a cada neurônio de feature, e uma saída. Deixe o número de sinais crus \(n\) ser o que o problema trouxer. Então um método que rodasse em tempo polinomial e sempre devolvesse a rede de *sign* com o menor número de erros de treino resolveria todo problema de NP em tempo polinomial.

Para um número fixo de sinais, como os seus dois, existe uma busca lenta, mas polinomial. O [terceiro problema](#problems) leva você pela prova.
:::

O SGD, portanto, é uma heurística. A garantia da lição 14a pede uma perda convexa, e a perda de uma rede está longe de ser convexa: o SGD pode parar num **mínimo local** (lição 12a), um conjunto de pesos em que todo passinho aumenta a perda, embora pesos lá longe se saiam melhor. Na prática, muitas vezes ele acha pesos bons assim mesmo, e você pode rodar várias vezes a partir de pontos de partida sorteados. Às vezes ele empaca, e no desafio logo abaixo você pode ver isso de perto. “Muitas vezes” não é coisa que se assine.

## Quanto vale uma rede treinada

O jeito é este. Você não precisa saber se o SGD achou os melhores pesos. Só precisa de um certificado para os pesos que ele achou. Em palavras, um certificado é um teto para a parcela das mensagens novas que o filtro vai errar, provado a partir dos seus rótulos, que vale com 95% de confiança. O formato é simples: **os erros nas mensagens novas são no máximo os erros nos seus rótulos, mais uma folga de segurança.**

E por que a folga? Um filtro que pode ser ajustado de muitíssimos jeitos pode concordar com os seus rótulos por sorte. Então conte os jeitos. O seu detector de triângulo tem 13 pesos. Guarde cada um em 8 bits, de modo que ele assuma um entre 256 valores, e existem \(256^{13} = 2^{104}\) detectores que podem sair no fim. É um número enorme, mas finito, e isso basta (é o truque da discretização da lição 4). No geral, \(b\) bits e \(|E|\) pesos dão no máximo \(2^{b|E|}\) redes, seja qual for a ativação. **Você paga pelos pesos, não pelos neurônios**, e o preço sobe devagar: só pelo logaritmo dessa contagem.

De onde vem a fórmula, em resumo: as suas mensagens rotuladas são sorteadas de forma independente do mesmo e-mail que o filtro vai encontrar. Então, para uma rede fixa, a chance de a parcela de erros dela nos seus rótulos se afastar muito da parcela em todo o e-mail encolhe exponencialmente conforme entram rótulos. Some essa chance sobre todas as \(2^{b|E|}\) redes e, com folga suficiente, o total continua abaixo de \(\delta = 0.05\). Então, a não ser que o sorteio seja azarado nesse grau, todas elas, cada uma um \(h\), satisfazem isto.

::: formula
\[ \part{truth}{L_{\mathcal D}(h)} \;\le\; \part{train}{L_S(h)} + \sqrt{\frac{\part{count}{b\,|E| \ln 2} + \part{conf}{\ln(2/\delta)}}{\part{labels}{2m}}}. \]

```python
from math import log, sqrt

b, E, m, delta, train = 8, 13, 2000, 0.05, 0.03
<<count|count = b * E * log(2)>>
<<conf|conf = log(2 / delta)>>
margin = sqrt((count + conf) / <<labels|(2 * m)>>)
<<truth|ceiling>> = <<train|train>> + margin
print(round(count, 2), round(conf, 2),
      round(margin, 4), round(ceiling, 4))
```

```text
72.09 3.69 0.1376 0.1676
```

- count: O logaritmo do número de redes: o que você paga por ter tantas para escolher.
  Here: \(8 \cdot 13 \ln 2 = 72.09\), o formato do triângulo com 8 bits.
- conf: O que você paga pela confiança.
  Here: \(\ln 40 = 3.69\).
- labels: Mais rótulos encolhem a folga, na proporção de \(1/\sqrt m\).
  Here: 2.000 rótulos dão uma folga de 0,1376.
- train: A fração das suas \(m\) mensagens rotuladas que \(h\) erra, contada em erros, depois do arredondamento.
  Here: digamos que seja 0,03.
- truth: A chance de \(h\) errar o rótulo da próxima mensagem.
  Here: no máximo 0,1676.
- all: **O risco verdadeiro de uma rede é no máximo o erro de treino mais uma folga que cresce com as arestas e encolhe com os rótulos.**
  Here: \(0.03 + 0.1376\), frouxo demais para uma chefe que quer 0,10.
:::

O lado direito é o certificado da rede. Ele vale para todas as redes da classe ao mesmo tempo, então não quer saber como você achou os pesos: algoritmo esperto, heurística tosca ou o melhor de cinco tentativas.

::: romanesco
O certificado conta erros (spam ou ok), não a perda quadrática com que você treinou. E vale para um grafo e um \(b\), escolhidos antes de os rótulos chegarem.
:::

::: cauliflower
Os blocos dobrados abaixo podem ficar para outro dia. Eles contam de outros jeitos, e só o “Teste o que ficou” volta a eles.
:::

::: fold A mesma contagem como dimensão VC: no máximo b|E|
A dimensão VC é o tamanho do maior conjunto de mensagens que uma classe consegue rotular de todas as maneiras possíveis. Uma classe de \(N\) hipóteses consegue isso com no máximo \(\log_2 N\) mensagens, porque \(m\) mensagens pedem \(2^m\) hipóteses diferentes. Então, com pesos de \(b\) bits, a dimensão VC é no máximo \(b|E|\): no máximo 104 no seu triângulo. Os rótulos que bastam crescem com o número de pesos.
:::

::: fold Sem arredondar: redes de *sign* têm dimensão VC cerca de |E| log |E|
A dimensão VC é o tamanho do maior conjunto de mensagens que uma classe consegue rotular de todas as maneiras possíveis. Um semiespaço descrito por \(d\) números tem dimensão VC \(d\), e uma rede de *sign* é descrita por \(|E|\) pesos, então a aposta natural é cerca de \(|E|\). A dimensão VC é no máximo uma constante vezes \(|E| \log |E|\), e o argumento inteiro cabe na cabeça.

[[diagram:growth-layers]]

1. **Um neurônio** com \(d\) arestas chegando é um semiespaço em \(d\) números. O lema de Sauer diz que, em \(m\) mensagens, ele faz no máximo \((em)^d\) rotulagens diferentes (\(e \approx 2.718\) é o número de Euler).
2. **Neurônios lado a lado, e camadas uma depois da outra, multiplicam as contagens**, no pior caso.
3. Multiplicar potências de \(em\) soma os expoentes, e toda aresta entra em exatamente um neurônio. Então a rede inteira faz no máximo \((em)^{|E|}\) rotulagens.
4. **Fragmentar \(m\) mensagens pede \(2^m\) rotulagens.** No fim, uma exponencial ganha de um polinômio, então \(m\) não pode ser muito maior que \(|E|\).

**Teorema (dimensão VC das redes de *sign*).** Pegue uma fiação em camadas de neurônios de *sign*, com um neurônio de saída e pelo menos uma aresta, e faça \(\alpha = |E|/\ln 2\). Nenhum conjunto com mais de \(4\alpha \ln(2\alpha) + 2\alpha + 2\) mensagens pode ser rotulado de todas as maneiras possíveis. Então a dimensão VC de \(\mathcal H_{V,E,\operatorname{sign}}\) é \(O(|E| \log |E|)\).

(\(\ln\) é o logaritmo natural, e \(O(\cdot)\) quer dizer “no máximo uma constante vezes”.) A ferramenta é a **função de crescimento** da lição 6b. Para um conjunto \(C\) de \(m\) pontos, \(\mathcal H_C\) é o conjunto dos jeitos distintos com que as hipóteses de \(\mathcal H\) rotulam esses pontos.

::: formula
\[ \part{tau}{\tau_{\mathcal H}(m)} = \part{max}{\max_{C \subset \mathcal X \,:\, |C| = m}} \part{count}{|\mathcal H_C|}. \]

```python
from itertools import combinations

H = [lambda x, t=t: int(x > t) for t in range(-1, 10)]
m = 5
<<tau|tau>> = <<max|max(<<count|len({tuple(h(x) for x in C) for h in H})>>
          for C in combinations(range(10), m))>>
print(tau)
```

```text
6
```

- count: Quantas fileiras de rótulos diferentes a classe escreve no conjunto \(C\).
  Here: limiares numa reta escrevem 6 fileiras em 5 pontos.
- max: Teste todos os conjuntos de \(m\) pontos e fique com a maior contagem.
  Here: todos os conjuntos de 5 pontos tirados de 10.
- tau: A função de crescimento em \(m\).
  Here: \(\tau(5) = 6 = m + 1\).
- all: **O máximo de rotulagens que a classe consegue produzir em \(m\) pontos quaisquer.** Ela fragmenta algum conjunto de \(m\) pontos exatamente quando isso é igual a \(2^m\).
  Here: 6 está longe de \(2^5 = 32\).
:::

As camadas de uma rede entregam vetores de \(\pm 1\), e não rótulos soltos, então deixamos as hipóteses assumirem valores em qualquer conjunto finito \(\mathcal Y\), com a mesma definição. Duas convenções mantêm a contagem honesta: um conjunto com menos de \(m\) pontos recebe no máximo \(\tau_{\mathcal H}(m)\) rotulagens, porque acrescentar pontos nunca diminui o número delas; e, se o domínio inteiro tem menos de \(m\) pontos, \(\tau_{\mathcal H}(m)\) quer dizer a contagem no domínio inteiro.

**Lema (crescimento de um produto).** Para \(i = 1, 2\), seja \(\mathcal F_i\) uma classe de funções de \(\mathcal X\) num conjunto finito \(\mathcal Y_i\), e seja \(\mathcal H = \mathcal F_1 \times \mathcal F_2\) o conjunto de todas as funções \(h(x) = (f_1(x), f_2(x))\) com \(f_1 \in \mathcal F_1\) e \(f_2 \in \mathcal F_2\). Então \(\tau_{\mathcal H}(m) \le \tau_{\mathcal F_1}(m)\, \tau_{\mathcal F_2}(m)\).

*Prova.* Fixe um \(C\) qualquer com \(|C| = m\). A rotulagem que \((f_1, f_2)\) produz em \(C\) fica totalmente decidida pelo par (rotulagem de \(f_1\) em \(C\), rotulagem de \(f_2\) em \(C\)). Há no máximo \(|\mathcal F_{1,C}|\) opções para a primeira e \(|\mathcal F_{2,C}|\) para a segunda, então \(|\mathcal H_C| \le |\mathcal F_{1,C}|\,|\mathcal F_{2,C}| \le \tau_{\mathcal F_1}(m)\,\tau_{\mathcal F_2}(m)\). Isso vale para todo \(C\), então vale para o máximo. \(\blacksquare\)

**Lema (crescimento de uma composição).** Seja \(\mathcal F_1\) uma classe de funções de \(\mathcal X\) num conjunto finito \(\mathcal Z\), \(\mathcal F_2\) uma classe de \(\mathcal Z\) num conjunto finito \(\mathcal Y\), e \(\mathcal H = \mathcal F_2 \circ \mathcal F_1\) o conjunto de todos os \(h(x) = f_2(f_1(x))\). Então \(\tau_{\mathcal H}(m) \le \tau_{\mathcal F_2}(m)\, \tau_{\mathcal F_1}(m)\).

*Prova.* Fixe \(C = \{c_1, \dots, c_m\}\). Separe as funções \(f_2 \circ f_1\) em grupos pela lista \((f_1(c_1), \dots, f_1(c_m))\). Há no máximo \(\tau_{\mathcal F_1}(m)\) grupos. Dentro de um grupo, a lista é fixa; seja \(C'\) o conjunto dos pontos distintos dela, um subconjunto de \(\mathcal Z\) com no máximo \(m\) pontos. A rotulagem de \(f_2 \circ f_1\) em \(C\) se lê da rotulagem de \(f_2\) em \(C'\), então um grupo dá no máximo \(|\mathcal F_{2,C'}| \le \tau_{\mathcal F_2}(m)\) rotulagens. Some sobre os grupos. \(\blacksquare\)

Os dois são tetos. Em cinco pontos, com limiares (seis rotulagens cada) e as quatro funções de \(\{0, 1\}\) em \(\{0, 1\}\) como segundo estágio:

```python
from itertools import product

C = range(5)
F1 = [lambda x, t=t: int(x > t) for t in range(-1, 5)]
F2 = [lambda z, a=a, b=b: (a, b)[z]
      for a, b in product([0, 1], repeat=2)]
pairs = {tuple((f(x), g(x)) for x in C) for f in F1 for g in F1}
comps = {tuple(g(f(x)) for x in C) for f in F1 for g in F2}
print(len(F1), len(pairs), len(F1) ** 2)
print(len(comps), len(F2) * len(F1))
```

Ele imprime `6 36 36` e `10 24`. O produto chega na cota; a composição fica bem abaixo.

*Prova do teorema.* Chame a classe de \(\mathcal H\).

**Passo 1, corte a rede em camadas.** Para cada \(t \in \{1, \dots, T\}\), seja \(\mathcal H^{(t)}\) o conjunto de todas as aplicações das saídas da camada \(t - 1\) nas saídas da camada \(t\) que os pesos entre as duas conseguem dar. Os pesos de camadas diferentes são escolhidos de forma independente, então \(\mathcal H = \mathcal H^{(T)} \circ \cdots \circ \mathcal H^{(1)}\), e o lema da composição, usado \(T - 1\) vezes, dá \(\tau_{\mathcal H}(m) \le \prod_{t=1}^T \tau_{\mathcal H^{(t)}}(m)\).

**Passo 2, corte cada camada em neurônios.** Os neurônios de uma camada trabalham lado a lado, cada um com os seus pesos: \(\mathcal H^{(t)} = \mathcal H^{(t,1)} \times \cdots \times \mathcal H^{(t,|V_t|)}\), em que \(\mathcal H^{(t,i)}\) guarda as funções que o neurônio \(i\) consegue calcular a partir da camada de baixo. O lema do produto dá \(\tau_{\mathcal H^{(t)}}(m) \le \prod_i \tau_{\mathcal H^{(t,i)}}(m)\).

**Passo 3, um neurônio.** Seja \(d_{t,i}\) o número de arestas que chegam em \(v_{t,i}\), o **grau de entrada** dele. O neurônio calcula \(\operatorname{sign}(\langle w, z \rangle)\), em que \(z\) lista as saídas ligadas a ele: um semiespaço homogêneo (sem termo de viés separado) em \(\mathbb R^{d_{t,i}}\), de dimensão VC \(d_{t,i}\) (lição 9a). São três casos:

- \(1 \le d_{t,i} \le m\): o lema de Sauer dá \(\tau \le (em/d_{t,i})^{d_{t,i}} \le (em)^{d_{t,i}}\).
- \(m < d_{t,i}\): a cota trivial dá \(\tau \le 2^m < e^m \le (em)^m \le (em)^{d_{t,i}}\), porque \(em \ge e\).
- \(d_{t,i} = 0\), um neurônio constante: uma função só, então \(\tau = 1 = (em)^0\).

Em todos os casos, \(\tau_{\mathcal H^{(t,i)}}(m) \le (em)^{d_{t,i}}\).

**Passo 4, multiplique.** Toda aresta entra em exatamente um neurônio, então os graus de entrada somam \(|E|\).

::: formula
\[ \part{tau}{\tau_{\mathcal H}(m)} \le \part{prod}{\prod_{t,i}} \part{one}{(em)^{d_{t,i}}} = (em)^{\part{add}{\sum_{t,i} d_{t,i}}} = \part{total}{(em)^{|E|}}. \]

```python
from math import e, prod

m, in_degrees = 20, [3, 3, 3, 0, 4]
<<one|per_neuron = [(e * m) ** d for d in in_degrees]>>
<<prod|product = prod(per_neuron)>>
<<total|total = (e * m) ** <<add|sum(in_degrees)>>>>
<<tau|print(sum(in_degrees), f"{product:.2e} {total:.2e}")>>
```

```text
13 3.62e+22 3.62e+22
```

- one: O teto para um neurônio, do passo 3.
  Here: a rede do triângulo tem graus de entrada 3, 3, 3, depois 0 para a constante e 4 para a saída.
- prod: Multiplique sobre todos os neurônios de todas as camadas, dos passos 1 e 2.
  Here: cinco fatores, um deles igual a 1.
- add: Potências de mesma base se multiplicam somando os expoentes.
  Here: \(3 + 3 + 3 + 0 + 4 = 13\).
- total: Uma potência de \(em\), com o número de arestas no expoente.
  Here: \((em)^{13}\).
- tau: A função de crescimento da rede inteira é no máximo isso.
  Here: no máximo \(3.6 \times 10^{22}\) em \(m = 20\).
- all: **Uma rede com \(|E|\) arestas rotula \(m\) pontos de no máximo \((em)^{|E|}\) maneiras, um polinômio em \(m\) cujo grau é o número de pesos.**
  Here: ainda muito acima de \(2^{20} \approx 10^6\), então com 20 pontos o teto não descarta nada. Ele começa a morder mais adiante.
:::

**Passo 5, onde o teto cai abaixo de \(2^m\).** Suponha que \(\mathcal H\) fragmente um conjunto de \(m\) pontos.

::: formula
\[ \part{need}{2^m} \le \part{have}{(em)^{|E|}} \quad\Longrightarrow\quad \part{m}{m} \le \part{edges}{|E|}\, \part{log}{\log_2(em)}. \]

```python
from math import e, log2

E = 13
for m in (106, 107):
    print(m, <<m|m>> <= <<edges|E>> * <<log|log2(e * m)>>,
          <<need|2 ** m>> <= <<have|(e * m) ** E>>)
```

```text
106 True True
107 False False
```

- need: Fragmentar quer dizer que toda uma das \(2^m\) rotulagens aparece, então \(\tau_{\mathcal H}(m) = 2^m\).
  Here: um número de 32 ou 33 algarismos.
- have: Só que o passo 4 limita o número de rotulagens.
  Here: \((em)^{13}\).
- m: Tire \(\log_2\) dos dois lados. Ele é crescente, então a desigualdade mantém o sentido.
  Here: o número de mensagens.
- edges: \(\log_2(a^b) = b \log_2 a\), então o expoente desce para a frente.
  Here: 13.
- log: O que sobra cresce bem devagar com \(m\).
  Here: cerca de 8 em \(m = 106\).
- all: **Um conjunto que a rede fragmenta tem no máximo cerca de \(|E|\) vezes um logaritmo de pontos.**
  Here: 106 passa no teste e 107 não, e os \(m\) maiores também falham, então esta rede não fragmenta conjunto nenhum de 107 mensagens ou mais.
:::

**Passo 6, isole \(m\).** Ele ainda está nos dois lados. Como \(\log_2(em) = (1 + \ln m)/\ln 2\), um \(m\) fragmentado satisfaz \(m \le \alpha \ln m + \alpha\), com \(\alpha = |E|/\ln 2 \ge 1\). O **lema do log** da lição 6b diz: se \(\alpha \ge 1\) e \(\beta \ge 0\), então \(m \ge 4\alpha \ln(2\alpha) + 2\beta\) implica \(m \ge \alpha \ln m + \beta\). Tome \(\beta = \alpha + 1\). Aí todo \(m\) pelo menos tão grande quanto a cota abaixo tem \(m \ge \alpha \ln m + \alpha + 1 > \alpha \ln m + \alpha\), logo não pode ser fragmentado.

::: formula
\[ \begin{aligned} \part{vc}{\mathrm{VCdim}(\mathcal H_{V,E,\operatorname{sign}})} &< 4\part{alpha}{\alpha} \part{log}{\ln(2\alpha)} + \part{rest}{2\alpha + 2}, \\ \alpha &= |E|/\ln 2. \end{aligned} \]

```python
from math import log

E = 13
<<alpha|a = E / log(2)>>
<<vc|bound>> = 4 * a * <<log|log(2 * a)>> + <<rest|2 * a + 2>>
print(round(a, 2), round(bound))
```

```text
18.76 311
```

- alpha: O número de arestas, reescalado pela troca de logaritmo.
  Here: \(13/\ln 2 = 18.76\).
- log: O logaritmo que faz disto \(|E| \log |E|\) em vez de \(|E|\).
  Here: \(\ln 37.5 = 3.62\).
- rest: Termos de ordem menor.
  Here: cerca de 39,5.
- vc: O teto para a dimensão VC, que é \(O(|E| \log |E|)\).
  Here: 311, um teto fácil de citar. O passo 5, resolvido exatamente, já dava 106.
- all: **A dimensão VC de uma rede de *sign* cresce só um pouco mais depressa que o número de pesos.**
  Here: 13 pesos, dimensão VC no máximo 106.
:::

\(\blacksquare\)

Como os tetos se comparam conforme a rede cresce:

```python
from math import e, log, log2

def cap(N):
    m = 1
    while m <= N * log2(e * m):
        m += 1
    return m - 1

for N in (9, 13, 100, 1000):
    a = N / log(2)
    lemma = 4 * a * log(2 * a) + 2 * a + 2
    print(N, cap(N), round(N * log2(N)), round(lemma))
```

Ele imprime `9 67 29 197`, `13 106 48 311`, `100 1162 664 3560` e `1000 15348 9966 48866`: as arestas, a solução exata do passo 5, \(|E| \log_2 |E|\) e a forma fechada.
:::

::: fold Por que uma fiação que faz tudo tem que ser enorme
Uma fiação que calcula toda regra sobre \(n\) bits rotula todas as \(2^n\) entradas de todas as maneiras possíveis. Ponha \(m = 2^n\) na contagem do bloco de cima e sai um piso para o número de pesos. Com 20 bits, são 48.902 pesos e 222 neurônios.

**Teorema (uma fiação que faz tudo é enorme).** Suponha que uma fiação \((V, E)\) seja tão rica que os pesos de *sign* dela deem toda regra de \(\{\pm 1\}^n\) em \(\{\pm 1\}\). Então até a menor fiação dessas cresce exponencialmente com \(n\): todas elas têm

::: formula
\[ \part{edges}{|E|} \ge \frac{\part{points}{2^n}}{\part{price}{n + \log_2 e}} \qquad\text{e}\qquad \part{nodes}{|V|} \ge \part{root}{\sqrt{\frac{2^n}{n + \log_2 e}}}. \]

```python
from math import ceil, e, log2, sqrt

n = 20
<<points|m = 2 ** n>>
<<price|price = log2(e * m)>>
<<edges|edges = ceil(m / price)>>
<<nodes|nodes>> = <<root|ceil(sqrt(edges))>>
print(edges, nodes)
```

```text
48902 222
```

- points: Uma rede que calcula toda função rotula todas as entradas de todas as maneiras possíveis: ela fragmenta o conjunto inteiro.
  Here: \(2^{20}\), cerca de um milhão de pontos.
- price: A contagem diz que um \(m\) fragmentado tem \(m \le |E| \log_2(em)\). Com \(m = 2^n\), o logaritmo é \(n + \log_2 e\).
  Here: cerca de 21,4.
- edges: Divida, e você tem o menor número de arestas que poderia dar certo.
  Here: 48.902.
- root: Uma aresta é um par ordenado de neurônios, então \(|E| \le |V|^2\).
  Here: logo \(|V| \ge \sqrt{48{,}902}\).
- nodes: Então o número de neurônios é pelo menos essa raiz quadrada.
  Here: 222.
- all: **Uma rede de *sign* que calcula toda função de \(n\) bits precisa de cerca de \(2^n/n\) pesos ou mais.**
  Here: com 20 bits, pelo menos 48.902 deles.
:::

Cada dez bits a mais multiplicam a cota de arestas por mais de 500.

```python
from math import ceil, e, log2, sqrt

for n in (10, 20, 30, 40):
    m = 2 ** n
    edges = ceil(m / log2(e * m))
    print(n, edges, ceil(sqrt(edges)), m + n + 3)
```

Ele imprime `10 90 10 1037`, `20 48902 222 1048599`, `30 34149167 5844 1073741857` e `40 26530891070 162884 1099511627819`: \(n\), o mínimo de arestas, o mínimo de neurônios e o tamanho da construção de profundidade 2, \((n + 1) + (2^n + 1) + 1\).

Então não existe rede universal de graça. Uma fiação que consegue fazer tudo é gigantesca, e as funções que se calculam depressa ganham redes pequenas. “Uma camada oculta calcula qualquer coisa” é verdade, e não diz nada sobre o preço.
:::

::: fold Pesos reais: outra história
A contagem de cima usou o fato de cada neurônio dizer uma de duas coisas. Uma sigmoide diz qualquer número entre 0 e 1, e a resposta muda de verdade: existem redes sigmoides cuja dimensão VC cresce como \(|E|^2\). Também se conhece uma cota superior da ordem de \(|V|^2 |E|^2\), com uma prova que está além deste curso. Um número real consegue esconder muita coisa.
:::

::: questions
**Escolher a melhor de várias tentativas não é trapaça?**

Aqui não. A garantia cobre todas as redes da classe ao mesmo tempo, inclusive a que você escolheu.

**O preço cresce com o número de neurônios?**

Cresce com o número de arestas. Duas redes com os mesmos neurônios podem ter quantidades bem diferentes de pesos e, portanto, folgas bem diferentes.

**Por que não usar o erro medido num conjunto de teste?**

Pode, se as mensagens de teste forem novas e você usar uma vez só (lição 11). O certificado não pede rótulos a mais, e vale não importa quantas tentativas você tenha feito.
:::

## Conserte o bug

De volta à onda nova. A chefe quer no máximo 10% de erros em mensagens novas, com certificado. O spam é 16% do e-mail e cerca de 2% dos rótulos saem de clique distraído, então um filtro que deixa tudo passar erra cerca de 17,4% das mensagens.

Você escolhe \(k\), o número de neurônios de feature, numa rede sigmoide de profundidade 2 com \(|E| = 4k + 1\) pesos. O laboratório treina a rede, arredonda os pesos para 8 bits e calcula o certificado. Mais neurônios esculpem mais formas, e cada um custa folga.

[[lab-act2]]

## Para levar

::: recap
- Cada neurônio da primeira camada traça uma reta; a camada seguinte combina as respostas. As retas são aprendidas: são features que ninguém projetou.
- A profundidade 2 dá politopos convexos, e toda função booleana com tamanho exponencial. Programas eficientes cabem em redes pequenas.
- Com pesos de \(b\) bits há no máximo \(2^{b|E|}\) redes: você paga pelos pesos.
- Achar os melhores pesos de uma rede de *sign* é NP-difícil conforme cresce o número de sinais. O SGD com **backpropagation** é uma heurística que muitas vezes funciona e, às vezes, empaca.
- O certificado diz quanto vale o resultado, seja como for que você o tenha achado.
:::

## Aí o spam muda de um dia para o outro

O seu filtro novo pega o triângulo, com um certificado para mostrar. Aí o spam muda. E muda de novo na manhã seguinte. Os spammers perceberam: agora mandam uma mensagem de cada vez, olham o que o seu filtro decide e se ajustam depois de cada decisão.

Não existe distribuição fixa que descreva um e-mail assim, e o seu certificado, como a maioria das garantias deste curso, começava com “sorteie os exemplos i.i.d. de \(\mathcal D\)”. Algum aprendiz consegue acompanhar quando é um adversário que escolhe os exemplos? É o que vem aí.

## Ainda com fome?

Tudo daqui para baixo é extra, em qualquer ordem.

::: fold Quanto cada tamanho custa em folga
Com 12.000 rótulos, 8 bits e \(\delta = 0.05\), aqui estão a folga para \(k\) neurônios de feature e o erro de treino que ainda certifica 0,10.

```python
from math import log, sqrt

m, b, delta = 12_000, 8, 0.05
for k in (1, 2, 3, 4, 5, 8):
    E = 4 * k + 1
    gap = sqrt((b * E * log(2) + log(2 / delta)) / (2 * m))
    print(k, E, round(gap, 4), round(0.10 - gap, 4))
```

Ele imprime

```
1 5 0.0362 0.0638
2 9 0.0473 0.0527
3 13 0.0562 0.0438
4 17 0.0639 0.0361
5 21 0.0708 0.0292
8 33 0.0882 0.0118
```

Um ou dois neurônios têm folga pequena, mas não conseguem se ajustar ao triângulo, então o erro de treino continua grande. Com cinco ou mais, o espaço que sobra para o erro de treino chega perto dos 2% de rótulos distraídos, ou fica abaixo. Três e quatro ficam no meio.
:::

::: fold Os três algoritmos em pseudocódigo e quanto custam
A rede tem camadas \(V_0, \dots, V_T\) com \(k_t\) neurônios cada e matrizes de pesos \(W_0, \dots, W_{T-1}\). (Neurônios constantes mantêm a saída 1.)

```
Forward(x, W):
  o_0 ← x
  for t = 1..T:
    for i = 1..k_t:
      a_{t,i} ← Σ_j W_{t-1,i,j} · o_{t-1,j}
      o_{t,i} ← σ(a_{t,i})
  return todos os a_t, o_t

Backpropagation(x, y, W):
  rode Forward(x, W)
  δ_T ← o_T − y
  for t = T−1 descendo até 1:
    for i = 1..k_t:
      δ_{t,i} ← Σ_j W_{t,j,i} · δ_{t+1,j} · σ'(a_{t+1,j})
  for cada aresta (v_{t-1,j}, v_{t,i}) em E:
    derivada parcial ← δ_{t,i} · σ'(a_{t,i}) · o_{t-1,j}
  return o vetor das derivadas parciais

SGDForNetworks(S, (V, E), σ, τ, η_1..η_τ, λ):
  w^(1) ← sorteado, perto de 0
  for i = 1..τ:
    sorteie (x, y) de S
    v_i ← Backpropagation(x, y, w^(i))
    w^(i+1) ← w^(i) − η_i (v_i + λ w^(i))
  return o w^(i) que se sai melhor num conjunto de validação
```

A passagem para a frente toca cada aresta uma vez e aplica \(\sigma\) uma vez por neurônio: tempo \(O(|V| + |E|)\). A passagem para trás toca cada aresta uma vez para as culpas e uma para as derivadas parciais: também \(O(|V| + |E|)\). (Com arestas fantasmas e matrizes cheias, leia \(|E|\) como \(\sum_t k_t k_{t+1}\).) O espaço é \(O(|V|)\) para guardar \(\mathbf a_t\), \(\mathbf o_t\) e \(\boldsymbol\delta_t\), mais \(O(|E|)\) para pesos e gradiente. O SGD por \(\tau\) passos custa tempo \(O(\tau(|V| + |E|))\) e espaço \(O(|V| + |E|)\), além de dar nota aos iterados no conjunto de validação. Nada aqui é lento. O que não está garantido é o resultado.
:::

::: fold Mão na massa: quantas camadas você quiser, em Python puro
Uma rede `Ws` é uma lista de matrizes de pesos. `Ws[t][i]` lista os pesos que entram no neurônio \(i\) da camada \(t + 1\), com a última entrada para o neurônio constante da camada \(t\). Toda camada, menos a de saída, ganha uma constante 1 no fim das saídas.

```python
import math, random

def sigma(a): ...
def forward(Ws, x): ...
def backprop(Ws, x, y): ...
def sgd(S, Ws, steps, eta0, rng): ...

def inside(u):
    s = [3 * u[0] - u[1] + 1.2, -u[0] + 3 * u[1] + 1.2]
    return min(s + [-u[0] - u[1] + 0.4]) > 0

def loss(Ws, x, y):
    o = forward(Ws, x)[1][-1]
    return sum((p - q) ** 2 for p, q in zip(o, y)) / 2

def init(sizes, rng):
    return [[[rng.uniform(-0.5, 0.5) for _ in range(n + 1)]
             for _ in range(k)] for n, k in zip(sizes, sizes[1:])]

def risk(Ws, S):
    return sum((forward(Ws, x)[1][-1][0] > 0.5) != y[0]
               for x, y in S) / len(S)

if __name__ == "__main__":
    WE2 = [[[1.0, -1.0, 0.0], [0.5, 0.5, -0.5]],
           [[2.0, -1.0, 0.5]]]
    out = forward(WE2, [0.5, -0.5])[1][-1][0]
    assert round(out, 4) == 0.8299
    Ws = init([2, 4, 3, 2], random.Random(7))
    x, y, h = [0.3, -0.8], [1.0, 0.0], 1e-6
    g = backprop(Ws, x, y)
    for t, W in enumerate(Ws):
        for i, row in enumerate(W):
            for j in range(len(row)):
                row[j] += h
                up = loss(Ws, x, y)
                row[j] -= h
                slope = (up - loss(Ws, x, y)) / h
                assert abs(slope - g[t][i][j]) < 1e-5
    rng = random.Random(0)
    S = []
    for _ in range(2000):
        u = (rng.uniform(-1, 1), rng.uniform(-1, 1))
        S.append((u, [float(inside(u))]))
    runs = [sgd(S, init([2, 3, 1], rng), 60_000, 1.0, rng)
            for _ in range(5)]
    best = min(risk(Ws, S) for Ws in runs)
    assert best <= 0.08
    print("all asserts pass", round(best, 3))
```

1. `forward(Ws, x)` devolve duas listas, as entradas \(\mathbf a_t\) e as saídas \(\mathbf o_t\) de todas as camadas, com `o[0]` sendo a entrada mais a constante.
2. `backprop(Ws, x, y)` devolve gradientes com o mesmo formato de `Ws`, para a perda quadrática e qualquer número de saídas. O segundo teste confere cada entrada contra o cutucão, numa rede com duas camadas ocultas e duas saídas.
3. `sgd` sorteia um exemplo por passo, usa o tamanho de passo \(\eta_i = \eta_0/\sqrt{1 + i/m}\) com \(m = |S|\), atualiza `Ws` no lugar e devolve a rede. O último teste treina cinco redes com três neurônios de feature em 2.000 mensagens do triângulo e pede que a melhor erre o rótulo de no máximo 8% delas.
4. Depois troque o triângulo pela estrela de seis pontas. De quantos neurônios de feature a profundidade 2 precisa agora, e a profundidade 3 precisa de menos?
:::

::: fold Mão na massa: uma solução
```python
import math

def sigma(a):
    return 1 / (1 + math.exp(-a))

def forward(Ws, x):
    a, o = [None], [list(x) + [1.0]]
    for t, W in enumerate(Ws):
        a.append([sum(w * v for w, v in zip(r, o[-1]))
                  for r in W])
        last = t == len(Ws) - 1
        out = [sigma(s) for s in a[-1]]
        o.append(out if last else out + [1.0])
    return a, o

def backprop(Ws, x, y):
    a, o = forward(Ws, x)
    slope = lambda s: sigma(s) * (1 - sigma(s))
    delta = [p - q for p, q in zip(o[-1], y)]
    grads = [None] * len(Ws)
    for t in range(len(Ws) - 1, -1, -1):
        top = [d * slope(s) for d, s in zip(delta, a[t + 1])]
        grads[t] = [[c * v for v in o[t]] for c in top]
        delta = [sum(Ws[t][j][i] * c for j, c in enumerate(top))
                 for i in range(len(o[t]) - 1)]
    return grads

def sgd(S, Ws, steps, eta0, rng):
    for i in range(steps):
        x, y = S[rng.randrange(len(S))]
        eta = eta0 / math.sqrt(1 + i / len(S))
        for W, G in zip(Ws, backprop(Ws, x, y)):
            for row, g in zip(W, G):
                for j in range(len(row)):
                    row[j] -= eta * g[j]
    return Ws
```

`top[j]` é a culpa vezes o quanto reage o neurônio \(j\) de cima. Ele dá as inclinações dos pesos que entram naquele neurônio e, somado sobre as arestas que saem, as culpas da camada de baixo.
:::

### Teste o que ficou

Escreva alguma coisa antes de espiar, com o raciocínio.

**1. Gêmeos.** Pegue uma rede sigmoide de profundidade 2, totalmente conectada, com três neurônios de feature e todos os pesos 0, e rode o SGD com backpropagation. Por que os três têm pesos de entrada idênticos depois de qualquer número de passos? E por que não dá para rodar o SGD de jeito nenhum numa rede com ativação *sign*?

::: fold Confira a resposta da pergunta 1
Com todos os pesos 0, cada neurônio de feature tem entrada 0 e saída \(1/2\), e todos os pesos de saída deles são 0. Suponha que em algum passo os três tenham pesos de entrada idênticos e pesos de saída idênticos. Então têm \(a\) e \(o\) idênticos. Cada peso de saída tem inclinação \(\delta_{2} \sigma'(a_2)\, o_{1,i}\), a mesma para os três, então os pesos de saída continuam idênticos. Cada culpa \(\delta_{1,i} = W_{1,1,i}\, \delta_2 \sigma'(a_2)\) também é idêntica, então cada inclinação de entrada \(\delta_{1,i}\, \sigma'(a_{1,i})\, o_{0,j}\) é idêntica. Por indução, eles nunca ficam diferentes. (No primeiríssimo passo, as inclinações ocultas são exatamente 0, porque os pesos de saída são 0.)

A *sign* tem derivada 0 onde quer que tenha derivada, e não tem nenhuma em 0, então nenhuma inclinação que passe por um neurônio de *sign* mexe um peso: o SGD fica parado.
:::

**2. Três casos.** No passo 3 da prova VC, \(\tau \le (em)^d\) para um neurônio é afirmado para \(1 \le d \le m\), para \(m < d\) e para \(d = 0\). Justifique cada um. Depois diga qual passo quebra para neurônios sigmoides com pesos reais, e exatamente por quê.

::: fold Confira a resposta da pergunta 2
Para \(1 \le d \le m\), Sauer dá \(\sum_{i \le d} \binom mi \le (em/d)^d \le (em)^d\), porque \(d \ge 1\). Para \(m < d\), \(\tau \le 2^m\), e \(2 < e \le em\), então \(2^m < e^m \le (em)^m \le (em)^d\). Para \(d = 0\) há uma função só: \(\tau = 1 = (em)^0\).

Para sigmoides, os passos 1 e 2 precisam de conjuntos finitos de valores, porque a função de crescimento conta listas distintas de valores, e um único neurônio sigmoide com pesos reais já produz infinitas. O passo 3 também precisa que o neurônio seja um semiespaço.
:::

**3. Quanto custa uma rede.** Uma rede tem \(n = 10\) sinais crus (mais a constante), uma camada oculta de 20 neurônios de *sign* mais uma constante, e uma saída, totalmente conectada entre camadas vizinhas. Quantas arestas? Qual é o maior \(m\) com \(m \le |E| \log_2(em)\)? Com pesos de 8 bits, qual é a cota VC, e quantos rótulos deixam a folga do certificado em no máximo 0,05 com \(\delta = 0.05\)?

::: fold Confira a resposta da pergunta 3
\(|E| = 20 \cdot 11 + 21 = 241\). Uma busca dá \(m = 3{,}148\). Com 8 bits, a dimensão VC é no máximo \(8 \cdot 241 = 1{,}928\). A folga é no máximo 0,05 a partir de \(m \ge (1928 \ln 2 + \ln 40)/(2 \cdot 0.05^2)\), que são 268.016 rótulos.

```python
from math import ceil, e, log, log2

E = 20 * 11 + 21
m = 1
while m + 1 <= E * log2(e * (m + 1)):
    m += 1
labels = ceil((8 * E * log(2) + log(40)) / (2 * 0.05 ** 2))
print(E, m, 8 * E, labels)
```

Ele imprime `241 3148 1928 268016`.
:::

### Problemas

Tente cada um antes de abrir a solução. A saída de uma sigmoide fica entre 0 e 1, então, para aproximar uma função com valores em \([-1, 1]\), leia uma saída \(o\) como \(2o - 1\).

**Problema 1 (redes aproximam toda função Lipschitz).** Uma função \(f: [-1, 1]^n \to [-1, 1]\) é \(\rho\)-Lipschitz quando \(|f(x) - f(x')| \le \rho \|x - x'\|\) para todos \(x, x'\). Fixe \(\varepsilon \in (0, 1)\). Construa uma rede sigmoide \(N\) com \(|f(x) - N(x)| \le \varepsilon\) para todo \(x \in [-1, 1]^n\).

::: fold Dica para o problema 1
Corte o cubo em caixinhas e monte um detector para cada uma: uma sigmoide íngreme é quase um limiar, e um AND de \(2n\) limiares é uma caixa. A encrenca é uma mensagem perto de uma face de caixa. Use muitas cópias deslocadas da grade e tire a média, para que toda mensagem esteja perto de uma face em poucas delas.
:::

::: fold Solução do problema 1
**Objetivo.** Seja \(g = (f+1)/2\), que fica em \([0,1]\). Seja \(\eta = \varepsilon/8\), e seja \(\bar h(x)\) o número cuja sigmoide é \(g(x)\) truncada em \([\eta, 1-\eta]\). Então \(|\bar h| \le H = \ln((1-\eta)/\eta)\), e \(\bar h\) é \(L\)-Lipschitz para \(L = \rho/(2\eta(1-\eta))\). A rede vai ser \(N = 2\sigma(s) - 1\). Como \(\sigma\) é \(1/4\)-Lipschitz, \(|N - f| = 2|\sigma(s) - g| \le |s - \bar h|/2 + 2\eta\). Então basta conseguir \(|s(x) - \bar h(x)| \le \varepsilon\).

**Grades.** Pegue \(K\) grades de caixas de lado \(w\). A primeira caixa da grade \(j\), para \(j = 0, \dots, K-1\), começa em \(-1 - jw/K\) em todo eixo, e cada grade tem \(P = \lceil 2/w \rceil + 1\) caixas por eixo. Assim, toda grade cobre o cubo. Diga que \(x\) está *perto* de uma face da grade \(j\) se algum \(x_i\) está a menos de \(\tau = w/(3K)\) dela. Ao longo de um eixo, as faces de todas as grades juntas ficam a \(w/K > 2\tau\) umas das outras, então cada coordenada está perto de uma face de no máximo uma grade. Logo \(x\) está perto de uma face em no máximo \(n\) grades.

**Rede.** Camada 1: para cada posição de face \(a\) no eixo \(i\), um neurônio \(\sigma(M(x_i - a))\). Se \(|x_i - a| \ge \tau\), ele está a menos de \(\beta = \sigma(-M\tau)\) de \(\mathbb 1[x_i > a]\). Camada 2: para cada caixa \(c\), um detector \(b_c = \sigma\big(M(S_c - 2n + \tfrac12)\big)\), em que \(S_c\) soma, sobre os \(n\) eixos, o neurônio da face de baixo e um menos o neurônio da face de cima. Camada 3: \(s = \frac1K \sum_{j} \sum_{c} \bar h(c^*)\, b_c\), em que \(c^*\) é o centro da caixa \(c\), trazido para dentro do cubo se ficar de fora. Tome \(M\) tão grande que \(\beta \le 1/(8n)\), e escreva \(\gamma = \sigma(-M/4)\).

**Uma grade em que \(x\) está longe de todas as faces.** A caixa que contém \(x\) tem \(S_c \ge 2n - 2n\beta\), então \(b_c \ge 1 - \gamma\). Toda outra caixa tem uma das duas condições violada em algum eixo, logo \(S_c \le 2n - 1 + 2n\beta\) e \(b_c \le \gamma\). A soma da grade está a menos de \(H P^n \gamma\) de \(\bar h(c^*)\), e \(\bar h(c^*)\) está a menos de \(L w \sqrt n\) de \(\bar h(x)\), porque trazer um centro para dentro do cubo não o afasta de \(x\).

**Uma grade em que \(x\) está perto de uma face.** Só as caixas que encostam em \(x\) dos dois lados dessas faces, no máximo \(2^n\), podem ter \(b_c > \gamma\): qualquer outra caixa tem uma face em relação à qual \(x\) está do lado errado por pelo menos \(\tau\). A soma da grade está então a menos de \(H(2^n + P^n\gamma) + H\) de \(\bar h(x)\).

**Some tudo.** \(|s - \bar h(x)| \le L w \sqrt n + H P^n \gamma + \frac nK H (2^n + 1)\). Escolha \(w\) de modo que o primeiro termo seja no máximo \(\varepsilon/3\), depois \(K\) para que o terceiro também seja, depois \(M\) para que o segundo seja e \(\beta \le 1/(8n)\). \(\blacksquare\)

A rede tem uma quantidade de neurônios exponencial em \(n\), e o problema 2 diz que não tem jeito de evitar.
:::

**Problema 2 (aproximar tudo também custa tamanho exponencial).** Fixe \(\varepsilon\) entre 0 e 1. Peça a uma fiação sigmoide que chegue a menos de \(\varepsilon\) de qualquer função de inclinação mansa que você disser: 1-Lipschitz, no cubo \([-1, 1]^n\), com valores em \([-1, 1]\). Mostre que o número de neurônios necessário cresce exponencialmente com \(n\). Você pode usar a cota superior da ordem de \(|V|^2|E|^2\) para a dimensão VC de redes sigmoides.

::: fold Dica para o problema 2
Os cantos \(\{\pm 1\}^n\) ficam longe uns dos outros. Uma função 1-Lipschitz pode assumir neles os sinais que você quiser? O que uma rede próxima dela diz ali?
:::

::: fold Solução do problema 2
Pegue qualquer \(b: \{\pm 1\}^n \to \{\pm 1\}\) e faça \(g(x) = \sum_u b(u) \max(0, 1 - \|x - u\|)\), um cone em volta de cada canto, que alcança até distância 1 dele. Os cantos ficam a pelo menos 2 uns dos outros, então os cones não se sobrepõem, \(g\) tem valores em \([-1, 1]\), e \(g(u) = b(u)\). Ela é 1-Lipschitz: dentro de um cone isso é claro e, para \(x\) no cone de \(u\) e \(y\) no cone de \(u'\), \(|g(x) - g(y)| \le (1 - \|x - u\|) + (1 - \|y - u'\|) \le \|x - y\|\), porque \(\|u - u'\| \ge 2\). Uma rede da classe com \(|N - g| \le \varepsilon < 1\) tem \(N(u)\) com o mesmo sinal de \(b(u)\). Ou seja, a entrada do neurônio de saída dela é positiva exatamente nos cantos com \(b(u) = 1\). Então a classe de sim ou não “sinal da entrada do neurônio de saída”, sobre o mesmo grafo, fragmenta todos os \(2^n\) cantos. Pela cota citada e por \(|E| \le |V|^2\), \(2^n \le C |V|^2 |E|^2 \le C|V|^6\) para uma constante \(C\), logo \(|V| \ge (2^n/C)^{1/6}\). \(\blacksquare\)
:::

**Problema 3 (treinar uma rede minúscula é NP-difícil).** Prove o Fato sobre o ERM: para \(k \ge 3\), o ERM para redes de *sign* com uma camada oculta de \(k\) neurônios mais uma constante, e uma saída, é NP-difícil. Comece do segundo problema da lição 8, sobre interseções de semiespaços.

::: fold Dica para o problema 3
A lição 8 rotula como negativo o vetor unitário de cada vértice e como positivo o ponto médio de cada aresta. A pegadinha: o seu neurônio de saída não precisa calcular um AND. Acrescente uns pontos a mais, em duas coordenadas novas, que o obriguem a isso.
:::

::: fold Solução do problema 3
Vamos decidir se um grafo de \(n\) vértices pode ser colorido com \(k\) cores usando o ERM com \(n + 2\) entradas: \(n\) coordenadas do grafo, \(y\), e mais duas, \(p\). Se alguma rede da classe não comete erro na amostra abaixo, o ERM devolve uma, então basta mostrar que uma rede assim existe exatamente quando o grafo pode ser colorido.

**A amostra.** Pontos de vértice \((e_i, q)\) rotulados −1 e pontos de aresta \(((e_i + e_j)/2, q)\) rotulados +1, em que \(e_i\) é o \(i\)-ésimo vetor unitário. Depois, uma engenhoca fixa, igual para todo grafo. Pegue um \(k\)-ágono no plano de \(p\), com todos os cantos para fora, de modo que não haja dois lados na mesma reta, com \(q\) dentro. Em cada lado escolha três pontos, fora dos cantos, e para cada ponto \(z\) desses acrescente o par \((0, z + t n)\), rotulado +1, e \((0, z - t n)\), rotulado −1, em que \(n\) aponta para dentro do polígono. Tome \(t > 0\) tão pequeno que todo \(z + tn\) fique dentro do polígono e todo \(z - tn\) fora, que nenhuma reta encontre três desses \(3k\) segmentinhos a não ser que os três sejam do mesmo lado, e que uma reta que passe pelos três segmentos de um lado deixe os pontos da engenhoca dos outros lados no mesmo lado dela em que está o polígono. Isso é possível porque nenhuma reta encontra a fronteira de um polígono desses em três pontos a não ser que estejam num mesmo lado. A engenhoca tem tamanho constante, porque \(k\) é fixo.

**Grafo colorível dá uma rede.** Seja \(d_r(p)\) afim, positiva dentro do polígono e zero no lado \(r\). O neurônio \(r\) calcula \(\operatorname{sign}\big(d_r(p) - M_r \sum_{i \text{ tem a cor } r} y_i\big)\) com \(M_r = 1.5\, d_r(q)\), e a saída é o AND deles. Na engenhoca isso é o polígono: pontos de dentro +1, pontos de fora −1. Um vértice de cor \(r\) recebe \(d_r(q) - M_r < 0\) do neurônio \(r\), logo −1. As duas pontas de uma aresta têm cores diferentes, então cada neurônio vê no máximo uma metade: \(d_r(q) - M_r/2 > 0\), e a saída é +1.

**Uma rede sem erros dá uma coloração.** Primeiro, baixe a constante de cada neurônio um fio de nada, para que nenhum ponto da amostra fique exatamente na reta dele e nenhuma saída mude. Em cada par da engenhoca os dois rótulos são diferentes, então a reta de algum neurônio tem que passar entre os dois pontos. Uma reta consegue fazer isso com três pares só se eles forem de um mesmo lado, e com no máximo dois nos outros casos. Com \(k \ge 3\) neurônios e \(3k\) pares, cada neurônio tem que pegar exatamente três, e neurônios diferentes têm que pegar lados diferentes. Então a reta do neurônio \(r\) corre ao longo do lado \(r\), a um fio de distância, e todos os pontos da engenhoca dos outros lados ficam do lado do polígono.

Se preciso, negue um neurônio (e o peso de saída \(v_r\) dele), para que +1 queira dizer “do lado do polígono”. Agora os pontos de dentro mostram todos os \(k\) bits +1, e a saída ali é +1. Um ponto de fora do lado \(r\) mostra −1 só no bit \(r\), e a saída é −1. Então, com a constante de saída \(v_0\) e \(S = \sum_r v_r\), temos \(S + v_0 > 0\) e \(S - 2v_r + v_0 \le 0\), logo todo \(v_r > 0\). A saída só pode cair quando os bits viram −1, e um −1 já dá −1: **é um AND**.

Então cada ponto de vértice, sendo −1, é rejeitado por algum neurônio \(r\); pinte o vértice com a cor \(r\). Se dois vizinhos tivessem a cor \(r\), o neurônio \(r\) rejeitaria os dois e, portanto, também o ponto médio, porque os pontos que um semiespaço rejeita formam um conjunto convexo. O ponto de aresta receberia −1, mas está rotulado +1. Logo a coloração é válida. Colorir com \(k \ge 3\) cores é NP-difícil, então o ERM também é. \(\blacksquare\)
:::
