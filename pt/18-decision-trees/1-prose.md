# Árvores de decisão

## Explique-se

Um usuário encaminha para você uma mensagem com uma única linha em cima: “Por que isso está na minha caixa de spam?” Você adoraria ter uma resposta. A auditora também, porque o *compliance* acabou de decidir que toda decisão do filtro tem que ser explicada, e não vale “na média a gente acerta”: tem que ser *esta* mensagem, por *estes* motivos, em palavras que uma pessoa possa conferir e contestar.

Aí você abre o filtro e olha. O score da pasta de spam ficou 0,12 acima do score das outras pastas. Cada score é a soma de milhares de pesos de palavras: 0,31 para “free”, menos 0,07 para “meeting”, 0,004 para “Tuesday”, menos 0,0009 para “regards”, e vai, e vai. Você imprime tudo e entrega.

A auditora vira algumas páginas, educadamente. “Tá, mas por que foi para o spam?”

E você não tem o que dizer. O filtro acerta bastante, tem até certificado, e não existe pessoa viva que consiga ler aquilo. “Eu assino o que eu consigo conferir”, ela diz.

O que é que qualquer um conseguiria conferir? Provavelmente o que você escreveria se pedissem um filtro programado na mão: “Remetente desconhecido? Então olhe o assunto. Diz FREE? Spam. Não diz? Então tem link?…” Uma pequena cascata de perguntas de sim ou não.

Uma delícia de ler. Mas desde a lição 2 pedem de você mais do que um filtro legível. **Será que um filtro que se lê como um checklist pode ser aprendido a partir de exemplos e ainda por cima vir com certificado?**

## Um filtro que dá para ler em voz alta

Vamos pegar as quatro features de sim ou não da lição 1, os bits FLUN: o assunto diz “FREE” (F), tem um link (L), o remetente é desconhecido (U, de *unknown*), foi enviada à noite (N). O rótulo é 1 para spam e 0 para ok. Aqui vai um filtro que a auditora ia gostar de ver.

[[diagram:tree]]

Você começa no topo, na **raiz**, e responde à pergunta que está lá. Segue o ramo que corresponde à resposta e responde à próxima, até parar numa caixa que tem um rótulo e nenhuma pergunta, uma **folha**. As caixas que perguntam são os **nós internos**.

Agora, a parte boa: cada caminho da raiz até uma folha é uma frase. “Remetente desconhecido, sem FREE, mas tem link: spam.” Essa é a explicação inteira daquela mensagem, e o seu usuário pode contestar qualquer pedaço dela.

::: pencil
Pegue a mensagem 1110 (FREE, link, remetente desconhecido, enviada de dia) e depois a 0010 (remetente desconhecido e mais nada). Por quais caixas cada uma passa, e quais são os dois vereditos?

:::: answer Confira
1110: desconhecido? sim. FREE? sim. **Spam.** São duas perguntas, e sobre o link ninguém chega a perguntar.

0010: desconhecido? sim. FREE? não. Link? não. **Ok.** A noite não aparece para mensagem nenhuma, porque nenhuma caixa pergunta por ela.
::::
:::

Você já sabe o que é uma árvore de decisão, e agora ela vai por escrito, de um jeito que não dê margem a discussão. Antes, três notações. \(\{0,1\}^d\) é o conjunto de todas as sequências de \(d\) bits, então com FLUN temos \(d = 4\) e 16 mensagens possíveis. \([d]\) é a abreviação dos números das features, \(1, \dots, d\). E \(x_i\) é o bit número \(i\) da mensagem \(x\).

**Definição (árvore de decisão).** Uma **árvore de decisão** sobre \(\{0,1\}^d\) é uma árvore binária finita, com raiz, em que cada nó interno é rotulado com o índice \(i \in [d]\) de uma feature e tem exatamente dois filhos, um filho “sim” e um filho “não”, e cada folha é rotulada com um valor em \(\{0, 1\}\). A hipótese \(h: \{0,1\}^d \to \{0, 1\}\) que ela define funciona assim: comece na raiz; num nó interno rotulado com \(i\), vá para o filho “sim” se \(x_i = 1\) e para o filho “não” se \(x_i = 0\); quando chegar a uma folha, devolva o rótulo dela.

O **tamanho** \(n\) de uma árvore conta todos os nós, os que perguntam e os que respondem, e a **profundidade** é o maior número de nós internos num caminho que desce da raiz. A nossa tem \(n = 7\) e profundidade 3.

::: fold Regras de divisão, a árvore em Python e por que são dois filhos
O teste de um nó, \(\mathbb 1[x_i = 1]\), é a **regra de divisão** dele. A **indicadora** \(\mathbb 1[\cdot]\) vale 1 quando a afirmação lá dentro é verdadeira e 0 quando é falsa.

Um nó é uma tripla (pergunta, filho “sim”, filho “não”), e uma folha é só um rótulo. (No código, `tree` é a árvore.)

```python
tree = ("U", ("F", 1, ("L", 1, 0)), 0)
idx = {"F": 0, "L": 1, "U": 2, "N": 3}

def h(t, x):
    while not isinstance(t, int):
        i, yes, no = t
        t = yes if x[idx[i]] == 1 else no
    return t

print(h(tree, (1, 1, 1, 0)), h(tree, (0, 1, 1, 1)),
      h(tree, (1, 1, 0, 0)), h(tree, (0, 0, 1, 0)))
```

Ele imprime `1 1 0 0`: a 1110 é spam por causa do FREE, a 0111 por causa do link, a 1100 fica na caixa de entrada porque o remetente é conhecido, e a 0010 não tem nem FREE nem link.

Por que todo nó interno precisa de dois filhos? Um nó com um filho só faz uma pergunta e depois ignora a resposta. Troque o nó por esse filho e nenhuma previsão muda, então não se perde nada proibindo, e a contagem lá na frente fica bem mais limpa.

Uma feature que é um número, como a hora em que a mensagem foi enviada, ganha uma pergunta de limiar, \(\mathbb 1[x_i < \theta]\): “a hora é menor que 6?” É o *decision stump* da lição 10a, usado como uma pergunta dentro da árvore. Ele volta [no fim](#numbers-thresholds); até lá, tudo é sim ou não.
:::

## Uma pergunta de cada vez

Essas árvores você não vai escrever na mão. Você quer um aprendiz (o programa que aprende com os exemplos) que leia mensagens rotuladas e monte uma. O jeito óbvio é começar com uma folha só, que dá o rótulo da maioria. Depois você pega uma folha, pergunta “qual pergunta ajudaria mais *aqui*?” e decide se divide a folha com a melhor delas ou se deixa como está.

Vamos encolher o problema até dar para contar na mão. Os usuários rotulam uma mensagem de cada um dos 16 tipos FLUN, e a verdade é a árvore da figura: spam exatamente quando o remetente é desconhecido e a mensagem diz FREE ou tem link. Isso dá 6 mensagens spam em 16.

Sem pergunta nenhuma, a melhor folha diz “ok” e erra essas 6.

Agora divida a raiz pela pergunta U. Vão oito mensagens para cada lado. No lado dos desconhecidos, 6 das 8 são spam, então aquela folha diz spam e erra 2. No lado dos conhecidos não tem spam nenhum, então “ok” não erra nada. De 6 erros caímos para 2: o erro de treino vai de \(6/16\) para \(2/16\).

Essa queda, 0,25, é o **ganho** de perguntar sobre U, medido pelo erro de treino. No geral: se uma fração \(a\) das mensagens de uma folha é spam, a folha erra o rótulo do grupo menor, uma fração \(C(a) = \min\{a, 1-a\}\). O ganho é o \(C\) da folha antes da divisão menos os \(C\) das duas folhas novas, cada um pesado pela quantidade de mensagens que a folha recebe. F, L e N dão ganho 0 na raiz, então quem vence é U.

Até aqui, tudo muito sensato. Agora se coloque na folha do remetente desconhecido, com 8 mensagens e 6 spams. Se dividir por F, o lado do FREE fica com 4 mensagens, todas spam, e o outro lado com 2 spams em 4. Se dividir por N, o bit da noite, que não tem nada a ver com coisa nenhuma, cada lado fica com 3 spams em 4.

::: guess
Conte os erros que cada divisão deixa. Qual pergunta o erro de treino prefere? (Responda ou aperte o botão: a figura e o conserto só aparecem depois do palpite.)

- F, claro: Parece muito melhor, né? Agora conte os erros: nenhum no lado do FREE e dois no outro.
- N: N não ensina nada. Mas será que tira uma nota pior que a de F?
+ O erro de treino não distingue as duas: Isso. As duas deixam 2 erros, exatamente o que já havia antes. Os dois ganhos são 0.
:::

[[diagram:split]]

É um escândalo. F acabou de limpar metade da folha por completo, e a pergunta seguinte (L) liquidaria o serviço. Só que o erro de treino só percebe uma divisão que **vira a maioria** em algum lugar, e aqui nenhum dos lados mudou de opinião.

A gente precisa de uma nota que premie a folha por ficar mais pura, antes mesmo de algum rótulo virar. Para enxergar isso, desenhe a nota \(C\) como uma curva sobre a fração de spam \(a\). Os dois filhos de uma divisão são dois pontos dessa curva, e você liga os dois com um segmento de reta, uma **corda**. A folha que está sendo dividida tem uma fração de spam no meio do caminho: a média dos filhos, cada um pesado pelo tamanho. Então, naquele ponto, a curva mostra a nota da folha e a corda mostra a nota média dos filhos. **O ganho é a altura que vai da corda até a curva.**

[[diagram:gain-curves]]

O erro de treino é feito de pedaços retos, então uma corda que fica dentro de uma das metades cai bem em cima dele: não sobra espaço, não há ganho. Já uma curva abaulada para cima, como uma cúpula, fica acima de toda corda, então qualquer divisão que mude a fração de spam mostra um vão entre as duas.

::: pencil
Use a figura, sem fórmula. A divisão pela noite dá dois filhos com fração de spam 0,75 cada um. Onde fica a corda, e de quanto é o ganho debaixo da cúpula?

:::: answer Confira
Os dois filhos estão no mesmo ponto, 0,75, e o pai também. Não há reta para traçar nem altura para subir: ganho 0, na cúpula e em qualquer outra curva. Uma nota abaulada premia a pureza, e mesmo assim não dá nada para N.
::::
:::

::: /guess

A primeira curva que ficou popular para esse serviço se chama **entropia**: o tamanho da surpresa, em média, com o rótulo de uma mensagem tirada da folha, e isso se conta em bits. Uma folha só de spam, ou só de ok, não guarda surpresa nenhuma (0). Uma folha meio a meio é uma moeda honesta (1).

::: formula
\[ \part{ent}{C(a)} = \part{junk}{-a \, \part{log}{\log_2 a}} \part{keep}{{} - (1 - a) \log_2 (1 - a)}, \]

```python
import math
a = 0.75
junk = <<junk|-a * <<log|math.log2(a)>>>>
keep = <<keep|-(1 - a) * math.log2(1 - a)>>
<<ent|C>> = junk + keep
print(round(junk, 3), round(keep, 3), round(C, 3))
```

```text
0.311 0.5 0.811
```

- log: \(\log_2\) pergunta a que potência se eleva o 2 para dar \(a\). Para uma fração a resposta é negativa, então o sinal de menos na frente a deixa positiva: é uma surpresa. Quanto mais raro o resultado, maior a surpresa.
  Here: \(-\log_2 0.75 \approx 0.415\) e, para ok, \(-\log_2 0.25 = 2\).
- junk: A surpresa de ver spam, vezes a frequência com que você vê spam.
  Here: \(0.75 \times 0.415 \approx 0.311\).
- keep: A mesma coisa para ok. Quando a folha é pura, um dos dois seria \(0 \log_2 0\), que a gente combina de ler como 0: o que nunca acontece não acrescenta nada.
  Here: \(0.25 \times 2 = 0.5\).
- ent: A surpresa média do rótulo, em bits.
  Here: 0,811 bit.
- all: A surpresa de cada resultado, pesada pela frequência com que ele acontece.
:::

::: pencil
Sua vez, com números de verdade. A raiz tem 6 spams em 16, entropia 0,954. Divida pela pergunta U: a metade dos desconhecidos tem entropia 0,811 e a metade dos conhecidos é toda ok. Quanto U baixa a entropia?

:::: answer Confira
As metades são iguais, então a média dos filhos é \(0.5 \times 0.811 + 0.5 \times 0 \approx 0.405\). A queda é \(0.954 - 0.405 = 0.549\). Esse é o ganho de U com a entropia, e nenhuma outra pergunta chega perto: F e L dão 0,049, N dá 0.
::::
:::

Quando \(C\) é a entropia, o ganho se chama **ganho de informação**. A conta que você acabou de fazer serve para qualquer folha e qualquer pergunta. Chame de \(S\) as mensagens da folha e de \(i\) a feature da pergunta. Depois, seja \(q\) a fração de \(S\) que tem a feature \(i\), e \(p_1\), \(p_0\) as frações de spam do lado “sim” e do lado “não”. A fração de spam da própria folha é a média ponderada das duas, \(p = q p_1 + (1-q) p_0\).

::: formula
\[ \begin{aligned} \mathrm{Gain}(S, i) = {} & \part{before}{C\big(\part{avg}{q p_1 + (1 - q) p_0}\big)} \\ & - \part{after}{\big(q\, C(p_1) + (1 - q)\, C(p_0)\big)}. \end{aligned} \]

```python
import math

def C(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

q, p1, p0 = 4 / 8, 4 / 4, 2 / 4
p = <<avg|q * p1 + (1 - q) * p0>>
before = <<before|C(p)>>
after = <<after|q * C(p1) + (1 - q) * C(p0)>>
print(p, round(before, 3), after, round(before - after, 3))
```

```text
0.75 0.811 0.5 0.311
```

- avg: A fração de spam da folha antes de dividir, remontada a partir das duas metades.
  Here: dividindo por F, \(0.5 \times 1 + 0.5 \times 0.5 = 0.75\), e de fato 6 das 8 são spam.
- before: A nota do pai: a curva na média.
  Here: a entropia em 0,75 é 0,811.
- after: A nota média dos filhos, cada um pesado pelo tamanho. Se um lado não recebe mensagem nenhuma, o peso dele é 0 e ele sai da conta.
  Here: \(0.5 \times 0 + 0.5 \times 1 = 0.5\).
- all: Quanto a média dos filhos ficou abaixo da nota do pai, ou seja, o quanto a divisão deixou as coisas mais puras.
  Here: \(0.811 - 0.5 = 0.311\). Com o erro de treino como \(C\), a mesma divisão dá \(0.25 - 0.25 = 0\).
:::

A outra curva popular é o **índice de Gini**, \(C(a) = 2a(1-a)\): tire uma mensagem da folha, devolva e tire de novo, de forma independente. O índice é a chance de os dois rótulos saírem diferentes. Em \(a = 0.75\), dá 0,375. Essa curva também é abaulada, então funciona do mesmo jeito.

::: fold Os três ganhos em cada pergunta, no Python
Na raiz e depois no nó do remetente desconhecido. Cada linha traz os ganhos de F, L, U, N.

```python
import itertools, math

def H(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

C = {"err": lambda a: min(a, 1 - a), "info": H,
     "gini": lambda a: 2 * a * (1 - a)}
X = itertools.product([0, 1], repeat=4)
S = [(x, int(x[2] and (x[0] or x[1]))) for x in X]
P = lambda T: sum(y for _, y in T) / len(T)

def gain(S, i, c):
    parts = [[z for z in S if z[0][i] == v] for v in (1, 0)]
    after = sum(len(T) / len(S) * c(P(T)) for T in parts if T)
    return c(P(S)) - after

for T in (S, [z for z in S if z[0][2] == 1]):
    for name, c in C.items():
        print(name, [round(gain(T, i, c), 3) for i in range(4)])
```

Ele imprime:

```
err [0.0, 0.0, 0.25, 0.0]
info [0.049, 0.049, 0.549, 0.0]
gini [0.031, 0.031, 0.281, 0.0]
err [0.0, 0.0, 0.0, 0.0]
info [0.311, 0.311, 0.0, 0.0]
gini [0.125, 0.125, 0.0, 0.0]
```

Os três escolhem a pergunta U na raiz. Um nível abaixo, o erro de treino não enxerga absolutamente nada, e os outros dois veem na hora que F e L importam e N não. (Trocar a base do logaritmo multiplica todo ganho de informação pela mesma constante, então nunca muda qual pergunta vence. A gente usa a base 2.)
:::

::: cauliflower
A prova de que as duas curvas nunca deixam passar uma divisão dessas está no próximo bloco dobrado. Ela pede um pouco de cálculo, e nada mais adiante depende dos detalhes, então pode ficar para uma segunda leitura.
:::

::: fold O enunciado completo e a prova
Na matemática, \(\mathbb P_S[\cdot]\) é a probabilidade quando um exemplo é sorteado uniformemente de \(S\), ou seja, é só a fração dos exemplos de \(S\) para os quais a coisa vale, e a barra em \(\mathbb P_S[y = 1 \mid x_i = 1]\) se lê “entre os que têm”. Então \(q = \mathbb P_S[x_i = 1]\), \(p_1 = \mathbb P_S[y = 1 \mid x_i = 1]\), \(p_0 = \mathbb P_S[y = 1 \mid x_i = 0]\) e \(p = \mathbb P_S[y = 1] = q p_1 + (1-q) p_0\), pela lei da probabilidade total.

Uma função \(C\) em \([0,1]\) é **côncava** se \(C(qa + (1-q)a') \ge q C(a) + (1-q) C(a')\) para todos \(a, a', q \in [0,1]\): a corda entre dois pontos quaisquer do gráfico fica sobre o gráfico ou abaixo dele. Ela é **estritamente côncava** se a desigualdade for estrita sempre que \(a \ne a'\) e \(0 < q < 1\).

**Proposição (as três medidas de ganho).**

1. O ganho de informação e o índice de Gini usam cotas superiores do erro de treino: para todo \(a \in [0, 1]\), \(2a(1-a) \ge \min\{a, 1-a\}\) e \(-a\log_2 a - (1-a)\log_2(1-a) \ge \min\{a, 1-a\}\).
2. Nenhum dos três ganhos é negativo.
3. A entropia e o índice de Gini são estritamente côncavos, então os ganhos deles são estritamente positivos sempre que \(0 < q < 1\) e \(p_1 \ne p_0\), ou seja, sempre que a divisão cria dois grupos com frações de spam diferentes. O ganho pelo erro de treino é exatamente 0 sempre que \(p_1\) e \(p_0\) estão do mesmo lado de \(1/2\) (os dois no máximo \(1/2\), ou os dois pelo menos \(1/2\)), por mais diferentes que sejam.

O truque: um ganho é um teste de corda, então tudo sai do formato da curva.

*Prova.* Parte 1. As três funções não mudam quando se troca \(a\) por \(1 - a\) (spam e ok trocam de papel), então tome \(a \le 1/2\), caso em que \(\min\{a, 1-a\} = a\). Para o índice de Gini, \(1 - a \ge 1/2\), logo \(2a(1-a) \ge a\). Para a entropia \(H\), usamos a concavidade, provada na parte 3: \(H(0) = 0\), \(H(1/2) = 1\), e \(a = (1 - 2a) \cdot 0 + 2a \cdot \tfrac12\) é uma média ponderada de 0 e \(1/2\). Então \(H(a) \ge (1 - 2a) H(0) + 2a H(1/2) = 2a \ge a\).

A parte 3 vem primeiro, porque a parte 2 usa o resultado dela. A segunda derivada mede com que rapidez a inclinação muda; quando ela é negativa em todo o intervalo \((0,1)\), a inclinação não para de cair, o gráfico se curva para baixo e a função é estritamente côncava ali. O índice de Gini \(2a - 2a^2\) tem segunda derivada \(-4\). Para a entropia, a derivada de \(-a \log_2 a\) é \(-\log_2 a - 1/\ln 2\), com \(\ln 2 \approx 0.693\). Somando o termo espelhado, o de \(1 - a\), os dois \(1/\ln 2\) se cancelam e a primeira derivada é \(\log_2\frac{1-a}{a}\). Derivando mais uma vez, sai \(-\frac{1}{a(1-a)\ln 2}\): cerca de \(-7.7\) em \(a = 0.75\), e negativa em todo ponto de \((0,1)\).

Isso cobre as cordas dentro de \((0,1)\), mas a nossa divisão por F tem \(p_1 = 1\), que é uma ponta do intervalo, então falta um passo. Tome \(a < a'\) em \([0,1]\) e seja \(\varphi\) (fi) a função \(C\) menos a reta que passa por \((a, C(a))\) e \((a', C(a'))\). Então \(\varphi(a) = \varphi(a') = 0\), \(\varphi\) é contínua e, dentro de \((a, a')\), a segunda derivada dela é a de \(C\), negativa. Pelo teorema de Rolle (uma curva sem interrupções, que tem inclinação em todo ponto do meio e começa e termina na mesma altura, fica plana em algum ponto do meio), a inclinação é 0 em algum \(s\) entre \(a\) e \(a'\) e, como a inclinação não para de cair, ela é positiva antes de \(s\) e negativa depois. Portanto \(\varphi\) sobe a partir de 0 e desce de volta a 0, estritamente positiva no caminho: o gráfico está estritamente acima da corda. Com \(0 < q < 1\) e \(p_1 \ne p_0\), a concavidade estrita diz que \(C(q p_1 + (1-q) p_0) > q C(p_1) + (1-q) C(p_0)\), que é exatamente “ganho \(> 0\)”.

Para o erro de treino, \(C(a) = \min\{a, 1-a\}\) é o mínimo de duas funções lineares, e um mínimo assim é côncavo: para cada uma das duas retas \(g\), \(g(qa + (1-q)a') = q g(a) + (1-q) g(a') \ge q C(a) + (1-q) C(a')\), então a menor das duas retas também é pelo menos isso. Só que em \([0, 1/2]\) ela é a reta única \(C(a) = a\). Se \(p_1, p_0 \le 1/2\), então \(p \le 1/2\) também, e \(C(p) = p = q p_1 + (1-q) p_0 = q C(p_1) + (1-q) C(p_0)\): o ganho é exatamente 0. O caso \(p_1, p_0 \ge 1/2\) é igual, com a reta \(1 - a\).

Parte 2. Cada \(C\) é côncava, então \(C\) na média é pelo menos a média de \(C\): todo ganho é pelo menos 0. Quando \(q \in \{0, 1\}\), um lado fica vazio e o ganho é \(C(p) - C(p) = 0\). \(\blacksquare\)

Com que frequência o erro de treino fica cego? Sorteie divisões ao acaso e veja.

```python
import math, random

def H(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

err = lambda a: min(a, 1 - a)
gini = lambda a: 2 * a * (1 - a)
grid = [k / 1000 for k in range(1001)]
print(all(H(a) >= err(a) and gini(a) >= err(a) for a in grid))

rng, trials = random.Random(0), 100_000
for c in (err, H, gini):
    gains = []
    for _ in range(trials):
        q, p1, p0 = rng.random(), rng.random(), rng.random()
        p = q * p1 + (1 - q) * p0
        gains.append(c(p) - q * c(p1) - (1 - q) * c(p0))
    print(min(gains) > -1e-12, sum(g < 1e-12 for g in gains))
```

Ele imprime `True`, depois `True 49934`, `True 0` e `True 0`. As duas curvas ficam acima do erro de treino na grade inteira. Nenhum ganho é negativo. E o erro de treino diz que 49.934 de 100.000 divisões aleatórias não valem exatamente nada, cerca de metade, como era de esperar, porque \(p_1\) e \(p_0\) caem do mesmo lado de \(1/2\) metade das vezes. Com as notas curvas isso não acontece nunca.
:::

Junte as peças e você tem uma receita famosa chamada **ID3**, abreviação de “Iterative Dichotomizer 3”. Em palavras: se toda mensagem da folha tem o mesmo rótulo, pare ali; se não sobrou pergunta, fique com a maioria; senão, faça a pergunta de maior ganho de informação (o da entropia; com Gini é igual) e repita em cada um dos lados. Quando duas perguntas empatam e ganha a primeira na ordem FLUN, a receita reconstrói exatamente a árvore da auditora a partir das suas 16 mensagens, pergunta por pergunta. E ainda é barata: no máximo cerca de \(md^2\) passos, para \(m\) mensagens e \(d\) features.

::: fold O ID3 em pseudocódigo, três detalhes finos e quanto custa
A primeira chamada é \(\mathrm{ID3}(S, [d])\): a sequência de treino inteira e todas as features.

```
ID3(S, A)
  entrada: sequência de treino S, conjunto de features A ⊆ [d]
  if todo exemplo de S tem rótulo 1: return uma folha 1
  if todo exemplo de S tem rótulo 0: return uma folha 0
  if A está vazio: return uma folha com o rótulo da maioria de S
  j ← argmax, sobre i em A, de Gain(S, i)
  T1 ← ID3({(x, y) em S : x_j = 1}, A \ {j})
  T2 ← ID3({(x, y) em S : x_j = 0}, A \ {j})
  return a árvore cuja raiz pergunta x_j = 1?,
         com T1 no ramo sim e T2 no ramo não
```

\(A \subseteq [d]\) é o conjunto das perguntas ainda permitidas. O “argmax” devolve a feature de maior ganho, e não o ganho: na raiz do mundo minúsculo, é U. \(\{(x, y) \in S : x_j = 1\}\) são os exemplos que têm a feature \(j\), e \(A \setminus \{j\}\) é \(A\) sem \(j\).

Três detalhes finos. Uma feature usada num caminho sai do resto daquele caminho, porque todo exemplo dali para baixo já tem a mesma resposta para ela. Se todo exemplo que chega a um nó tem \(x_j = 1\), o filho “não” recebe um \(S\) vazio, e aí o primeiro teste passa por vacuidade, de modo que ele vira uma folha 1 que nenhum exemplo de treino alcança. E os empates precisam de uma regra: aqui, num empate do argmax ganha a feature de menor índice, e num empate de maioria ganha spam.

**Empate pode sair caro.** Com o erro de treino, o nó do remetente desconhecido é um empate triplo entre F, L e N. Se você desempatar para o lado de N, como uma regra azarada poderia fazer, o ID3 desperdiça uma divisão em N, na pergunta da noite, e depois tem que perguntar F e L separadamente dos dois lados. Ele ainda termina sem erro de treino nenhum, mas com 13 nós em vez de 7: são 42 bits de descrição em vez de 24, e cada bit a mais enfraquece o certificado.

**A nota também pesa no tamanho.** Em 300 rótulos com ruído do e-mail do laboratório (que vem daqui a pouco), o ID3 com ganho de informação ou com Gini cresce até 107 nós. Com erro de treino, vai a 173.

**Tempo de execução.** \(\mathrm{Gain}(S, i)\) só precisa de quatro contagens (quantos exemplos têm cada combinação de \(x_i\) e \(y\)), então custa \(O(|S|)\), em que \(|S|\) é o número de exemplos em \(S\) e \(O(\cdot)\) se lê “no máximo proporcional a”. Um nó com amostra \(S_v\) e conjunto de features \(A\) custa \(O(|S_v| \cdot |A|)\) para todos os ganhos, mais \(O(|S_v|)\) para dividir a amostra. Os nós de uma mesma profundidade recebem pedaços disjuntos de \(S\), então um nível custa \(O(md)\) no total. Cada nível tira uma feature, então a profundidade é no máximo \(d\), e o ID3 roda em tempo \(O(md^2)\).

Quanto ao espaço: a amostra de todo nó interno tem os dois rótulos, portanto pelo menos dois exemplos, e os nós internos de uma mesma profundidade têm amostras disjuntas. Então há no máximo \(m/2\) nós internos por nível e no máximo \(md/2\) ao todo, e guardar a árvore e os dados ocupa \(O(md)\). Prever um rótulo percorre um caminho só, \(O(d)\).
:::

## Árvore grande diz qualquer coisa

Por que não deixar o ID3 continuar dividindo até acertar todos os rótulos? Porque uma árvore que pode crescer à vontade consegue dizer *qualquer coisa*. Pergunte pela feature 1, depois pela feature 2 nos dois lados, e assim por diante até a feature \(d\): saem \(2^d\) folhas, uma para cada mensagem possível, e em cada uma você escreve o que quiser.

Então, sobre \(\{0,1\}^d\), as árvores calculam todas as funções que existem. Elas fragmentam o domínio inteiro (lição 6a: toda rotulagem do conjunto sai), e a dimensão VC delas é \(2^d\). Com as 29 features que a auditora aprovou, isso dá \(2^{29} = 536{,}870{,}912\), e, pelo teorema fundamental da lição 6a, os rótulos necessários para aprender essa classe crescem linearmente com esse número. Você já conhece esse filtro. É o memorizador da lição 1, fantasiado de árvore.

::: fold Com features numéricas é pior: k folhas fragmentam k mensagens
Pegue \(k\) mensagens com valores diferentes numa feature numérica, digamos 1, 2, 3, 4, 5. Monte uma corrente: a raiz pergunta “menor que 1,5?”, com uma folha do lado “sim”; do lado “não”, “menor que 2,5?”, e assim por diante. Cada mensagem cai na sua própria folha.

**Proposição (árvores com \(k\) folhas fragmentam \(k\) pontos).** Para todo \(k \ge 1\), as árvores de limiar com \(k\) folhas fragmentam algum conjunto de \(k\) mensagens. Então a classe das árvores de limiar sem restrição de tamanho tem dimensão VC infinita e, pelo teorema da lição 6a, não é PAC aprendível: não há número finito de exemplos que baste, para toda distribuição, para garantir um risco verdadeiro pequeno com alta confiança.

*Prova.* Escolha \(k\) mensagens com valores distintos numa feature e ordene os valores: \(v_1 < v_2 < \dots < v_k\). Ponha os cortes \(\theta_j = (v_j + v_{j+1})/2\), para \(j = 1, \dots, k - 1\), no meio do caminho entre vizinhos. Monte a corrente em que o \(j\)-ésimo nó interno pergunta \(\mathbb 1[x < \theta_j]\), com uma folha do lado “sim” e o próximo nó interno (ou, depois de \(\theta_{k-1}\), uma folha final) do lado “não”. A mensagem \(j\) responde “não” a \(\theta_1, \dots, \theta_{j-1}\), porque \(v_j\) está acima de cada um deles, e “sim” a \(\theta_j\). Então ela para na \(j\)-ésima folha, e a mensagem \(k\) chega à folha final. As \(k\) mensagens caem em \(k\) folhas diferentes, e, escrevendo \(y_j\) na folha \(j\), produzimos a rotulagem \((y_1, \dots, y_k)\) que quisermos. Isso funciona para todo \(k\), então nenhum número finito limita a dimensão VC. \(\blacksquare\)

```python
import itertools

points = [1.0, 2.0, 3.0, 4.0, 5.0]
cuts = [1.5, 2.5, 3.5, 4.5]

def chain(labels):
    def h(x):
        for theta, y in zip(cuts, labels):
            if x < theta:
                return y
        return labels[-1]
    return h

k = len(points)
ok = all(tuple(chain(ys)(x) for x in points) == ys
         for ys in itertools.product([0, 1], repeat=k))
print(k, len(cuts) + 1, ok)
```

Ele imprime `5 5 True`: com cinco folhas, saem todas as 32 rotulagens das cinco mensagens.
:::

Como um todo, portanto, a classe não tem salvação. Mas ela é feita de classes pequenas que têm salvação, porque árvore pequena tem pouca, e árvore grande tem um mundo. Você já viu esse formato antes, e a lição 7b construiu a ferramenta para ele. **Cada árvore que pague pelo que diz.**

## Cada folha custa bits

O trato da lição 7b é este: antes de ver qualquer rótulo, você fixa um jeito de escrever cada hipótese em bits, de modo que nenhuma descrição seja o começo de outra (**livre de prefixo**). Aí cada hipótese paga pelo comprimento de descrição que tem, e por mais nada.

E como se escreve uma árvore? Leia os nós em **pré-ordem**: a raiz, depois o lado “sim” inteiro, depois o lado “não” inteiro. Escreva um bloco de bits de tamanho fixo para cada nó, e um último bloco que diz “fim”. Um bloco precisa saber dizer \(d + 3\) coisas: uma das \(d\) perguntas, “folha 1”, “folha 0” ou “fim”.

[[diagram:code]]

::: formula
\[ \part{total}{|h|} = \part{blocks}{(n + 1)} \part{bits}{\lceil \log_2 (\part{options}{d + 3}) \rceil}. \]

```python
import math
d, n = 4, 7
options = <<options|d + 3>>
b = <<bits|math.ceil(math.log2(options))>>
blocks = <<blocks|n + 1>>
print(options, b, <<total|blocks * b>>)
```

```text
7 3 24
```

- options: As coisas que um bloco precisa saber dizer: qualquer uma das \(d\) perguntas, ou folha 1, ou folha 0, ou fim.
  Here: 4 perguntas mais 3, então 7.
- bits: Com \(b\) bits dá para escrever \(2^b\) sequências diferentes, então pegue o menor \(b\) em que \(2^b\) chegue pelo menos a essa quantidade. Os colchetes \(\lceil \cdot \rceil\) arredondam para cima, até um número inteiro: é o **teto**.
  Here: 2 bits dão 4 sequências, pouco; 3 dão 8.
- blocks: Um bloco por nó, mais o bloco de fim.
  Here: \(7 + 1 = 8\).
- total: \(|h|\), o comprimento da descrição. As barras querem dizer “quantos bits”.
  Here: \(8 \times 3 = 24\) bits.
- all: Cada bloco recebe só os bits necessários para nomear uma opção, e uma árvore com \(n\) nós são \(n + 1\) blocos.
:::

Contando em folhas fica mais simpático. Uma árvore com \(L\) folhas tem \(L - 1\) nós internos, então \(n + 1 = 2L\) blocos. Com 29 features, um bloco tem 5 bits, ou seja, **cada folha custa 10 bits**. Menos folhas são menos regras para ler e menos bits para pagar.

::: fold Os 24 bits por extenso e a prova de que o código é livre de prefixo
Numere F, L, U, N de 0 a 3, “folha 1” como 4, “folha 0” como 5 e “fim” como 6.

```python
import math

d = 4
b = math.ceil(math.log2(d + 3))
F, L, U, N, LEAF1, LEAF0, END = range(d + 3)
tree = [U, F, LEAF1, L, LEAF1, LEAF0, LEAF0]
code = "".join(format(s, f"0{b}b") for s in tree + [END])
print(b, len(code))
print(code)
```

Ele imprime `3 24` e `010000100001100101101110`.

**Lema (o código de árvores é livre de prefixo).** Para todo \(d\), o código em pré-ordem com um bloco de fim dá descrições distintas a árvores distintas, e nenhuma descrição é prefixo próprio de outra.

*Prova.* A parte do prefixo é rápida. O bloco de fim aparece numa descrição exatamente uma vez, como o último bloco. Se uma descrição \(c\) fosse prefixo próprio de outra mais longa \(c'\), então \(c'\) teria o bloco de fim de \(c\) antes do último bloco dele, o que nunca acontece.

Para a outra parte, mostramos que uma pré-ordem só pode ser lida de volta de um jeito. Leia os blocos da esquerda para a direita e mantenha um contador de **vagas abertas**, que começa em 1, a vaga da raiz. Um nó interno preenche uma vaga e abre duas, então o contador sobe 1. Uma folha preenche uma e não abre nenhuma, então ele desce 1. Afirmação: se começamos a ler uma subárvore com o contador em \(c_0 \ge 1\), o contador continua pelo menos em \(c_0\) até o último bloco da subárvore, e esse bloco o leva a exatamente \(c_0 - 1\).

Provamos a afirmação por indução no tamanho da subárvore. Uma folha sozinha é um bloco que leva \(c_0\) a \(c_0 - 1\). Num nó interno, o bloco dele leva o contador a \(c_0 + 1\). Por indução, a subárvore “sim” o mantém pelo menos em \(c_0 + 1\) e termina em \(c_0\). Depois a subárvore “não” começa em \(c_0\), fica pelo menos em \(c_0\) e termina em \(c_0 - 1\). Antes do último bloco, o contador nunca caiu abaixo de \(c_0\).

Agora suponha que duas árvores tenham a mesma descrição. Os primeiros blocos coincidem, então as raízes coincidem. Se a raiz é uma folha, as duas árvores são essa folha. Se não é, a afirmação diz que o código da subárvore “sim” termina na primeira vez em que o contador volta a 1 depois do bloco da raiz, o mesmo momento nas duas, já que as sequências são iguais. Então as duas subárvores “sim” têm a mesma descrição, e as duas subárvores “não” também, porque são o que sobra antes do bloco de fim. Por indução no tamanho, as árvores são iguais. \(\blacksquare\)

O contador mostra uma coisa um pouco mais forte: uma pré-ordem avisa sozinha onde termina, porque o contador só chega a 0 pela primeira vez no último nó. Com um bloco a mais, o de fim, a primeira parte da prova cabe numa linha.

O mesmo lema num caso pequeno: todas as árvores com no máximo 7 nós sobre 2 features.

```python
import itertools

def trees(n, d):
    if n == 1:
        return [("1",), ("0",)]
    out = []
    for a in range(1, n - 1, 2):
        for l, r in itertools.product(trees(a, d),
                                      trees(n - 1 - a, d)):
            out += [(f"x{i}",) + l + r for i in range(1, d + 1)]
    return out

C = [t + ("end",) for n in (1, 3, 5, 7) for t in trees(n, 2)]
clash = any(a != b and b[:len(a)] == a for a in C for b in C)
print(len(C), clash, len(set(C)) == len(C))
```

Ele imprime `714 False True`: 714 árvores, nenhuma descrição prefixo de outra, todas diferentes.
:::

Por que esse código é livre de prefixo? Toda descrição tem exatamente um bloco de “fim”, o último, então nenhuma pode parar no meio de outra. E duas árvores diferentes nunca dão a mesma sequência, porque os blocos só podem ser lidos de volta de um jeito. Era só isso que a lição 7b pedia. Coloque esses bits na cota da lição 7b e sai o seu certificado, válido para **todas as árvores ao mesmo tempo**.

**Teorema (a cota do comprimento de descrição para árvores).** Sejam \(\mathcal X = \{0,1\}^d\) e \(b = \lceil \log_2(d + 3) \rceil\). Para toda distribuição \(\mathcal D\) sobre \(\mathcal X \times \{0,1\}\), todo \(m\) e todo \(\delta \in (0, 1)\), com probabilidade pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), toda árvore de decisão \(h\) com \(n\) nós satisfaz

::: formula
\[ \part{true}{L_{\mathcal D}(h)} \le \part{fit}{L_S(h)} + \part{gap}{\sqrt{\frac{\part{bits}{(n + 1)\, b} + \part{conf}{\log(2/\delta)}}{\part{data}{2m}}}}. \]

```python
import math
LS, n, b, m, delta = 0.1, 7, 5, 1000, 0.05
bits = <<bits|(n + 1) * b>>
conf = <<conf|math.log(2 / delta)>>
gap = <<gap|math.sqrt((bits + conf) / <<data|(2 * m)>>)>>
print(bits, round(conf, 3), round(gap, 3))
print(<<true|round(<<fit|LS>> + gap, 3)>>)
```

```text
40 3.689 0.148
0.248
```

- fit: O risco empírico: a fração das suas \(m\) mensagens rotuladas que a árvore erra.
  Here: 10%, ou seja, 0,1.
- bits: O comprimento da descrição da árvore.
  Here: 7 nós sobre 29 features: \(8 \times 5 = 40\).
- conf: O preço da confiança. \(\delta\) é a chance de falhar que você aceita para o certificado, e \(\log\) é o logaritmo natural.
  Here: \(\log 40 \approx 3.689\).
- data: Mais rótulos, preço menor.
  Here: 2.000.
- gap: O preço desta árvore com esta quantidade de rótulos: bits mais confiança, divididos pelos rótulos, debaixo de uma raiz quadrada.
  Here: 0,148.
- true: O risco verdadeiro: a chance de errar a próxima mensagem.
  Here: no máximo 0,248.
- all: O risco verdadeiro é no máximo os erros nos rótulos mais um preço que cresce a cada nó e encolhe a cada rótulo.
  Here: \(0.1 + 0.148 = 0.248\).
:::

Essa “probabilidade pelo menos \(1 - \delta\)” se refere ao sorteio dos rótulos. Em todos os sorteios, a não ser num azar de no máximo 5% deles, a desigualdade vale para todas as árvores juntas, inclusive a que você escolher depois de olhar. Nenhuma árvore precisa ser perfeita, e os rótulos podem ter ruído.

Agora, ganha de um lado e paga do outro. Uma árvore maior se ajusta melhor aos rótulos e paga mais. A nossa aposta, o conhecimento prévio que faz isso funcionar, é que existe alguma árvore **pequena e precisa ao mesmo tempo**.

::: fold Duas árvores de uma semana de e-mail, com preço
Pegue 29 features e 1.000 rótulos, com \(\delta = 0.05\). Uma árvore tem 321 nós e acerta todos os rótulos. Outra tem 7 nós e erra 9,6%. Depois a pequena de novo, com 1.500 rótulos, e, por último, a quantidade de rótulos com que a raiz quadrada de uma árvore de 7 nós cai para 0,15.

```python
import math

def tree_bound(LS, n, d, m, delta=0.05):
    bits = (n + 1) * math.ceil(math.log2(d + 3))
    return LS + math.sqrt((bits + math.log(2 / delta)) / (2 * m))

print(round(tree_bound(0.0, 321, 29, 1000), 3))
print(round(tree_bound(0.096, 7, 29, 1000), 3))
print(round(tree_bound(0.096, 7, 29, 1500), 3))
need = (8 * 5 + math.log(2 / 0.05)) / (2 * 0.15 ** 2)
print(math.ceil(need))
```

Ele imprime `0.898`, `0.244`, `0.217` e `971`. A árvore grande é perfeita nos rótulos dela e não certifica quase nada. A pequena erra quase uma mensagem em cada dez e sai com certificado de 0,244.
:::

::: fold A prova, que é quase toda da lição 7b
Falta fechar uma brecha: uma hipótese é uma função, e muitas árvores calculam a mesma função. Então descrevemos uma função \(h\) pelo código de uma menor árvore que a calcula, desempatando por uma regra fixada de antemão. Assim, funções diferentes recebem códigos de árvores diferentes.

*Prova.* Seja \(\mathcal H\) o conjunto das funções calculadas por árvores de decisão sobre \(\{0,1\}^d\), descritas desse jeito. Pelo lema, a linguagem é livre de prefixo, e ela depende só de \(d\), portanto está fixada antes de qualquer dado ser visto. A cota MDL da lição 7b diz então que, com probabilidade pelo menos \(1 - \delta\), todo \(h \in \mathcal H\) tem \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{(|h| + \log(2/\delta))/(2m)}\). Pegue qualquer árvore com \(n\) nós e seja \(h\) a função dela. Uma menor árvore para \(h\) tem \(n' \le n\) nós, então \(|h| = (n' + 1) b \le (n + 1) b\). A raiz quadrada cresce com o numerador, então colocar \((n+1)b\) ali só afrouxa a cota. Ela vale para todas as árvores ao mesmo tempo, no mesmo evento. \(\blacksquare\)
:::

## Veja uma árvore pagar

Hora de testar no e-mail que o laboratório usa daqui para a frente. São 29 features de sim ou não aprovadas, cada uma presente metade das vezes. A verdade é a árvore da auditora em F, L e U. E os seus usuários erram o clique: **um rótulo em cada dez vem trocado**, então não há filtro no mundo que consiga um risco verdadeiro abaixo de 0,1.

Você tem 1.000 rótulos de uma semana desse e-mail. O ID3 continua dividindo até concordar com todos eles. Dê um palpite primeiro e depois vá podando a árvore no controle.

[[lab]]

::: talk
**Pureza:** As minhas folhas estão todas um brinco. Não tem uma mensagem de treino na caixa errada.

**Comprimento de Descrição:** Você tem 161 folhas. A 10 bits cada.

**Pureza:** E você prefere que eu *erre*?

**Comprimento de Descrição:** Em alguns rótulos, prefiro. Tem clique errado no meio, e você fez uma regra para cada um.

**Pureza:** Uma regra para cada clique errado é capricho.

**Comprimento de Descrição:** É um memorizador. Dividiu mais, paga mais.
:::

## Passe a tesoura

Um limite de profundidade não resolve: no laboratório, nenhuma profundidade baixou o certificado até 0,25. É uma ferramenta cega, que corta todos os caminhos na mesma profundidade, tanto faz se o caminho estava aprendendo alguma coisa ou só decorando.

Num mundo perfeito, você pularia tudo isso e escolheria, entre todas as árvores, a de menor certificado. (Essa é a regra MDL da lição 7b.) Ninguém conhece um jeito rápido de fazer isso e, a não ser que \(\mathrm P = \mathrm{NP}\) (lição 8), não existe nenhum que rode em tempo polinomial no tamanho da árvore, nas features e nos rótulos. Então o ID3 é **guloso**: pega a melhor pergunta do momento e nunca olha para trás. Ele não promete a melhor árvore. Por sorte, o certificado não quer saber como você achou a sua.

Então primeiro cultive a árvore grande e depois faça a **poda**. Suba das folhas até a raiz. Em cada nó, experimente trocar o nó por uma folha 1, por uma folha 0, pela subárvore “sim” ou pela subárvore “não” dele, ou deixar como está. Fique com a opção que der o menor certificado para a árvore inteira.

Experimente numa semana pequena, com só 300 rótulos. O ID3 cresce até 107 nós. Ele acerta todos os rótulos, o certificado dele sai em 0,952, que não serve para nada, e o risco verdadeiro é 0,220. A poda deixa 7 nós: dez rótulos errados em cada cem, certificado 0,370, risco verdadeiro 0,100. Esse certificado ainda passa de 0,25, mas só porque com 300 rótulos o preço é alto. Olhe o que sobrou. Os 7 nós são U, depois F, depois L. **A poda jogou fora uma centena de nós de erros decorados e achou a árvore da auditora lá embaixo.**

::: questions
**A poda olhou os rótulos para decidir o que cortar. Isso não é trapaça?** Não. O certificado vale para todas as árvores ao mesmo tempo, então cobre qualquer uma que você apresente. O que anularia o certificado seria mudar o *código* depois de ver os rótulos, por exemplo encurtando os blocos porque algumas features nunca apareceram nas suas árvores.
:::

::: fold O procedimento de poda, um passo desenhado e o custo
Serve qualquer régua \(f(T, m)\) que estime ou limite o risco verdadeiro de uma árvore aprendida com \(m\) exemplos. A cota do comprimento de descrição é uma escolha natural.

```
Prune(T, f, m)
  entrada: uma árvore T e uma estimativa ou cota f(T, m) do
           risco verdadeiro de uma árvore aprendida com m exemplos
  for cada nó j de T, subindo de baixo para cima (folhas primeiro):
    candidatas:
      T com o nó j trocado por uma folha 1
      T com o nó j trocado por uma folha 0
      T com o nó j trocado pela subárvore sim dele
      T com o nó j trocado pela subárvore não dele
      T sem mudança
    T ← a candidata com o menor f(candidata, m)
  return T
```

Subir uma subárvore quer dizer apagar a pergunta do nó \(j\) e deixar toda mensagem que chega ali seguir por um ramo só, o escolhido, seja qual for a resposta dela. Às vezes a pergunta no alto de um ramo é ruído e as úteis estão embaixo dela, e essa jogada salva as úteis. Aqui está o último passo da subida descrita acima, na raiz.

[[diagram:prune]]

O outro remédio comum é parar antes, limitando o número de divisões ou a profundidade.

**Tempo de execução.** A subida visita cada um dos \(n\) nós uma vez e testa cinco candidatas ali. Dar nota a uma candidata é mandar todos os \(m\) exemplos por caminhos de no máximo \(d\) perguntas, além de contar os nós, ou seja, \(O(md + n)\). Ao todo, \(O(n(md + n))\) de tempo e \(O(n + md)\) de espaço. A árvore do ID3 tem \(n = O(md)\) nós, então isso é polinomial, ainda que não seja elegante.
:::

## Consiga a assinatura

De volta à mesa da auditora, com duas condições por escrito:

1. Uma árvore que uma pessoa consiga ler: **no máximo 8 folhas**, portanto no máximo 8 regras.
2. Um certificado: com probabilidade pelo menos 0,95, **risco verdadeiro no máximo 0,25**, tirado da cota, e não de uma olhada otimista em mensagens novas.

Os seus usuários rotulam no máximo 2.000 mensagens por semana, e a chefe paga por cada uma, então quanto menos, melhor. Escolha como cultivar a árvore e quantos rótulos comprar. O laboratório faz mais uma verificação que a auditora aprovaria: calcula a chance de a sua receita passar, e ela tem que ser de pelo menos 9 em 10, para semana de sorte não valer.

[[lab-act2]]

## O que você leva para a sua mesa

::: recap
- Uma **árvore de decisão** responde com um caminho de perguntas de sim ou não, e cada caminho é uma regra que uma pessoa consegue ler.
- Árvore grande diz qualquer coisa (dimensão VC \(2^d\)), então o tamanho tem que ser pago: uma árvore com \(n\) nós ocupa \((n+1)\lceil \log_2(d+3)\rceil\) bits, e \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{((n+1)b + \log(2/\delta))/(2m)}\) vale para todas as árvores ao mesmo tempo.
- O **ID3** cresce de forma gulosa, pegando o maior ganho primeiro, em tempo \(O(md^2)\). A entropia e o Gini enxergam qualquer divisão que mude a fração de spam, e o erro de treino deixa passar as que não viram maioria nenhuma.
- A **poda** com a cota troca alguns erros de treino por muito menos folhas, e não perde o certificado.
- Um número vira perguntas de sim ou não, com um limiar por brecha, e uma **floresta** de árvores que votam acerta mais e fica mais difícil de ler. As duas coisas estão logo abaixo, se bater a curiosidade.
:::

## E-mail que não se encaixa em regra nenhuma

A auditora assina. O pessoal do *compliance* fica encantado por exatamente um mês.

Depois começam a passar avisos de encomenda e faturas. Uns são de verdade e outros são armadilha, e eles não se parecem com nada do que a árvore pergunta, então caem na folha que calhar. O certificado não mentiu, porque falava do e-mail do mês passado. Você poderia escrever mais perguntas, e no mês que vem haveria mais e-mail.

Uma pessoa da equipe se debruça na sua mesa. “Para que perguntar qualquer coisa? Ache as mensagens antigas mais parecidas com a nova e copie o rótulo delas.” Sem árvore, sem regras, sem treino nenhum. Parece simples demais para funcionar. Funciona? E quando é que a ideia se esborracha? Isso fica para a próxima lição.

## Ainda com curiosidade?

Nada daqui é necessário para o que vem depois, e cada bloco dobrado se sustenta sozinho.

### Números: limiares

A hora, o número de palavras, o número de links: como uma árvore pergunta sobre essas coisas? Transforme cada uma num punhado de features de sim ou não e rode o ID3 sem mudar nada.

::: fold A redução, a prova e a busca rápida
Um limiar tem infinitas posições, mas as suas mensagens não conseguem distinguir a maioria delas. Então o plano é achar as brechas entre os valores que você viu e fazer uma pergunta por brecha. Aqui estão as horas de oito mensagens.

```python
hours = [23.5, 2.0, 14.25, 9.0, 2.0, 19.75, 9.0, 3.5]
inf = float("inf")
x = [-inf] + sorted(hours) + [inf]
m = len(hours)
gaps = [(x[j], x[j + 1]) for j in range(m + 1)
        if x[j] < x[j + 1]]
print(m + 1, len(gaps))
print(gaps[0], gaps[2])
```

Ele imprime `9 7` e depois `(-inf, 2.0) (3.5, 9.0)`: oito mensagens dão lugar a nove brechas, os dois 2,0 e os dois 9,0 fecham duas, e 4, 7 e 8,99 ficam todos na terceira. Um número por brecha basta, por exemplo o do meio, mais um abaixo de tudo e um acima:

```python
hours = [23.5, 2.0, 14.25, 9.0, 2.0, 19.75, 9.0, 3.5]
v = sorted(set(hours))
mids = [(a + b) / 2 for a, b in zip(v, v[1:])]
thetas = [v[0] - 1] + mids + [v[-1] + 1]

def split(theta):
    return tuple(h < theta for h in hours)

built = {split(t) for t in thetas}
grid = [k / 100 for k in range(-100, 2600)]
print(len(thetas), len(built))
print(all(split(t) in built for t in grid))
```

Ele imprime `7 7` e `True`: sete limiares, sete divisões diferentes, e todo limiar de uma grade fina de \(-1\) a 26 dá uma delas.

Agora com nomes, para provar. Chame as mensagens de treino de \(x_1, \dots, x_m\) e, para uma feature numérica \(i\), sejam \(x_{1,i} \le \dots \le x_{m,i}\) os valores dela em ordem (\(x_{j,i}\) é o \(j\)-ésimo menor). Dois substitutos fecham as pontas: \(x_{0,i} = -\infty\) e \(x_{m+1,i} = +\infty\). Onde \(x_{j,i} < x_{j+1,i}\), para \(j = 0, \dots, m\), há uma brecha de verdade: escolha um \(\theta_{j,i}\) qualquer estritamente dentro dela e acrescente a feature de sim ou não \(\mathbb 1[x_i < \theta_{j,i}]\). Faça isso para toda feature numérica e você ganha no máximo \(m + 1\) features novas para cada uma, \(d(m+1)\) ao todo, cerca de \(dm\).

**Proposição (limiares se reduzem a features de sim ou não).** Para toda árvore \(T\) cujas regras de divisão são limiares \(\mathbb 1[x_i < \theta]\) nas features originais, existe uma árvore \(T'\) sobre as features de sim ou não construídas, com o mesmo formato, o mesmo número de nós e o mesmo rótulo em toda mensagem de treino. Em particular, \(L_S(T') = L_S(T)\).

*Prova.* Pegue um nó de \(T\) com a regra \(\mathbb 1[x_i < \theta]\) e seja \(j\) o número de mensagens de treino cuja feature \(i\) está abaixo de \(\theta\). Na ordem crescente, elas são as \(j\) primeiras, então \(x_{j,i} < \theta \le x_{j+1,i}\). Logo \(x_{j,i} < x_{j+1,i}\), e \(\theta_{j,i}\) existe. Cada mensagem de treino \(x_t\) ou tem \(x_{t,i} \le x_{j,i}\), e aí está abaixo de \(\theta\) e de \(\theta_{j,i}\), ou tem \(x_{t,i} \ge x_{j+1,i}\), e aí é pelo menos \(\theta\) e está acima de \(\theta_{j,i}\). Então as duas regras concordam em toda mensagem de treino. Troque desse jeito a regra de todos os nós e mantenha todas as folhas. Uma mensagem de treino responde a cada pergunta de \(T'\) como respondia em \(T\), segue o mesmo caminho e chega à mesma folha. \(\blacksquare\)

**Tempo de execução.** Feito do jeito ingênuo, são cerca de \(dm\) features e cada ganho custa \(O(m)\), então um nó custa \(O(dm^2)\). Ordenar e depois varrer, como no *decision stump* da lição 10a, baixa isso para \(O(dm \log m)\). Aqui, \(x_{(t),i}\) é a feature \(i\) do \(t\)-ésimo exemplo depois da ordenação, e \(y_{(t)}\) é o rótulo dele.

```
BestThreshold(S, i, C)
  ordene os exemplos de S pela feature i: x_(1),i ≤ ... ≤ x_(m),i
  left_n ← 0, left_junk ← 0, total_junk ← quantidade de spam em S
  best ← (−∞, none)
  for t = 1..m−1:
    left_n ← left_n + 1
    left_junk ← left_junk + y_(t)
    if x_(t),i < x_(t+1),i:
      q ← left_n / m
      p1 ← left_junk / left_n
      p0 ← (total_junk − left_junk) / (m − left_n)
      g ← C(total_junk / m) − q·C(p1) − (1 − q)·C(p0)
      if g > best.gain: best ← (g, ponto médio dos dois valores)
  return best
```

A linha do ganho é a fórmula do ganho com \(q\), \(p_1\) e \(p_0\) lidos de contagens acumuladas, então cada candidato custa \(O(1)\), uma varredura custa \(O(m)\) e, depois da ordenação em \(O(m \log m)\), o nó inteiro sai por \(O(dm \log m)\), com \(O(m)\) de espaço extra. Os limiares abaixo e acima de tudo têm ganho 0, então a varredura os pula.
:::

### Uma floresta inteira

Cultive várias árvores e deixe que elas votem. Muitas vezes o acerto melhora. Adivinhe o que acontece com a legibilidade.

::: fold Florestas aleatórias: o que são, quanto custam e o que se perde
Uma árvore sozinha é muito instável: troque alguns rótulos e ela pode fazer perguntas bem diferentes. Então jogue sorteio no meio, de propósito, muitas vezes, e deixe os resultados votarem. Isso é uma **floresta aleatória**: uma coleção de árvores de decisão que responde com a maioria das árvores.

De onde vem o acaso de cada árvore? Aqui vai uma mistura popular de duas fontes. Os dados: cada árvore ganha a sua própria sequência de treino \(S'\), de \(m'\) exemplos, sorteados de \(S\) uniformemente **com reposição**, então alguns exemplos aparecem várias vezes e outros nenhuma. As perguntas: em cada divisão, a árvore só pode escolher entre \(k\) features tiradas ao acaso. Com um \(k\) pequeno, as árvores são empurradas a fazer perguntas diferentes, assim não correm todas atrás da mesma coincidência, e a votação consegue cancelar parte dos erros delas.

```
RandomForest(S, T, m', k)
  for t = 1..T:
    S' ← m' exemplos sorteados de S, uniformemente, com reposição
    tree_t ← ID3 em S', em que cada divisão pega a melhor feature
             entre k features sorteadas uniformemente dentre
             as que ainda estão livres naquele caminho
  return h(x) = voto da maioria de tree_1(x), ..., tree_T(x)
```

Aqui, \(T\) é o número de árvores. Em termos gerais, a árvore número \(t\) é o que um algoritmo de aprendizado \(A\) devolve ao receber \(S\) junto com um vetor aleatório \(\theta_t\), novo e independente para cada árvore. Aqui, \(\theta\) quer dizer essas escolhas aleatórias (os sorteios de \(S'\) e os conjuntos \(I_1, I_2, \dots\) de \(k\) features, um por divisão), e não um limiar. Escolhendo outro \(A\) ou outra distribuição para \(\theta\), sai um tipo diferente de floresta.

Quão diferentes são as reamostras? Com \(m' = m\), um sorteio deixa de pegar um dado exemplo com probabilidade \(1 - 1/m\), e todos os \(m\) sorteios deixam de pegá-lo com probabilidade \((1 - 1/m)^m\). Então uma reamostra contém cerca de \(1 - (1 - 1/m)^m \approx 1 - 1/e\) dos exemplos distintos, com \(e \approx 2.718\): **cerca de 37% ficam de fora**, e outros se repetem.

```python
import random

rng, m, trials = random.Random(0), 1000, 2000
seen = 0
for _ in range(trials):
    boot = [rng.randrange(m) for _ in range(m)]
    seen += len(set(boot)) / m
print(round(seen / trials, 3), round(1 - (1 - 1 / m) ** m, 3))
```

Ele imprime `0.633 0.632`.

**Tempo de execução.** A reamostra custa \(O(m')\). Uma árvore é o ID3 com \(k\) ganhos por nó em vez de até \(d\): \(O(m'k)\) por nível, no máximo \(d\) níveis, ou seja, \(O(m'kd)\). A floresta treina em \(O(Tm'kd)\), rotula uma mensagem em \(O(Td)\) e guarda até \(O(Tm'd)\) nós.

Num sorteio do e-mail do laboratório com 500 rótulos, a árvore sem poda tem 153 nós e risco verdadeiro 0,224. Uma floresta de 25 árvores, cada uma cultivada com ganho de informação numa reamostra de 500 e escolhendo entre \(k = 10\) features por divisão, sai com um risco verdadeiro de cerca de 0,11, perto do piso, sem poda nenhuma. Ela também tem cerca de 3.500 nós. Agora entregue *isso* para a auditora. “Foi para o spam porque 14 de 25 árvores disseram” não é motivo que alguém consiga conferir.

Neste mundo a troca não compra nada, porque a árvore única podada chega a 0,100 com 7 nós: a verdade aqui é uma árvore pequena, e a poda a encontra. Quando a verdade não é uma árvore pequena, muitas vezes a floresta é a escolha que acerta mais, e aí você tem que decidir qual das duas coisas o *compliance* quer mais.
:::

### Teste o que ficou

::: pencil
1. A sua sequência de treino tem só dois exemplos: a mesma mensagem 1011, uma vez rotulada como spam e outra como ok, com \(d = 4\). Siga o ID3 com ganho de informação (empates vão para a feature de menor índice, empates de maioria para spam, e um ramo vazio vira uma folha 1). Que árvore sai, com quantos nós e com que risco empírico? Qual é o menor risco empírico que alguma árvore consegue ter aqui, e o que a poda com a cota devolve?

:::: answer Resposta 1
Todo ganho é 0, porque os dois exemplos são a mesma mensagem. A raiz pergunta F; os dois exemplos vão para o “sim”, e o lado “não”, vazio, vira uma folha 1. Depois L (os dois vão para o “não”, e o “sim”, vazio, vira folha 1), U, N e, sem feature sobrando, um empate de maioria: spam. Resultado: 4 nós internos e 5 folhas, todas dizendo 1, portanto \(n = 9\) e risco empírico \(1/2\). Nenhuma árvore ganha de \(1/2\): é uma mensagem com dois rótulos. A poda devolve uma folha só, \(n = 1\). A cota dela é \(2.056\), contra \(3.402\) da árvore grande (com dois rótulos, nenhuma das duas promete coisa alguma).
::::

2. A lição 7b avisou que escolher o código depois de ver os rótulos quebra a garantia. A poda escolhe uma árvore depois de ver os rótulos. Por que o certificado dela continua valendo? E qual passo da prova do teorema quebraria se você encurtasse os blocos, depois de ver \(S\), tirando as features pelas quais nenhuma árvore sua chegou a perguntar?

:::: answer Resposta 2
A cota vale num único evento, de probabilidade pelo menos \(1 - \delta\), para todas as árvores ao mesmo tempo, então vale para a árvore que qualquer regra escolher. O código depende só de \(d\), fixado de antemão. Tirar features depois de ver \(S\) faz o código depender de \(S\). O passo que quebra é “a linguagem está fixada antes de qualquer dado”, de que a cota da lição 7b precisa: os pesos \(2^{-|h|}\) seriam escolhidos depois dos dados, então os eventos ruins que você soma não são aqueles que entraram no seu orçamento.
::::

3. Com \(d = 29\), \(\delta = 0.05\) e \(m = 1{,}500\): uma árvore podada tem 11 nós e risco empírico 0,08, e outra tem 7 nós e risco empírico 0,10. Qual cota é menor, e por quanto? Se os dois riscos não mudarem, a partir de que \(m\) a árvore maior ganha?

:::: answer Resposta 3
11 nós: 12 blocos, 60 bits, \(0.08 + \sqrt{(60 + \log 40)/3000} \approx 0.2257\). 7 nós: 40 bits, \(0.10 + \sqrt{(40 + \log 40)/3000} \approx 0.2207\). A árvore pequena ganha por 0,005. A grande passa a ganhar quando \((\sqrt{63.689} - \sqrt{43.689})/\sqrt{2m} < 0.02\), de \(m = 2{,}349\) em diante.
::::
:::

### Dois problemas

::: pencil
**Nenhuma rotulagem fica fora do alcance.** Escolha um jeito qualquer de rotular as \(2^d\) mensagens. Monte uma árvore que faça exatamente isso e não passe da profundidade \(d\). Depois diga qual é a dimensão VC de todas as árvores de decisão sobre \(\{0,1\}^d\) e por que ela não pode ser maior. Travou? Faça primeiro \(d = 2\) no papel.

:::: answer Confira
Use indução em \(d\). Com \(d = 0\) só há uma mensagem, então uma folha. Caso contrário, pergunte “\(x_1 = 1\)?”. Em cada lado, \(x_1\) já é conhecido, então o que falta decidir é uma rotulagem de \(d - 1\) features, e por indução uma árvore de profundidade no máximo \(d - 1\) faz isso sem perguntar de novo por \(x_1\). Pendure as duas embaixo da pergunta: profundidade no máximo \(d\). Então toda rotulagem de \(\{0,1\}^d\) sai, todas as \(2^d\) mensagens são fragmentadas, e nenhuma classe consegue fragmentar mais pontos do que existem. A dimensão VC é exatamente \(2^d\).
::::
:::

::: pencil
**Um ou outro, nunca os dois.** Alguns spammers mandam “FREE” ou um link, nunca os dois juntos: spam quer dizer exatamente um entre F e L. Os usuários rotulam oito mensagens.

| F | L | N (noite) | rótulo |
|---|---|---|---|
| 1 | 0 | 1 | spam |
| 1 | 0 | 1 | spam |
| 0 | 1 | 1 | spam |
| 0 | 1 | 0 | spam |
| 0 | 0 | 1 | ok |
| 0 | 0 | 0 | ok |
| 1 | 1 | 0 | ok |
| 1 | 1 | 0 | ok |

Uma árvore pode fazer duas perguntas por mensagem. O que o ID3, com ganho de informação, pergunta primeiro, e quantas das oito a árvore dele consegue acertar, no máximo? Depois ache uma árvore de duas perguntas que acerte as oito.

:::: answer Confira
Se dividir por F ou por L, cada lado fica meio spam: ganho 0 para os dois. N se sai melhor: à noite, 3 de 4 são spam, e de dia, 1 de 4, um ganho de cerca de 0,189. Então o ID3 começa por N. No lado da noite (spam 101, 101, 011; ok 001), F sozinha ou L sozinha deixa um erro, e o mesmo acontece no lado do dia (spam 010; ok 000, 110, 110). Seja qual for a escolha ali, ele acerta no máximo 6 de 8: erro de treino de pelo menos \(1/4\).

Agora pergunte F primeiro, mesmo com a nota 0, e depois L nos dois lados. Spam é F sem L ou L sem F, então as oito saem certas. N nunca é perguntada.

```python
import itertools, math
rows = ["1011", "1011", "0111", "0101",
        "0010", "0000", "1100", "1100"]
S = [(tuple(map(int, r[:3])), int(r[3])) for r in rows]

def H(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

def side(T, i, v):
    return [z for z in T if z[0][i] == v]

def gain(T, i):
    P = lambda U: sum(y for _, y in U) / len(U)
    parts = [side(T, i, v) for v in (0, 1)]
    after = sum(len(U) / len(T) * H(P(U)) for U in parts if U)
    return H(P(T)) - after

def wrong(T):
    ones = sum(y for _, y in T)
    return min(ones, len(T) - ones)

def best(first):
    return sum(min(sum(wrong(side(side(S, first, v), i, w))
                       for w in (0, 1)) for i in range(3))
               for v in (0, 1))

print([round(gain(S, i), 3) for i in range(3)])
print([best(i) for i in range(3)])
```

Ele imprime `[0.0, 0.0, 0.189]` e depois `[0, 0, 2]`: os ganhos de F, L, N e o menor número de erros de uma árvore de duas perguntas que começa com cada uma.
::::
:::

### Mão na massa

::: fold O caminho inteiro, do zero, com floresta e tudo
O código inicial traz o e-mail do laboratório (29 features, a árvore da auditora nas features 0, 1, 2 como verdade, cada rótulo trocado com probabilidade 0,1), o mundo das 16 mensagens e as oito horas. Substitua cada `...`.

```python
import itertools
import math
import random

d = 29

def f(x):
    return int(x[2] == 1 and (x[0] == 1 or x[1] == 1))

def draw(m, rng, eta=0.1):
    S = []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(d))
        y = f(x) if rng.random() >= eta else 1 - f(x)
        S.append((x, y))
    return S

tiny = [(x, int(x[2] and (x[0] or x[1])))
        for x in itertools.product([0, 1], repeat=4)]
hours = [23.5, 2.0, 14.25, 9.0, 2.0, 19.75, 9.0, 3.5]
fresh = [x for x, _ in draw(4000, random.Random(1))]

def gain(S, i, C): ...
def id3(S, A, C): ...
def nodes(T): ...
def predict(T, x): ...
def encode(T, d): ...
def tree_bound(T, S, d, delta): ...
def prune(T, S, d, delta): ...
def thresholds(values): ...
def forest(S, d, C, trees, k, rng): ...
def vote(F, x): ...

def disagreement(h):
    return sum(h(x) != f(x) for x in fresh) / len(fresh)

if __name__ == "__main__":
    T = id3(tiny, list(range(4)), "info")
    assert nodes(T) == 7 and len(encode(T, 4)) == 24
    S = draw(300, random.Random(0))
    T = id3(S, list(range(d)), "info")
    assert nodes(T) == 107
    P = prune(T, S, d, 0.05)
    assert nodes(P) == 7
    assert round(tree_bound(P, S, d, 0.05), 2) == 0.37
    assert len(thresholds(hours)) == 7
    S = draw(500, random.Random(0))
    T = id3(S, list(range(d)), "info")
    F = forest(S, d, "info", 25, 10, random.Random(0))
    assert disagreement(lambda x: vote(F, x)) < 0.05
    assert disagreement(lambda x: predict(T, x)) > 0.1
```

1. Escreva `gain` para as medidas de nome `"err"`, `"info"` e `"gini"`, e `id3` como no pseudocódigo, com os empates do argmax indo para o menor índice e os empates de maioria para 1. Represente a árvore do jeito que quiser.
2. Escreva `encode` com o código de blocos desta lição (a feature \(i\) como o número \(i\), folha 1 como \(d\), folha 0 como \(d+1\), fim como \(d+2\), pré-ordem, “sim” primeiro), `tree_bound` e `prune`, com a cota no papel de \(f\) e a árvore sem mudança preferida nos empates.
3. Escreva `thresholds`: um abaixo de todos os valores, um por brecha entre valores distintos em ordem, um acima.
4. Escreva `forest` e `vote`. Uma floresta de referência discorda da verdade em cerca de 0,01 das mensagens novas, e a árvore única sem poda, em cerca de 0,15.

::: pencil
Mais duas, sem asserts. Calcule exatamente o risco verdadeiro de uma árvore, usando \(L_{\mathcal D}(h) = 0.1 + 0.8\, \mathbb P[h(x) \ne f(x)]\) (por que isso vale?) e o fato de que uma folha na profundidade \(t\) apanha uma fração \(2^{-t}\) das mensagens. Depois rode de novo com o erro de treino como ganho: qual é o tamanho da árvore, e o que a poda devolve?

:::: answer Confira
A fórmula: numa mensagem em que \(h\) concorda com \(f\), ele erra quando o rótulo veio trocado, chance 0,1; numa em que discorda, erra quando o rótulo não veio trocado, chance 0,9. Daí \(0.1 + 0.8\) vezes a chance de discordar. Os riscos verdadeiros: cerca de 0,22 sem poda e exatamente 0,1 com poda. Com o erro de treino, a árvore de 300 rótulos tem 173 nós, e a poda continua devolvendo 7.
::::
:::
:::
