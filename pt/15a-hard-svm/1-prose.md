# Hard-SVM e a margem

## Dê um espaço para o almoço

A reclamação da sua colega, no fim da lição 14b, vem com um exemplo. Numa semana tranquila, dava para separar perfeitamente as mensagens rotuladas com uma reta, só que a reta passava tão perto de algumas mensagens que uma palavra a mais trocava o lado delas. É este aqui.

Segunda: “free lunch at the meeting, meeting room 4” (almoço grátis na reunião, sala de reunião 4). Ela cai na caixa de entrada de todo mundo, como deve. Terça: alguém manda de novo como “free lunch and free parking at the meeting, meeting room 4” (agora com estacionamento grátis também), e o filtro joga no spam. Um “free” a mais. O pessoal de *facilities* escreve para você, dessa vez nem irritado, só sem entender.

Então você abre as mensagens de treino. Para ficar pequeno o bastante para desenhar, o filtro conta só duas palavras, como na lição 9a: \(x_1\) é quantas vezes aparece “free”, e \(x_2\), quantas vezes aparece “meeting”. Spam é \(+1\), ok é \(-1\).

| | \(x_1\) | \(x_2\) | rótulo | do que trata |
|---|---|---|---|---|
| A | 5 | 2 | spam | FREE ×5, reuniões |
| B | 3 | 0 | spam | brinde FREE, entrega |
| C | 4 | 1 | spam | celular e capinha de graça |
| D | 4 | 0 | spam | prêmio grátis, cruzeiro |
| E | 0 | 0 | ok | até amanhã |
| F | 0 | 1 | ok | reunião remarcada |
| G | 1 | 2 | ok | o convite do almoço |
| H | 1 | 3 | ok | pizza depois da reunião |

Numa semana dessas, o job que treina o filtro de novo pega o atalho da lição 9a: ele roda o **Perceptron**, que para na primeira reta que não erra nada no treino. O pessoal de operações adora o Perceptron por causa da cota de erros: quando existe uma reta que separa, dá para saber quanto tempo o job pode levar no máximo. Nessas oito mensagens, ele para na reta \(4x_1 - x_2 - 3 = 0\), e toda mensagem fica do lado certo.

::: fold De onde veio essa reta: a execução do Perceptron
Como na lição 9a, cole um 1 em cada mensagem, para os pesos ficarem \((b, w_1, w_2)\), com o termo de viés \(b\) primeiro. Comece com zeros. Pegue a primeira mensagem errada na ordem da tabela (um score de exatamente 0 conta como erro), some \(y_i \mathbf x_i\) e repita. No código, os números decimais usam ponto no lugar da vírgula.

```python
S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
score = lambda w, x: w[0] + w[1] * x[0] + w[2] * x[1]
w, updates = [0, 0, 0], ""
while True:
    bad = [i for i, (x, y) in enumerate(S)
           if y * score(w, x) <= 0]
    if not bad:
        break
    x, y = S[bad[0]]
    w = [w[0] + y, w[1] + y * x[0], w[2] + y * x[1]]
    updates += "ABCDEFGH"[bad[0]]
print(w, updates)
```

Ele imprime `[-3, 4, -1] AEEFG`: cinco atualizações, em A, duas vezes em E, em F e em G.
:::

[[diagram:graze]]

Olha o almoço ali, o G, com a reta passando a um triz. E ele não é o único. Ponha um “free” a mais em E (“até amanhã, estou free para um café?”) ou em H (“pizza free e bebida free depois da reunião”), e eles também vão para o spam.

::: talk
**Acurácia:** Oito de oito. Qual é exatamente a reclamação?

**Margem:** O almoço. Ele passou por um triz.

**Acurácia:** Passou. Não existe meio ponto.

**Margem:** O almoço de amanhã vem com mais um “free”. Isso é um passo inteiro, e você deixou para ele mais ou menos um quarto de passo.

**Acurácia:** Mensagem que eu nunca vi não é do meu departamento.

**Margem:** Pois é o único departamento que interessa aos usuários.
:::

O aprendiz (o programa que aprende com os exemplos) fez o que a gente pediu: achou um semiespaço consistente. O problema é que existem infinitos desses, uns com espaço de sobra e outros passando raspando, e o Perceptron devolve aquele em que as atualizações dele calharem de parar. **Então qual deles um aprendiz *deveria* devolver?**

## Asfalte a rua mais larga

Esqueça as fórmulas por um minuto e use as mãos. Imagine uma rua entre os dois tipos de mensagem. O meio dela é a reta do filtro, e ela se abre a mesma distância para cada lado, até encostar na primeira mensagem. O spam mora numa calçada, o ok mora na outra, e ninguém mora no asfalto.

Arraste as duas alças redondas e faça a rua mais larga que você conseguir.

[[lab]]

O que você estava alargando tem nome. A **margem** de uma reta que separa as mensagens é a distância da reta até a mensagem de treino mais próxima. A rua tem duas margens de largura. Com uma margem larga, toda mensagem tem espaço para mudar um pouco sem atravessar para o outro lado.

## Por que nenhuma rua pode ser mais larga

Repare em quem encosta no meio-fio da rua mais larga: B na calçada do spam, E e G na calçada ok. Esses três resolvem a questão para todas as retas de uma vez, inclusive as que você nem tentou. Avance a figura passo a passo enquanto lê.

[[diagram:margin-band]]

**O barbante.** Estique um barbante reto de E, em \((0, 0)\), até G, em \((1, 2)\). Agora pegue qualquer rua que separe as mensagens. O meio-fio é reto, então, se as duas pontas de um barbante estão na calçada ok, o barbante inteiro está.

**A régua.** B, em \((3, 0)\), está na calçada do spam. Para ir de B até qualquer ponto desse barbante, você tem que atravessar a rua inteira. Então nenhuma rua é mais larga que o caminho mais curto de B até o barbante.

**Onde ela bate.** Um caminho de B que chega no barbante em ângulo reto é o mais curto que existe, porque qualquer caminho inclinado é o lado comprido de um triângulo retângulo. Aqui existe um, a três quintos do caminho de E para G, no ponto \((0.6, 1.2)\). De lá até B, você anda 2,4 para o lado e 1,2 para baixo, e o barbante anda 1 para o lado e 2 para cima, e \(2.4 \cdot 1 + (-1.2) \cdot 2 = 0\): é um ângulo reto. Pitágoras dá o comprimento da régua, \(\sqrt{2.4^2 + 1.2^2} = \sqrt{7.2} \approx 2.683\).

**O veredito.** Nenhuma rua que separa essas mensagens é mais larga que 2,683, então nenhuma reta tem margem maior que a metade disso, **1,342**. E tem uma reta que chega lá: \(2x_1 - x_2 - 3 = 0\), com B, E e G no meio-fio dela.

Então o argumento tem duas metades: uma rua de uma certa largura e uma prova de que nenhuma é mais larga. As duas dependem das mensagens que estão na beirada. Guarde esses três, porque mais para a frente eles ganham um nome.

E o Perceptron? Vai ver ele só deu azar com a ordem da tabela.

::: guess
O Perceptron pode percorrer oito mensagens em 40.320 ordens diferentes, e cada ordem pode acabar numa reta diferente. Entre todas elas, qual é a maior margem que ele consegue deixar?

- Cerca de 0,2, como a nossa: A nossa é uma das que passam raspando, mas algumas ordens se saem melhor.
+ Cerca de 0,8: Isso. A melhor ordem deixa 0,832.
- Tão larga quanto a rua mais larga que existe: Nenhuma ordem chega lá. Depois que todas as mensagens estão certas, nada no Perceptron faz ele continuar empurrando.

---

A maior que ele deixa é 0,832, a menor é 0,200, a média é 0,377, e cerca de 79% das ordens deixam menos de 0,5. Embaralhar de novo não leva você até lá. Você precisa de um aprendiz que *peça* espaço.
:::

::: fold Confira você as 40.320 ordens
```python
import itertools
import math

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]

def perceptron(seq):
    w = [0, 0, 0]
    while True:
        for (a, b), y in seq:
            if y * (w[0] + w[1] * a + w[2] * b) <= 0:
                w = [w[0] + y, w[1] + y * a, w[2] + y * b]
                break
        else:
            return tuple(w)

def margin(w):
    low = min(y * (w[0] + w[1] * a + w[2] * b)
              for (a, b), y in S)
    return low / math.hypot(w[1], w[2])

m = [margin(perceptron(order))
     for order in itertools.permutations(S)]
print(len(m), round(min(m), 3), round(max(m), 3))
print(round(sum(m) / len(m), 3),
      round(sum(v < 0.5 for v in m) / len(m), 2))
```

Ele imprime `40320 0.2 0.832` e depois `0.377 0.79`.
:::

## A que distância uma mensagem está de uma reta?

Os seus olhos acharam a mensagem mais próxima. Uma máquina só tem números, então vamos fazer a conta de uma mensagem na mão: G, o almoço, com a reta do Perceptron, \(4x_1 - x_2 - 3 = 0\).

Substitua G, \((1, 2)\), no lado esquerdo da equação da reta: \(4 \cdot 1 - 1 \cdot 2 - 3 = -1\). Esse é o **score** da lição 9a. Ele é negativo, então o filtro diz ok.

Um score ainda não é uma distância. A **distância** de uma mensagem até uma reta é o comprimento do caminho mais curto até lá, e o caminho mais curto vai direto na reta, em ângulo reto. Essa direção é \((4, -1)\), os próprios dois pesos. Cada unidade de comprimento que você anda nessa direção muda o score o tanto que mede \((4, -1)\), que é \(\sqrt{4^2 + 1^2} = \sqrt{17} \approx 4.123\). Então, para compensar um score de 1, você anda \(1/4.123 \approx 0.243\). Olha o triz aí.

[[diagram:distance]]

Agora os nomes, todos de coisas que você acabou de usar. Os dois pesos formam o **vetor de pesos** \(\mathbf w = (4, -1)\), e \(b = -3\) é o **termo de viés** (não é o viés indutivo). Um **semiespaço** é um par desses, \((\mathbf w, b)\): ele calcula o score \(\langle \mathbf w, \mathbf x \rangle + b\) (os sinais de ângulo querem dizer multiplique as entradas correspondentes e some) e responde com o sinal dele. \(\|\mathbf w\|\) é o comprimento de \(\mathbf w\). As mensagens com score exatamente 0 formam a fronteira, um **hiperplano**: uma reta com duas palavras, um plano com três.

**Afirmação (distância até um hiperplano).** Para todo \(\mathbf w \neq \mathbf 0\), a distância entre \(\mathbf x\) e o hiperplano de \((\mathbf w, b)\) é o score sem o sinal, dividido pelo comprimento de \(\mathbf w\):

::: formula
\[ \part{dist}{\operatorname{dist}(\mathbf x, (\mathbf w, b))} = \frac{ \part{abs}{|\part{score}{\langle \mathbf w, \mathbf x \rangle + b}|} }{ \part{norm}{\|\mathbf w\|} }. \]

```python
import math

w, b, x = (4, -1), -3, (1, 2)
<<score|score = w[0] * x[0] + w[1] * x[1] + b>>
<<norm|norm = math.sqrt(w[0] ** 2 + w[1] ** 2)>>
<<dist|dist>> = <<abs|abs(score)>> / norm
print(score, round(norm, 3), round(dist, 4))
```

```text
-1 4.123 0.2425
```

- score: O número que o filtro já calcula.
  Here: \(-1\) para G.
- abs: As barras jogam o sinal fora. Para a distância, tanto faz em que calçada você está.
  Here: 1.
- norm: O comprimento do vetor de pesos.
  Here: \(\sqrt{16 + 1} = \sqrt{17} \approx 4.123\).
- dist: A distância até a reta.
  Here: \(1/4.123 \approx 0.2425\).
- all: Pegue o score, jogue fora o sinal e divida pelo comprimento dos pesos.
  Here: `-1 4.123 0.2425`.
:::

A divisão faz diferença. Números dez vezes maiores, \((40, -10)\) e \(-30\), dão a mesma reta com scores dez vezes maiores, e dividir pelo comprimento desfaz isso. A gente pode reescalar à vontade, e a escolha prática é \(\|\mathbf w\| = 1\), um vetor **unitário**: aí a distância é simplesmente \(|\langle \mathbf w, \mathbf x \rangle + b|\).

::: romanesco
Só os pesos das palavras entram nesse comprimento. O \(b\) desliza a reta: ele não gira a reta nem estica a régua. A lição 9a media com o 1 colado, então o \(b\) entrava no comprimento, e ela avisou para não medir o desenho com régua. Hoje a gente quer justamente a régua.
:::

::: fold A distância como um menor comprimento, e por que a afirmação é verdadeira
Escrita inteira, a distância é o menor dos comprimentos até todos os pontos do hiperplano.

::: formula
\[ \part{dist}{\operatorname{dist}(\mathbf x, (\mathbf w, b))} = \part{min}{\min} \{ \part{length}{\|\mathbf x - \mathbf v\|} \; : \; \part{online}{\langle \mathbf w, \mathbf v \rangle + b = 0} \}. \]

```python
import math

w, b, x = (4, -1), -3, (1, 2)
<<online|line = [(t / 1000, 4 * t / 1000 - 3)>>
        <<online|for t in range(-5000, 5001)]>>
<<length|lengths = [math.dist(x, v) for v in line]>>
<<dist|dist>> = <<min|min(lengths)>>
print(round(dist, 4))
```

```text
0.2425
```

- online: Os \(\mathbf v\) são os pontos da fronteira: score exatamente 0. Leia os dois-pontos como “tal que”.
  Here: os pontos \((v_1, 4v_1 - 3)\). O programa pega 10.001 deles numa grade fina. A matemática pega todos.
- length: \(\mathbf x - \mathbf v\) é a seta de um ponto desses até a mensagem, e as barras duplas dão o comprimento dela.
  Here: a partir de \((1, 1)\), por exemplo, G está a 1 de distância.
- min: Fique com o menor de todos esses comprimentos.
  Here: um ponto da reta está mais perto que todos os outros.
- dist: Esse menor comprimento é a distância.
  Here: 0,2425, como a afirmação dizia.
- all: O quanto a mensagem está longe do ponto mais próximo da reta.
  Here: `0.2425`.
:::

*Prova.* Pegue \(\|\mathbf w\| = 1\) e seja \(s = \langle \mathbf w, \mathbf x \rangle + b\).

::: steps
**Um ponto do hiperplano a uma distância \(|s|\).** Seja \(\mathbf v = \mathbf x - s \mathbf w\). O score dele é \(\langle \mathbf w, \mathbf x \rangle - s \|\mathbf w\|^2 + b = s - s = 0\). E \(\|\mathbf x - \mathbf v\| = \|s \mathbf w\| = |s|\).
Why: o produto interno é linear e \(\langle \mathbf w, \mathbf w \rangle = \|\mathbf w\|^2 = 1\), então voltar ao longo de \(\mathbf w\) na medida do seu score baixa o score exatamente nisso.

**Nenhum ponto do hiperplano está mais perto.** Pegue qualquer \(\mathbf u\) com score 0. Então \(\|\mathbf x - \mathbf u\|^2 = \|\mathbf x - \mathbf v\|^2 + \|\mathbf v - \mathbf u\|^2 + 2 \langle \mathbf x - \mathbf v, \mathbf v - \mathbf u \rangle\). O último termo é \(2s (\langle \mathbf w, \mathbf v \rangle - \langle \mathbf w, \mathbf u \rangle) = 2s(-b - (-b)) = 0\). Então \(\|\mathbf x - \mathbf u\|^2 \ge \|\mathbf x - \mathbf v\|^2 = s^2\). \(\blacksquare\)
Why: a primeira linha é a versão vetorial de \((a + c)^2\), a seta \(\mathbf x - \mathbf v\) é \(s\mathbf w\), e tanto \(\mathbf v\) quanto \(\mathbf u\) têm score 0. O que a gente joga fora, \(\|\mathbf v - \mathbf u\|^2\), nunca é negativo.
:::

Para um \(\mathbf w\) com qualquer outro comprimento diferente de zero, divida \(\mathbf w\) e \(b\) por \(\|\mathbf w\|\). O hiperplano não sai do lugar, e vale o caso unitário.
:::

::: pencil
A que distância H, a mensagem da pizza, \((1, 3)\), está da reta mais larga, \(2x_1 - x_2 - 3 = 0\)?

:::: answer Confira a sua resposta
O score é \(2 - 3 - 3 = -4\), e \(\|\mathbf w\| = \sqrt{4 + 1} = \sqrt 5\). Então a distância é \(4/\sqrt5 \approx 1.789\). É mais que a margem de 1,342, como tinha que ser: H não encosta no meio-fio.
::::
:::

## Uma margem é uma distância de segurança

De volta à terça-feira. Uma **edição** é uma seta \(\mathbf e\) somada a uma mensagem. Um “free” a mais é a seta \((1, 0)\): ela leva G de \((1, 2)\) para \((2, 2)\). O comprimento dela, \(\|\mathbf e\|\), diz o tamanho da edição, e pôr ou tirar uma palavra tem comprimento exatamente 1.

Mais um pouco de notação. Multiplique o score pelo rótulo, \(y (\langle \mathbf w, \mathbf x \rangle + b)\), e sai o **score com sinal** da lição 9a: ele é positivo exatamente quando a mensagem está do lado certo. Com um \(\mathbf w\) unitário, ele é a distância até a reta, com um sinal de menos se você está do lado errado.

**Afirmação (uma margem é uma distância de segurança).** Suponha que \((\mathbf w, b)\), com \(\|\mathbf w\| = 1\), separe as mensagens de treino com margem \(\gamma > 0\). Então, para toda mensagem de treino \((\mathbf x_i, y_i)\) e toda edição \(\mathbf e\),

::: formula
\[ \part{after}{y_i (\langle \mathbf w, \part{edited}{\mathbf x_i + \mathbf e} \rangle + b)} \ge \part{floor}{\part{gamma}{\gamma} - \part{length}{\|\mathbf e\|}}. \]

```python
import math

w = (2 / math.sqrt(5), -1 / math.sqrt(5))
b = -3 / math.sqrt(5)
x, y, e = (1, 2), -1, (1, 0)
<<gamma|gamma = 3 / math.sqrt(5)>>
<<edited|edited = (x[0] + e[0], x[1] + e[1])>>
<<after|after = y * (w[0] * edited[0] + w[1] * edited[1] + b)>>
<<length|length = math.hypot(*e)>>
<<floor|floor = gamma - length>>
print(edited, round(after, 3), round(floor, 3), after >= floor)
```

```text
(2, 2) 0.447 0.342 True
```

- edited: A mensagem depois que alguém mexeu nela.
  Here: o almoço com um “free” a mais, \((2, 2)\).
- after: O score com sinal dela na mesma reta unitária. Positivo quer dizer que ela continua classificada certo.
  Here: \(0.447\) na reta mais larga. Continua ok.
- gamma: \(\gamma\) (gama) é a margem: o menor score com sinal antes de qualquer edição.
  Here: \(3/\sqrt5 \approx 1.342\).
- length: O tamanho da edição.
  Here: 1, uma palavra.
- floor: Até onde o score da mensagem editada pode cair, no pior caso.
  Here: \(1.342 - 1 = 0.342\). O score de verdade, 0,447, fica acima disso, porque essa seta não aponta direto para a reta.
- all: Uma edição pode baixar um score com sinal no máximo o tanto do comprimento dela.
  Here: `(2, 2) 0.447 0.342 True`.
:::

**Então toda edição mais curta que a margem deixa toda mensagem de treino do lado dela.** O motivo é curto: com um \(\mathbf w\) unitário, mover uma mensagem uma unidade de distância muda o score dela no máximo 1. E nenhuma promessa sobre todas as edições pode ir mais longe, porque uma seta de comprimento \(\gamma\), apontada direto para a reta a partir da mensagem mais próxima, cai exatamente em cima da reta.

[[diagram:safety]]

::: fold A prova, e as oito mensagens com todas as edições de uma palavra
*Prova.* O produto interno é linear, então o score com sinal editado se divide em dois:

\[ y_i (\langle \mathbf w, \mathbf x_i + \mathbf e \rangle + b) = y_i (\langle \mathbf w, \mathbf x_i \rangle + b) + y_i \langle \mathbf w, \mathbf e \rangle. \]
Tip: O score depois da edição é o score de antes mais o que a edição acrescenta por conta própria.
Formal: O produto interno é linear.

O primeiro termo é pelo menos \(\gamma\), o menor score com sinal nas mensagens de treino. No segundo, \(|y_i| = 1\), e a desigualdade de Cauchy–Schwarz da lição 9a dá \(|\langle \mathbf w, \mathbf e \rangle| \le \|\mathbf w\| \, \|\mathbf e\| = \|\mathbf e\|\). Então o segundo termo é pelo menos \(-\|\mathbf e\|\), e a soma é pelo menos \(\gamma - \|\mathbf e\|\). Quando \(\|\mathbf e\| < \gamma\), isso é positivo. \(\blacksquare\)

Agora experimente as quatro edições de uma palavra (uma a mais ou uma a menos de qualquer das duas palavras) nas oito mensagens, com as duas retas.

```python
import math

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
edits = [(1, 0), (-1, 0), (0, 1), (0, -1)]

def worst_after_edit(w, b):
    n = math.hypot(*w)
    s = lambda x: (w[0] * x[0] + w[1] * x[1] + b) / n
    gamma = min(y * s(x) for x, y in S)
    after = min(y * s((x[0] + e[0], x[1] + e[1]))
                for x, y in S for e in edits)
    return round(gamma, 3), round(after, 3)

print(worst_after_edit((2, -1), -3))
print(worst_after_edit((4, -1), -3))
```

Ele imprime `(1.342, 0.447)` e `(0.243, -0.728)`. (Algumas edições tiram uma palavra que a mensagem não tem, como um “meeting” de B. Mesmo assim elas são setas no plano, e a afirmação vale para elas.) Na reta mais larga, nenhuma edição de uma palavra leva mensagem alguma abaixo de 0,447. Na do Perceptron, a afirmação não promete nada para um passo de 1, e dito e feito: uma edição joga uma mensagem para o lado errado.
:::

## Deixe uma máquina asfaltar: hard-SVM

As suas mãos deram conta de oito mensagens. Um filtro com cinquenta mil palavras precisa de uma regra.

Uma sequência de treino \(S = ((\mathbf x_1, y_1), \dots, (\mathbf x_m, y_m))\), com \(\mathbf x_i \in \mathbb R^d\) e \(y_i \in \{\pm 1\}\), é **separável** quando algum semiespaço acerta todas as mensagens: algum \((\mathbf w, b)\) tem \(y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0\) para todo \(i \in [m]\), a abreviação da lição 1 para \(i = 1, \dots, m\). Todo semiespaço que faz isso tem risco empírico 0, então para a **ERM** tanto faz qual deles.

Então peça mais. Quão perto de um hiperplano chega a mensagem de treino mais próxima? Essa distância é a **margem** do hiperplano em \(S\). Num hiperplano que separa, com \(\|\mathbf w\| = 1\), ela é \(\min_i y_i (\langle \mathbf w, \mathbf x_i \rangle + b)\), o score com sinal da mensagem em pior posição.

**Definição (hard-SVM).** O **hard-SVM** só olha os semiespaços que acertam \(S\) inteiro e escolhe um com a maior margem.

::: fold A mesma regra como fórmula, em duas versões
Escrita inteira, entre os semiespaços unitários:

\[ \begin{gathered} \operatorname*{argmax}_{(\mathbf w, b) : \|\mathbf w\| = 1} \; \min_{i \in [m]} |\langle \mathbf w, \mathbf x_i \rangle + b| \\ \text{sujeito a } y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0 \text{ para todo } i \end{gathered} \]
Tip: De todas as retas unitárias que acertam todas as mensagens, pegue aquela cuja mensagem mais próxima está mais longe.
Formal: Com \(\|\mathbf w\| = 1\), \(|\langle \mathbf w, \mathbf x_i \rangle + b|\) é a distância de \(\mathbf x_i\) até a reta.

Num \(S\) separável, dá no mesmo tirar a condição e maximizar o menor score *com sinal*:

::: formula
\[ \part{best}{\operatorname*{argmax}_{\part{unit}{(\mathbf w, b) : \|\mathbf w\| = 1}}} \; \part{worst}{\min_{i \in [m]}} \; \part{signed}{y_i (\langle \mathbf w, \mathbf x_i \rangle + b)}. \]

```python
import math

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]

def pair(k):
    t = 2 * math.pi * k / 36_000
    w = (math.cos(t), math.sin(t))
    p = [y * (w[0] * x[0] + w[1] * x[1]) for x, y in S]
    return w, (min(p[4:]) - min(p[:4])) / 2

<<unit|candidates = [pair(k) for k in range(36_000)]>>

def margin(c):
    w, b = c
    return <<worst|min(<<signed|y * (w[0] * x[0] + w[1] * x[1] + b)>>
               for x, y in S)>>

w, b = <<best|max(candidates, key=margin)>>
print([round(v, 2) for v in (*w, b)], round(margin((w, b)), 3))
```

```text
[0.89, -0.45, -1.34] 1.342
```

- signed: O score com sinal de uma mensagem para um candidato.
  Here: para G, no par unitário mais largo, \(+1.342\).
- worst: O menor entre todas as mensagens: a margem daquele candidato.
  Here: o par unitário do Perceptron tira 0,243 nesse concurso.
- unit: Quem concorre: todo \(\mathbf w\) de comprimento 1, com qualquer \(b\).
  Here: 36.000 direções. Para cada uma, o programa pega o \(b\) no meio do caminho entre as duas calçadas, que é o melhor.
- best: \(\operatorname{argmax}\) devolve o candidato vencedor, e não o número vencedor.
  Here: \(\mathbf w \approx (0.89, -0.45)\), \(b \approx -1.34\).
- all: Entre todos os semiespaços unitários, devolva aquele cuja mensagem em pior posição está mais longe da reta.
  Here: margem `1.342`, o que o barbante já tinha dito.
:::

No exercício do final você mostra que as duas versões dizem a mesma coisa.
:::

“Faça a menor coisa ser a maior possível” é um pedido chato de passar para um computador. Então a gente troca qual número fica preso. Em vez de fixar \(\|\mathbf w\| = 1\) e empurrar a margem para cima, **fixe o menor score com sinal em 1 e empurre \(\|\mathbf w\|\) para baixo.**

::: formula
\[ \begin{gathered} (\mathbf w_0, b_0) = \part{best}{\operatorname*{argmin}_{(\mathbf w, b)}} \; \part{short}{\|\mathbf w\|^2} \\ \text{sujeito a } \part{rules}{\part{signed}{y_i (\langle \mathbf w, \mathbf x_i \rangle + b)} \ge 1 \text{ para todo } i} \end{gathered} \]

- signed: O mesmo score com sinal de antes, só que agora \(\mathbf w\) pode ter qualquer comprimento.
  Here: com \(\mathbf w = (4, -1)\), \(b = -3\), G tira exatamente 1.
- rules: Só podem concorrer os \((\mathbf w, b)\) em que toda mensagem tira pelo menos 1.
  Here: o \((4, -1)\), \(-3\) do Perceptron passa, e o \((2, -1)\), \(-3\), a sua rua mais larga, também.
- short: O comprimento dos pesos ao quadrado. Elevar ao quadrado só evita uma raiz quadrada.
  Here: 17 para o primeiro, 5 para o segundo.
- best: O mais curto de tudo o que passa, com qualquer comprimento e direção.
  Here: a rua de \((2, -1)\) pode ser escrita ainda mais curta, \(\mathbf w_0 = (\tfrac23, -\tfrac13)\), \(b_0 = -1\), com menor score exatamente 1 e \(\|\mathbf w_0\|^2 = \tfrac59\).
- all: De todos os pesos que dão a toda mensagem pelo menos 1, pegue o mais curto.
  Here: \(\mathbf w_0 = (\tfrac23, -\tfrac13)\), \(b_0 = -1\).
:::

Isso é um **programa quadrático**: minimizar uma função quadrática convexa sujeita a desigualdades lineares. Uma máquina resolve com um solver comum, em tempo polinomial, e só precisa de mensagens separáveis, com os dois rótulos presentes. (É uma tigela sobre um conjunto convexo, então vale o que a lição 12a provou: não tem fundo falso onde ficar preso.) Depois encolha a resposta de volta para comprimento 1, \(\hat{\mathbf w} = \mathbf w_0 / \|\mathbf w_0\|\) e \(\hat b = b_0 / \|\mathbf w_0\|\). Os chapéus marcam o que o aprendiz devolve.

Por que o \(\mathbf w\) *mais curto* daria a rua *mais larga*? Um score é a distância vezes \(\|\mathbf w\|\). Um \(\mathbf w\) curto só consegue dar score 1 a uma mensagem se ela estiver longe.

**Lema (o hard-SVM acha o separador mais largo).** Suponha que \(S\) seja separável e tenha os dois rótulos, e que \((\mathbf w_0, b_0)\) resolva o programa quadrático. Então, para todo \((\mathbf w, b)\) com \(\|\mathbf w\| = 1\) e \(\gamma = \min_i y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0\),

\[ \min_i \, y_i (\langle \hat{\mathbf w}, \mathbf x_i \rangle + \hat b) \ge \gamma. \]
Tip: Nenhuma reta que separa deixa as mensagens mais longe do que a reta do hard-SVM: a mensagem mais próxima da reta do hard-SVM está pelo menos tão longe dela quanto a mensagem mais próxima está de qualquer outra reta.
Formal: \(\gamma\) é a margem de um semiespaço unitário qualquer que separa \(S\), e \(\|\hat{\mathbf w}\| = 1\).

Em palavras: **nenhuma reta que separa tem margem maior que a que o hard-SVM devolve.** A prova inteira é mudar a escala. Pegue a reta unitária de qualquer pessoa, com margem \(\gamma\), e divida por \(\gamma\). Agora toda mensagem tira pelo menos 1, então ela pode concorrer no programa, com comprimento \(1/\gamma\). O vencedor do programa é o concorrente mais curto, então o comprimento dele é no máximo \(1/\gamma\). Encolha o vencedor de volta para comprimento 1, e os scores dele, que eram pelo menos 1, viram pelo menos \(\gamma\).

Você já viu esse truque: a lição 9a provou que a maior margem é \(1/B\), em que \(B\) é o comprimento dos pesos mais curtos com todos os scores com sinal pelo menos 1. Lá o termo de viés entrava no comprimento. Aqui o \(b\) fica de fora, e a maior margem é \(1/\|\mathbf w_0\|\), que nas nossas oito dá \(3/\sqrt5 \approx 1.342\). O barbante e o programa concordam. E o almoço de terça agora tira \((4 - 2)/3 - 1 = -\tfrac13\): ok, e o E e o H editados também, com \(-\tfrac13\) e \(-\tfrac23\).

::: fold A prova completa do lema
*Prova.*

::: steps
**A saída existe.** \(\mathbf w_0 \neq \mathbf 0\). Se ele fosse \(\mathbf 0\), as restrições ficariam \(y_i b_0 \ge 1\), então todo \(y_i\) teria o sinal de \(b_0\).
Why: \(S\) tem os dois rótulos, então isso não pode ser, e a gente pode dividir por \(\|\mathbf w_0\|\).

**Estique o concorrente.** De \(y_i (\langle \mathbf w, \mathbf x_i \rangle + b) \ge \gamma\) sai \(y_i (\langle \mathbf w / \gamma, \mathbf x_i \rangle + b / \gamma) \ge 1\) para todo \(i\).
Why: dividir por um número positivo mantém todas as desigualdades, e \(\gamma > 0\).

**Compare os comprimentos.** \(\|\mathbf w_0\| \le \|\mathbf w / \gamma\| = 1/\gamma\).
Why: \((\mathbf w/\gamma, b/\gamma)\) cumpre as restrições, e \(\mathbf w_0\) é o mais curto que cumpre.

**Encolha o vencedor.** Para todo \(i\), \(y_i (\langle \hat{\mathbf w}, \mathbf x_i \rangle + \hat b) = y_i (\langle \mathbf w_0, \mathbf x_i \rangle + b_0) / \|\mathbf w_0\| \ge 1/\|\mathbf w_0\| \ge \gamma\). \(\blacksquare\)
Why: primeiro a restrição do programa, depois o passo anterior.
:::
:::

::: fold O algoritmo, o custo e as duas condições dele
```
Hard-SVM(S):   # S separável, com os dois rótulos
  resolva o programa quadrático
    (w0, b0) = argmin ||w||^2
               sobre (w, b)
               sujeito a y_i (⟨w, x_i⟩ + b) ≥ 1 para todo i
  return ŵ = w0 / ||w0||,  b̂ = b0 / ||w0||
```

O programa tem \(d + 1\) incógnitas e \(m\) restrições, e um solver geral de programas quadráticos convexos leva tempo polinomial no tamanho do problema. Escrever um feito sob medida para esse serviço fica para a próxima vez. Aqui a gente aceita sem prova que o programa tem solução quando \(S\) é separável. A força bruta sobre as direções, lá de cima, custa \(O(Nm)\) para \(N\) direções e só funciona no plano.

A condição “os dois rótulos” faz diferença. Só com spam, \(\mathbf w = \mathbf 0\) e \(b = 1\) cumprem todas as restrições, nada é mais curto que \(\mathbf 0\), e não há direção para devolver.
:::

Mais um presente, primeiro em palavras simples. Se a fonte das suas mensagens mantém uma rua larga em comparação com o comprimento delas, a quantidade de rótulos que *basta* não depende de quantas palavras você conta. Cinquenta mil ou duas, a conta é a mesma. A versão exata é sobre o hard-SVM com uma reta que passa pela origem, e sobre uma reta ideal desse tipo que mantém toda mensagem que a fonte pode mandar a pelo menos \(\gamma\) dela, do lado certo, sem nenhuma mensagem mais comprida que \(\rho\). Aí a conta cresce com \((\rho/\gamma)^2\): o raio medido em margens, ao quadrado. Sem uma suposição dessas, a dimensão VC \(d\) da lição 9a, que ganha uma unidade a cada palavra, diz que a conta cresce com o vocabulário.

::: fold Por que cinquenta mil palavras não precisam custar mais: a suposição e o teorema
**Primeiro, tire o termo de viés.** Um semiespaço **homogêneo** não tem \(b\): \(\mathbf x \mapsto \operatorname{sign}(\langle \mathbf w, \mathbf x \rangle)\). O hard-SVM dele é o programa que você acabou de ler, sem o \(b\):

\[ \min_{\mathbf w} \|\mathbf w\|^2 \quad \text{sujeito a} \quad y_i \langle \mathbf w, \mathbf x_i \rangle \ge 1 \text{ para todo } i. \]
Tip: De todos os pesos que dão a toda mensagem um score com sinal de pelo menos 1, pegue o mais curto. Sem \(b\), a reta tem que passar pela origem.

Como na lição 9a, colar um 1 em cada mensagem transforma o termo de viés em mais um peso. Mas tem uma diferença. O programa com \(b\) deixa o \(b\) livre. O homogêneo, nas mensagens coladas, minimiza \(b^2 + \|\mathbf w\|^2\): ele **regulariza** o \(b\) também, e prefere que ele seja pequeno. Em geral, os dois podem devolver semiespaços diferentes. Na prática, isso costuma não mudar muito a quantidade de exemplos necessária, e a versão homogênea é bem mais fácil de analisar. Nas nossas oito, eles concordam, \((b, w_1, w_2) = (-1, \tfrac23, -\tfrac13)\) (o solver da próxima lição vai confirmar), mas a régua muda: com o \(b\) no comprimento, a margem é \(3/\sqrt{14} \approx 0.802\).

::: broccoli
Saiu 0,802 onde você esperava 1,342? Veja se o \(b\) entrou no seu comprimento.
:::

**Segundo, meça a margem contra o tamanho das mensagens.** Multiplique toda mensagem (colada) por 10. A mesma reta separa, e toda distância fica dez vezes maior, inclusive a margem. Uma medida de dificuldade que muda com as suas unidades não serve para nada. Então a gente compara a margem com a mensagem mais comprida.

[[diagram:scale]]

Chame de \(\mathcal D\) a fonte das mensagens rotuladas, uma distribuição sobre \(\mathbb R^d \times \{\pm 1\}\). Leia \((\mathbf x, y) \sim \mathcal D\) como “uma mensagem e o rótulo dela, sorteados de \(\mathcal D\)”.

**Definição (separabilidade com margem \((\gamma, \rho)\)).** \(\mathcal D\) é **separável com uma margem \((\gamma, \rho)\)** quando um semiespaço unitário \((\mathbf w^\star, b^\star)\) dá conta de tudo o que \(\mathcal D\) pode mandar: com probabilidade 1 sobre \((\mathbf x, y) \sim \mathcal D\), o score com sinal \(y (\langle \mathbf w^\star, \mathbf x \rangle + b^\star)\) é pelo menos \(\gamma\), e \(\|\mathbf x\| \le \rho\). **Usando um semiespaço homogêneo** quer dizer que \(b^\star = 0\) resolve.

A estrela marca um separador ideal que a gente nunca vê. O **raio** \(\rho\) é o que a lição 9a chamava de \(R\) (não é o \(\rho\) de Lipschitz da lição 12a). Se \(\mathcal D\) sorteia ao acaso uma das nossas oito mensagens coladas, então \(\gamma \approx 0.8018\) e \(\rho = \sqrt{30} \approx 5.4772\), o comprimento do \((1, 5, 2)\) de A.

```python
import math

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
X = [(1,) + x for x, _ in S]
w0 = (-1, 2 / 3, -1 / 3)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
for alpha in (1, 10, 0.1):
    Xa = [[alpha * c for c in x] for x in X]
    gamma = min(y * dot(w0, x) for x, (_, y) in zip(Xa, S))
    gamma /= math.sqrt(dot(w0, w0))
    rho = max(math.sqrt(dot(x, x)) for x in Xa)
    print(alpha, round(gamma, 4), round(rho, 4),
          round((rho / gamma) ** 2, 2))
```

Ele imprime `1 0.8018 5.4772 46.67`, `10 8.0178 54.7723 46.67` e `0.1 0.0802 0.5477 46.67`. Os dois crescem e encolhem juntos, e a razão entre eles não se mexe.

**Teorema (a complexidade amostral do hard-SVM depende da margem, e não da dimensão).** Suponha que \(\mathcal D\) seja separável com uma margem \((\gamma, \rho)\) usando um semiespaço homogêneo, e que você rode o hard-SVM homogêneo em \(S \sim \mathcal D^m\), ou seja, em \(m\) exemplos sorteados de \(\mathcal D\), cada um independente dos outros. Então, a não ser com probabilidade no máximo \(\delta\) nesse sorteio, a chance de a regra devolvida errar o rótulo de uma mensagem nova de \(\mathcal D\) (o **risco verdadeiro 0-1** dela) é no máximo

::: formula
\[ \part{bound}{\part{hard}{\sqrt{\frac{4 \part{ratio}{(\rho / \gamma)^2}}{m}}} + \part{luck}{\sqrt{\frac{2 \log(2/\delta)}{m}}}}. \]

```python
import math

def bound(rg, m, delta):
    hard = <<hard|math.sqrt(4 * <<ratio|rg ** 2>> / m)>>
    luck = <<luck|math.sqrt(2 * math.log(2 / delta) / m)>>
    return <<bound|hard + luck>>

for m in (1_000, 10_000, 100_000):
    print(m, round(bound(10, m, 0.05), 4))
```

```text
1000 0.7183
10000 0.2272
100000 0.0718
```

- ratio: O quanto as mensagens são difíceis: o raio medido em margens, ao quadrado.
  Here: digamos que a margem seja um décimo do raio, então \(10^2 = 100\).
- hard: O termo de dificuldade. Ele encolhe como \(1/\sqrt m\).
  Here: em \(m = 1000\), \(\sqrt{400/1000} \approx 0.632\).
- luck: O preço da confiança. \(\delta\) (delta) é a chance que você aceita de cair uma sequência de treino azarada, e \(\log\) é o logaritmo natural.
  Here: com \(\delta = 0.05\) e \(m = 1000\), \(\sqrt{2 \log 40 / 1000} \approx 0.086\).
- bound: Um teto para o risco verdadeiro, a chance de errar o rótulo de uma mensagem nova.
  Here: \(0.632 + 0.086 \approx 0.718\). Uma promessa frouxa com 1.000 rótulos, e útil com 100.000.
- all: Com alta confiança, o erro em mensagens novas é no máximo um termo de dificuldade mais um termo de sorte.
  Here: 0,7183, 0,2272, 0,0718.
:::

Nenhum \(d\) em lugar nenhum. Um filtro com cinquenta mil palavras ganha o mesmo teto que um com duas, com o mesmo \(\rho/\gamma\). Por essa cota, uma quantidade de rótulos da ordem de \((\rho/\gamma)^2 / \varepsilon^2\) basta para um risco verdadeiro de \(\varepsilon\) (com um \(\delta\) fixo). A prova precisa de uma ferramenta que a gente ainda não construiu, e fica para mais tarde.

**Não tem briga com a lição 6a.** A cota inferior dela diz que, seja qual for o seu aprendiz, existe *alguma* distribuição em que ele precisa de cerca de \(d/\varepsilon\) rótulos. A suposição da margem deixa essas distribuições de fora.

**E a razão é uma velha conhecida.** A cota de erros da lição 9a diz que o Perceptron faz no máximo \((R/\gamma)^2\) atualizações, com a margem de um separador que passa pela origem nas mensagens coladas. É o mesmo \((\rho/\gamma)^2\), 46,67 nas nossas oito (ele gastou 5). Margens largas e em boa escala deixam os semiespaços fáceis, tanto de achar quanto de confiar neles.

::: pencil
Multiplique toda mensagem colada por 10, a constante 1 também. O que acontece com \(\gamma\), com \(\rho\) e com a cota? E por que a definição precisa de \(\rho\), afinal?

:::: answer Confira a sua resposta
\(\gamma\) vai de 0,8018 para 8,018 e \(\rho\) vai de 5,477 para 54,77, então \((\rho/\gamma)^2\) continua 46,67 e a cota não se mexe. Sem o \(\rho\), qualquer dado separável poderia ganhar a margem que você quisesse, só trocando de unidade.
::::
:::
:::

## Ponha no ar

Hora de consertar o bug de vez. O pessoal de *facilities* e o de operações concordam numa promessa por escrito para o filtro que roda toda noite: **toda mensagem rotulada fica a mais de uma palavra da fronteira.** Mais de 1, porque uma edição de uma palavra tem comprimento 1.

É uma promessa sobre as mensagens que você já rotulou. Sobre uma mensagem que ninguém viu ainda, ela não diz nada.

Por que prometer uma distância, em vez de só testar as edições? Um filtro de verdade tem cinquenta mil palavras para pôr ou tirar, o caminho mais curto até a fronteira costuma misturar várias delas, e a reclamação da semana que vem vai ser sobre uma edição que ninguém testou. A margem responde de uma vez por todas as edições dessas mensagens que são mais curtas que ela. E o hard-SVM já pega a reta mais larga de qualquer jeito, então a promessa nunca obriga o filtro a abrir mão de nada.

Três semanas novas de mensagens. Dessa vez, cada mensagem ganha um círculo de raio 1, uma palavra. Arraste a sua reta até ela acertar todas as mensagens e ficar fora de todos os círculos, e aperte o botão de conferir. Você tem três conferências por semana, e três semanas seguidas põem o filtro no ar.

[[lab-act2]]

## O que você ganhou, e a manhã seguinte

Para cumprir a promessa, qualquer reta com espaço suficiente serve. O hard-SVM, quando resolve o programa dele, não se contenta com o suficiente: pelo lema, nenhuma reta tem mais espaço que a dele, então, sempre que *alguma* reta consegue cumprir a promessa, a do hard-SVM consegue.

::: recap
1. A **margem** de um hiperplano que separa é a distância até a mensagem de treino mais próxima. Com um \(\mathbf w\) unitário, uma distância é \(|\langle \mathbf w, \mathbf x \rangle + b|\), e uma edição pode baixar um score com sinal no máximo o tanto do comprimento dela.
2. O **hard-SVM** devolve o semiespaço que separa com a maior margem. Para achar, você pede o \(\mathbf w\) mais curto com todo score com sinal pelo menos 1, e a margem é \(1/\|\mathbf w_0\|\).
3. Julgue uma margem comparando com o raio \(\rho\) das mensagens. Se a fonte das mensagens tem uma margem \(\gamma\) com uma reta que passa pela origem, a quantidade de rótulos que basta para o hard-SVM com reta pela origem cresce com \((\rho/\gamma)^2\), e não com o número de palavras.
:::

O filtro vai para o ar com a promessa dele, e o pessoal de *facilities* recebe os dois convites de almoço. Um mês depois, o job da noite roda o hard-SVM nos rótulos novos, e de manhã não tem filtro novo, só uma linha no log: **no feasible point** (nenhum ponto cumpre as restrições). Entre os rótulos novos tem uma consultoria gratuita com exatamente as mesmas contagens do convite do almoço, que os seus usuários marcaram como spam, e uma festa de despedida cheia de bolo de graça, que eles marcaram como ok. Nenhuma reta separa as mensagens deste mês, então o hard-SVM não tem o que devolver. As pessoas discordam sobre o que é spam, então isso vai acontecer de novo. O que um aprendiz que adora margens largas faz quando as mensagens são só *quase* separáveis, e a garantia dele sobrevive? É o que vem a seguir.

## Ainda com fôlego?

### Três coisas em que o pessoal erra

**“Todo semiespaço consistente é tão bom quanto qualquer outro.”** Todos têm risco empírico 0, mas uma das nossas retas deixava 0,243 de espaço, e outra, 1,342. Eles não aguentam as mesmas edições e não vêm com a mesma garantia.

**“Margem maior é sempre melhor, então reescale os dados.”** Reescalar multiplica a margem e o raio juntos e não muda nada de verdade. O que conta é \(\rho/\gamma\).

**“Se nenhuma das edições que eu testei vira uma mensagem, a reta é segura.”** Nas nossas oito, aponte \(\mathbf w\) 50 graus abaixo do eixo do “free” e centre a reta entre as duas calçadas. Nenhuma edição de uma palavra, em mensagem nenhuma, atravessa essa reta, mas A e E ficam a só 0,841 dela. O caminho direto até uma reta raramente segue uma palavra só. Só a margem cobre as edições em que você não pensou.

### Teste o que ficou

Escreva as suas respostas primeiro, com os motivos, e só depois abra as respostas.

**1.** A sua colega conta cada palavra dez vezes, de modo que toda contagem fica multiplicada por 10, “para a margem ficar maior”. Para o hard-SVM nas nossas oito mensagens, o que acontece com a margem e com os vereditos? O filtro fica mais protegido contra uma palavra a mais?

::: fold Resposta da pergunta 1
A margem vai de 1,342 para 13,42. O programa novo é resolvido por \(\mathbf w_0 / 10\) com o mesmo \(b_0\) (todos os scores saem como antes), então toda mensagem mantém o veredito. Mas agora uma palavra a mais soma 10 numa contagem: é uma seta de comprimento 10. Então a margem continua sendo de \(13.42 / 10 = 1.342\) palavras, e nada ficou mais protegido. Você trocou a régua, e não as mensagens.
:::

**2.** A reta mais larga tem margem 1,342. A afirmação de segurança promete que B, “FREE gift, FREE delivery, FREE”, continua spam se um “FREE” for trocado por um “meeting”?

::: fold Resposta da pergunta 2
Não. Uma troca é a edição \((-1, +1)\), de comprimento \(\sqrt2 \approx 1.414\), maior que 1,342, então a afirmação não diz nada. E olha só: B vira \((2, 1)\), com score \((4 - 1)/3 - 1 = 0\), exatamente em cima da reta, o que conta como erro. Uma margem não promete nada sobre edições mais compridas que ela, e essa edição é só 0,07 mais comprida.
:::

**3.** O lema pede os dois rótulos. Dê uma sequência de treino separável só com spam, diga o que o programa quadrático devolve e por que a saída do hard-SVM fica então sem definição. Em que outro lugar a prova precisa que o \(\gamma\) do concorrente seja positivo?

::: fold Resposta da pergunta 3
Pegue \(S = (((3, 0), +1))\). Então \(\mathbf w = \mathbf 0\), \(b = 1\) dá um score com sinal de 1, com comprimento 0, o mais curto possível. Então \(\mathbf w_0 = \mathbf 0\), e \(\mathbf w_0 / \|\mathbf w_0\|\) divide por zero. (Deslizando o \(b\), a margem de um separador fica tão grande quanto você quiser, então não existe a mais larga.) A prova também precisa de \(\gamma > 0\) para dividir as desigualdades do concorrente por \(\gamma\) sem virar nenhuma. Um concorrente com \(\gamma \le 0\) não separa.
:::

### Problema: duas versões do hard-SVM

Mostre que, numa sequência de treino separável, a regra

\[ \begin{gathered} \operatorname*{argmax}_{(\mathbf w, b) : \|\mathbf w\| = 1} \; \min_{i \in [m]} |\langle \mathbf w, \mathbf x_i \rangle + b| \\ \text{sujeito a } y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0 \text{ para todo } i \end{gathered} \]
Tip: De todas as retas unitárias que acertam todas as mensagens, pegue aquela cuja mensagem mais próxima está mais longe.
Formal: Com \(\|\mathbf w\| = 1\), \(|\langle \mathbf w, \mathbf x_i \rangle + b|\) é a distância de \(\mathbf x_i\) até a reta.

é a mesma que a regra

\[ \operatorname*{argmax}_{(\mathbf w, b) : \|\mathbf w\| = 1} \; \min_{i \in [m]} \, y_i (\langle \mathbf w, \mathbf x_i \rangle + b). \]
Tip: De todas as retas unitárias, pegue aquela cuja mensagem em pior posição está o mais longe possível do lado certo. Uma mensagem do lado errado conta como uma distância negativa.
Formal: A mesma margem máxima, sem uma condição separada de que toda mensagem esteja certa.

Comece pelos semiespaços unitários que separam, e chame esse conjunto de \(G\):

\[ G = \{(\mathbf w, b) : \|\mathbf w\| = 1, \; y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0 \text{, todo } i\}. \]
Tip: Todas as retas, escritas com pesos de comprimento 1, que põem toda mensagem de treino do lado certo.

::: fold Uma dica
Que sinal tem o melhor valor da segunda regra quando \(S\) é separável? Então onde os vencedores dela têm que ficar? E, dentro de \(G\), como \(y_i s\) se compara com \(|s|\), em que \(s\) é o score?
:::

::: fold Uma solução completa
A separabilidade dá algum par em \(G\), cujo menor score com sinal é positivo, então o melhor valor da segunda regra é positivo. Um par unitário fora de \(G\) tem menor score com sinal no máximo 0, então não tem como vencer: todo vencedor da segunda regra está em \(G\). Em \(G\), \(y_i (\langle \mathbf w, \mathbf x_i \rangle + b)\) é positivo e \(y_i = \pm 1\), então ele é igual a \(|\langle \mathbf w, \mathbf x_i \rangle + b|\). Então as duas regras maximizam a mesma função sobre \(G\), a primeira por causa da condição dela e a segunda porque os vencedores já estão lá de qualquer jeito. Os conjuntos de vencedores são iguais.
:::
