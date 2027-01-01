# Regressão linear e logística

## É spam, mas quanto?

O pessoal de facilities voltou a receber os convites. O seu filtro de semiespaço da lição 9a, montado pelo aprendiz (*learner*, o programa que aprende com os exemplos), estava rodando, e aí a gerente de produto apareceu com o desenho novo da caixa de entrada. A gerente não queria só “spam” ou “ok”, queria as mensagens ordenadas pelo quanto são suspeitas, com um número ao lado de cada uma: um **score de spam**, a porcentagem dos destinatários que clicam em “denunciar spam” nessa mensagem.

Tinha data de lançamento, então a sua colega de time entregou um score numa tarde: **20 pontos por “free”** (“grátis”, em inglês).

Na segunda-feira chegaram os prints. Uma mensagem com um “free” apareceu com score de spam 20, mas só 10% dos destinatários denunciaram, e uma com três apareceu com 60, mas denunciaram 70%. Não passou tão longe, mas acertar também não acertou.

A gerente de produto veio com duas perguntas. A primeira era simples: “Existe uma regra melhor que essa?” A segunda chegou antes de você conseguir responder: “E se você me trouxer uma, como é que eu sei que não existe outra melhor ainda?”

A sua colega de time já tinha a defesa pronta. “Testei cem ajustes”, ela disse, “e esse foi o que teve o menor desvio médio.”

Só que são cem ajustes de infinitos possíveis, e isso não diz nada sobre o ajuste número cento e um. Você já deu de cara com esse muro: na lição 9a também não dava para testar todos os conjuntos de pesos, e o que salvou você foi um **certificado**, uma coisa que se confere nas mensagens rotuladas que você já tem. Hoje você vai achar um certificado desses para um score.

::: fold Vetores e pesos da lição 9a enferrujados? Os lembretes
- Uma mensagem pode ser uma lista de contagens de palavras \(\mathbf x\). No vocabulário (“free”, “meeting”, que é “reunião”), “free trial, book a meeting” (“teste grátis, marque uma reunião”) é \((1, 1)\). Com várias mensagens, \(\mathbf x_i\) é a mensagem número \(i\), \(x_{i,j}\) é quantas vezes a palavra \(j\) aparece nela, e \(y_i\) é o rótulo dela.
- O **produto interno** \(\langle \mathbf w, \mathbf x \rangle = \sum_j w_j x_j\) multiplica as entradas que se correspondem e soma tudo. Para \(\mathbf w = (2, -2)\) e \(\mathbf x = (1, 2)\), dá \(2 - 4 = -2\).
- Uma **função afim** é um produto interno mais uma constante \(b\), o **termo de viés** (que não tem nada a ver com o viés indutivo da lição 1). \(L_d\) é o conjunto de todas elas com \(d\) palavras.
- Se você cola um 1 na frente de toda mensagem, o termo de viés vira só mais um peso, e dá para escrever apenas \(\langle \mathbf w, \mathbf x \rangle\). Essa é a forma **homogênea**.
- O **comprimento** de um vetor é \(\|\mathbf x\| = \sqrt{x_1^2 + \dots + x_d^2}\), então \(\|\mathbf x\|^2 = \langle \mathbf x, \mathbf x \rangle\).
- Um semiespaço pega o sinal do score. Com rótulos \(+1\) para spam e \(-1\) para ok, o **score com sinal** \(y \langle \mathbf w, \mathbf x \rangle\) é positivo exatamente quando o semiespaço acerta.
:::

## Três mensagens e uma régua

Encolha a caixa de entrada até dar para fazer tudo à mão. Fique com uma palavra só para contar e três mensagens:

| contagem de “free” \(x\) | 1 | 2 | 3 |
|---|---|---|---|
| score de spam \(y\), % | 10 | 35 | 70 |

A regra da sua colega é uma reta: score \(= 20 \times\) contagem. Qualquer reta pode ser escrita como \(h(x) = w_0 + w_1 x\), em que \(w_0\) é o score com zero “free” (é o termo de viés) e \(w_1\) são os pontos por “free”. Ela escolheu \(w_0 = 0\) e \(w_1 = 20\). A gente vai escrever uma reta como o par \((w_0, w_1)\), então a dela é \((0, 20)\).

Quanto ela erra? Ela diz 20, 40 e 60 onde a verdade é 10, 35 e 70. Os **desvios**, previsão menos verdade, são \(+10\), \(+5\) e \(-10\). Só não vá somando, porque os desvios quase se cancelam, o que é um jeito ótimo de se enganar. Eleve cada um ao quadrado primeiro, e saem 100, 25 e 100. Quadrados nunca se cancelam, e um desvio grande custa muito mais que dois pequenos. A média dos três quadrados é 75.

Essas duas coisas você já conhece pelo nome. O que um desvio custa é a **perda quadrática** da lição 3, \((h(x) - y)^2\). O custo médio nas suas mensagens rotuladas é o **risco empírico** \(L_S(h)\), em que \(S\) é a sequência de treino. A diferença é que aqui o rótulo \(y\) não é mais spam ou ok, é um número, e por isso o risco deixa de ser uma fração de erros:

::: formula
\[ \part{risk}{L_S(h)} = \part{avg}{\frac1m \sum_{i=1}^m} \part{square}{\big( \part{miss}{h(\mathbf x_i) - y_i} \big)^2} \]

```python
xs, ys = [1, 2, 3], [10, 35, 70]
h = lambda x: 20 * x
<<miss|misses = [h(x) - y for x, y in zip(xs, ys)]>>
<<square|squares = [e ** 2 for e in misses]>>
<<risk|L_S>> = <<avg|sum(squares) / len(xs)>>
print(misses, squares, L_S)
```

```text
[10, 5, -10] [100, 25, 100] 75.0
```

- miss: Quanto a previsão para a mensagem \(i\) ficou longe do score real dela, com o sinal. (No Python, os decimais levam ponto no lugar da vírgula.)
  Here: na terceira mensagem, \(60 - 70 = -10\).
- square: Elevar ao quadrado joga o sinal fora e castiga sem dó os desvios grandes.
  Here: 100, 25 e 100.
- avg: Some os quadrados das \(m\) mensagens e divida por \(m\).
  Here: \(225 / 3\).
- risk: O risco empírico de \(h\) em \(S\), muitas vezes chamado de erro quadrático médio.
  Here: 75.
- all: O risco empírico é a média dos desvios ao quadrado nas mensagens rotuladas.
  Here: a reta da sua colega marca 75.
:::

Por que não contar erros, como antes? Digamos que o score de uma mensagem seja 30. Uma regra diz 31, outra diz 90, e quem só conta erros dá de ombros: um erro para cada. (Existem outros preços para um desvio. A **perda absoluta**, o desvio sem o sinal, está no Problema 1, no final.)

Agora melhore o 75. O óbvio é encostar uma régua nos dois pontos das pontas, 10 com um “free” e 70 com três. Essa reta é \(h(x) = -20 + 30x\). Ela é exata nas duas pontas e só erra no meio, prevendo 40 onde a verdade é 35. O risco dela é \(25/3 \approx 8.33\). De 75 para 8 com uma régua!

::: guess
Existe alguma reta com risco menor que 8,33 nessas três mensagens?

- Não, acertar duas em três na mosca é imbatível: Parece mesmo. Só que o preço de um desvio é ao quadrado, então um desvio de 5 custa mais do que você imagina. E se desse para repartir esse desvio?
- Sim, uma reta que passe pelas três: Essa reta não existe. De um “free” para dois o score sobe 25, e de dois para três sobe 35.
+ Sim, a mesma reta um pouco mais para baixo: Aí ela erra as três mensagens, e custa menos.
- Sim, a mesma reta mais inclinada: Mais inclinada, aqui, piora. Tem outro jeito de mexer nela?

---

Desça a reta 1 ponto. Os desvios passam de 0, 5, 0 para \(-1\), 4, \(-1\). Os quadrados passam de 0, 25, 0 para 1, 16, 1, e a média cai de 8,33 para 6. Você pagou 2 pontos em desvios novos e recebeu 9 de volta no grande.

Continue. Descendo 2, o custo é 5,67. Descendo 3, é 7,33: passou do ponto. O fundo fica em exatamente \(5/3\), onde a reta é \(h(x) = -65/3 + 30x\), os desvios são \(-5/3\), \(10/3\), \(-5/3\) e o risco é \(50/9 \approx 5.56\).

**A melhor reta não precisa encostar em mensagem nenhuma.** E repare nesses três desvios: a soma deles é zero. Não é por acaso.
:::

[[diagram:three-points]]

::: /guess

## Dois empurrõezinhos, dois números

Aqui vai um truque que funciona em qualquer reta. Suba a reta um tanto \(t\), e todos os desvios aumentam \(t\). Um desvio \(e\) vira \(e + t\), e o quadrado dele, \((e + t)^2\), é \(e^2 + 2et + t^2\). Tire a média nas mensagens:

**risco novo = risco antigo + 2 × (desvio médio) × \(t\) + \(t^2\).**

Na reta da régua, o risco antigo é 8,33 e o desvio médio é \(5/3\). Com \(t = -1\), dá \(8.33 - 3.33 + 1 = 6\). Se em vez disso você descer \(5/3\), cai em \(h(x) = -65/3 + 30x\), com risco 5,56. Os desvios dessa reta são \(-5/3\), \(10/3\) e \(-5/3\), e somam zero, o que não é sorte.

Com um \(t\) minúsculo, o último pedaço é farelo (\(t = 0.001\) dá \(t^2 = 0.000001\)), então quem manda é o pedaço do meio. Se o desvio médio é positivo, desça, e se é negativo, suba. Só quando o desvio médio é zero é que deslizar a reta inteira para de ajudar.

Mas uma reta tem dois ajustes. Aumente a inclinação em \(s\), e o desvio na mensagem \(i\) cresce \(s x_i\): as mensagens lá da direita se mexem mais, como a ponta de uma gangorra. A mesma álgebra dá

**risco novo = risco antigo + 2 × (média de desvio × contagem) × \(s\) + \(s^2\) × (média de contagem²).**

Então tem um segundo número para vigiar, a média de desvio vezes contagem.

Duas vezes o desvio médio e duas vezes a média de desvio vezes contagem: são esses os dois números que multiplicam os empurrões nas contas de cima, e eles têm nome. A taxa com que o risco muda quando você cutuca um peso e segura os outros parados é uma **derivada parcial**. A lista dessas taxas, uma por peso, é o **gradiente**, que se escreve \(\nabla L_S(\mathbf w)\) (leia “grad”). Se você tinha medo de Cálculo, a matéria, pronto: acabou de fazer todo o Cálculo que vai precisar.

Na reta da régua, os desvios são 0, 5, 0. A média é \(5/3\). Multiplicando pelas contagens, dá 0, 10, 0, com média \(10/3\). Então o gradiente é \((10/3, 20/3)\): os dois números são positivos, então os dois ajustes querem descer. Na reta mais baixa, os desvios \(-5/3\), \(10/3\), \(-5/3\) têm média 0, e vezes as contagens, \(-5/3\), \(20/3\), \(-5\), também têm média 0. **Na melhor reta, os dois números são zero.**

Uma fórmula só calcula os dois de uma vez. Escreva cada mensagem como \(\mathbf x_i = (1, \text{contagem})\), com o 1 constante na frente, para que a previsão da reta seja \(\langle \mathbf w, \mathbf x_i \rangle\) com \(\mathbf w = (w_0, w_1)\):

::: formula
\[ \part{grad}{\nabla L_S(\mathbf w)} = \part{avg}{\frac{2}{m} \sum_{i=1}^m} \part{pull}{\part{miss}{\big( \langle \mathbf w, \mathbf x_i \rangle - y_i \big)} \, \mathbf x_i} \]

```python
X, ys = [(1, 1), (1, 2), (1, 3)], [10, 35, 70]
w = (-20, 30)
<<miss|misses = [w[0] * a + w[1] * b - y for (a, b), y in zip(X, ys)]>>
<<pull|pulls = [(e * a, e * b) for e, (a, b) in zip(misses, X)]>>
<<grad|g>> = <<avg|[2 / len(X) * sum(col) for col in zip(*pulls)]>>
print(misses, pulls, [round(v, 3) for v in g])
```

```text
[0, 5, 0] [(0, 0), (5, 10), (0, 0)] [3.333, 6.667]
```

- miss: Previsão menos verdade, na mensagem \(i\).
  Here: na reta da régua, 0, 5 e 0.
- pull: Multiplique o vetor da mensagem, \((1, x_i)\), pelo desvio dela. É o puxão que ela dá: a primeira entrada é o desvio, a segunda é desvio vezes contagem.
  Here: só a mensagem do meio puxa, com \((5, 10)\).
- avg: Some os puxões entrada por entrada, divida por \(m\) e dobre. O 2 é aquele do \((e + t)^2\).
  Here: \(\tfrac23 (5, 10)\).
- grad: Uma taxa por peso, primeiro a de \(w_0\), depois a de \(w_1\).
  Here: \((3.333, 6.667)\).
- all: O gradiente é o dobro da média dos vetores das mensagens, cada um pesado pelo seu desvio.
  Here: o gradiente manda baixar os dois pesos.
:::

::: fold O mesmo gradiente pela regra da cadeia, com quantas palavras você quiser
::: steps
Um termo do risco é \(u^2\), com \(u = \langle \mathbf w, \mathbf x_i \rangle - y_i\). A taxa de variação dele em \(w_j\) é \(2u\) vezes a taxa de variação de \(u\).
Why: a regra da cadeia, já que a inclinação de \(u^2\) é \(2u\).

Cutucar \(w_j\) muda \(u\) na taxa \(x_{i,j}\), então o termo muda na taxa \(2 (\langle \mathbf w, \mathbf x_i \rangle - y_i) \, x_{i,j}\).
Why: \(w_j\) só entra em \(\langle \mathbf w, \mathbf x_i \rangle\) na forma \(w_j x_{i,j}\).

Junte todos os \(j\) num vetor e tire a média em \(i\): é a fórmula de cima.
Why: o risco é a média dos seus termos, e com as taxas de variação a média se faz do mesmo jeito.
:::

Dá para conferir a fórmula sem cálculo nenhum: cutuque cada peso em um milionésimo e fique de olho no risco.

```python
X, ys = [(1, 1), (1, 2), (1, 3)], [10, 35, 70]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L = lambda w: sum((dot(w, x) - y) ** 2 for x, y in zip(X, ys)) / 3
w, h = (-20, 30), 1e-6
nudged = [(w[0] + h, w[1]), (w[0], w[1] + h)]
print([round((L(n) - L(w)) / h, 3) for n in nudged])
```

Ele imprime `[3.333, 6.667]`, os mesmos dois números.
:::

## Seis mensagens: agora é com você

Agora os dados que vieram junto com os prints:

| contagem de “free” \(x\) | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| score de spam \(y\), % | 2 | 10 | 35 | 70 | 88 | 95 |

Os scores sobem devagar, depois depressa, depois se achatam perto de 100: de um certo ponto em diante, um “free” a mais quase não convence mais ninguém.

O que você está fazendo tem nome, **regressão linear**. **Regressão** quer dizer que o rótulo é um número, um número real qualquer (\(\mathcal Y = \mathbb R\)). A classe são todas as retas (com \(d\) palavras, toda soma ponderada mais uma constante), e o ERM, a minimização do risco empírico, fica com a de menor perda quadrática média.

::: fold A regressão linear em símbolos
A classe de hipóteses é toda função afim, \(\mathcal H_{\text{reg}} = L_d = \{ \mathbf x \mapsto \langle \mathbf w, \mathbf x \rangle + b \;:\; \mathbf w \in \mathbb R^d, \, b \in \mathbb R \}\): a soma ponderada mais a constante já é a previsão, sem função sinal por cima. Regressão linear com perda quadrática é o ERM nessa classe.
:::

No laboratório, as duas entradas do gradiente aparecem como setas embaixo do gráfico. A sua meta é levar as duas a zero. Mas antes, uma pergunta sobre a reta da sua colega.

[[lab]]

## Zere os dois

Caçar dois zeros com controles deslizantes dá um trabalho danado. Deixe a álgebra fazer isso. “Os dois números são zero” quer dizer que os desvios somam 0, e que os desvios vezes as contagens somam 0. Escreva cada desvio como \(w_0 + w_1 x - y\), junte as incógnitas do lado esquerdo, e as seis mensagens dão

\[ 6 w_0 + 15 w_1 = 300 \]
Tip: A primeira condição para a melhor reta: somados os desvios nas seis mensagens, o resultado é zero.
Formal: Uma das duas equações normais dos mínimos quadrados.

\[ 15 w_0 + 55 w_1 = 1117 \]
Tip: A segunda condição para a melhor reta: os desvios, cada um multiplicado pela contagem da sua mensagem, também somam zero.
Formal: A outra equação normal.

em que 6 é o número de mensagens, 15 é o total das contagens, 55 é o total das contagens ao quadrado, 300 é o total dos scores e 1117 é o total de contagem vezes score.

::: pencil
Duas equações, duas incógnitas. Resolva.

:::: answer Confira
Multiplique a primeira por 2,5 para obter \(15 w_0 + 37.5 w_1 = 750\) e subtraia da segunda: \(17.5 w_1 = 367\), então \(w_1 = 734/35 \approx 20.971\). Depois, \(w_0 = (300 - 15 w_1)/6 = -17/7 \approx -2.429\).
::::
:::

Esse é o método dos **mínimos quadrados**, o algoritmo que executa o ERM com a perda quadrática. Agora as mesmas duas equações numa grafia mais curta, a que continua funcionando com 50.000 palavras. Arrume os quatro números da esquerda num quadrado, e os dois da direita numa lista:

\[ A = \begin{pmatrix} 6 & 15 \\ 15 & 55 \end{pmatrix}, \qquad \mathbf b = (300, 1117). \]
Tip: As mesmas duas equações, com os números que multiplicam as incógnitas reunidos num quadrado e os lados direitos numa lista.

Um quadrado de números como \(A\) é uma **matriz**, e \(A \mathbf w\) quer dizer: pegue uma linha de \(A\) de cada vez e faça o produto interno dela com \(\mathbf w\) (multiplique as entradas que se correspondem, some). A primeira linha dá \(6 w_0 + 15 w_1\). Então \(A \mathbf w = \mathbf b\) são só as suas duas equações, escritas de uma vez. Com \(d\) palavras são \(d + 1\) equações (a que sobra é a do termo de viés), e a escrita continua com as mesmas três letras.

De onde vem o quadrado? Cada mensagem traz um pequeno, só dela. O \(\top\) pequenininho é a **transposta**: ele deita uma coluna e faz dela uma linha. Uma coluna vezes uma linha, \(\mathbf x \mathbf x^\top\), é o quadrado cuja entrada \((j, k)\) é \(x_j x_k\). Para \(\mathbf x = (1, 3)\), é \(\begin{pmatrix} 1 & 3 \\ 3 & 9 \end{pmatrix}\). Some todos:

::: formula
\[ \part{system}{A \mathbf w = \mathbf b}, \qquad A = \part{tables}{\sum_{i=1}^m \part{table}{\mathbf x_i \mathbf x_i^\top}}, \qquad \mathbf b = \part{sums}{\sum_{i=1}^m y_i \mathbf x_i} \]

```python
xs, ys = [0, 1, 2, 3, 4, 5], [2, 10, 35, 70, 88, 95]
X = [(1, x) for x in xs]
<<table|outer = lambda x: [[a * b for b in x] for a in x]>>
A = <<tables|[[sum(outer(x)[j][k] for x in X) for k in (0, 1)]
     for j in (0, 1)]>>
b = <<sums|[sum(y * x[j] for x, y in zip(X, ys)) for j in (0, 1)]>>
print(A, b)
```

```text
[[6, 15], [15, 55]] [300, 1117]
```

- table: Cada mensagem monta uma tabelinha com o próprio vetor.
  Here: a mensagem com três “free” monta \(\begin{pmatrix} 1 & 3 \\ 3 & 9 \end{pmatrix}\).
- tables: Some as tabelas de todas as mensagens, entrada por entrada. (\(A\) depende só das contagens.)
  Here: \(\begin{pmatrix} 6 & 15 \\ 15 & 55 \end{pmatrix}\).
- sums: Some os vetores das mensagens, cada um pesado pelo seu score. Este \(\mathbf b\) é um vetor do sistema, e não o termo de viés, que agora fica dentro de \(\mathbf w\).
  Here: \((300, 1117)\).
- system (no code): Ache os pesos \(\mathbf w\) que a tabela \(A\) leva até \(\mathbf b\). \(A \mathbf w\) é a lista dos produtos internos das linhas de \(A\) com \(\mathbf w\).
  Here: as duas equações que você acabou de resolver.
- all: Os melhores pesos resolvem um sistema linear só, montado somando uma tabela e um vetor por mensagem.
  Here: duas equações, seja qual for o número de mensagens.
:::

E isso continua sendo “gradiente zero”. Iguale a fórmula do gradiente a zero, multiplique por \(m/2\) e separe a soma: \(\sum_i \mathbf x_i \langle \mathbf x_i, \mathbf w \rangle = \sum_i y_i \mathbf x_i\). E \(\mathbf x_i \langle \mathbf x_i, \mathbf w \rangle\) é a tabela \(\mathbf x_i \mathbf x_i^\top\) vezes \(\mathbf w\), porque a entrada \(j\) das duas é \(x_{i,j} \sum_k x_{i,k} w_k\).

::: fold Deixe o computador resolver: a inversa, a regra de Cramer e um programa
Para resolver \(A \mathbf w = \mathbf b\) no caso geral, você precisa da **inversa** \(A^{-1}\), a matriz que desfaz \(A\) do mesmo jeito que dividir desfaz multiplicar. Quando ela existe, \(\mathbf w = A^{-1} \mathbf b\). Para uma tabela \(2 \times 2\), \(\begin{pmatrix} p & q \\ r & s \end{pmatrix}\), existe uma receita chamada **regra de Cramer**. Calcule o **determinante** \(\det = ps - qr\). Se ele não for 0, então \(\mathbf w = \big( (s b_1 - q b_2)/\det, \; (p b_2 - r b_1)/\det \big)\). Multiplique em cruz, subtraia, divida:

```python
xs, ys = [0, 1, 2, 3, 4, 5], [2, 10, 35, 70, 88, 95]
X, R = [(1, x) for x in xs], (0, 1)
A = [[sum(x[i] * x[j] for x in X) for j in R] for i in R]
b = [sum(y * x[i] for x, y in zip(X, ys)) for i in R]
det = A[0][0] * A[1][1] - A[0][1] * A[1][0]
w = [(A[1][1] * b[0] - A[0][1] * b[1]) / det,
     (A[0][0] * b[1] - A[1][0] * b[0]) / det]
res = [w[0] + w[1] * x - y for x, y in zip(xs, ys)]
grad = [2 * sum(r * x[i] for r, x in zip(res, X)) / len(X)
        for i in R]
mse = sum(r * r for r in res) / len(X)
print(A, b, det)
print([round(c, 3) for c in w], round(mse, 2))
print([round(g, 9) + 0 for g in grad])
```

Ele imprime

```
[[6, 15], [15, 55]] [300, 1117] 105
[-2.429, 20.971] 50.25
[0.0, 0.0]
```
:::

Então a reta é \(\hat y = -2.429 + 20.971 x\) (o chapéu em \(\hat y\) marca uma previsão). Cada “free” soma cerca de 21 pontos. O risco empírico é 50,25, contra os 53 da sua colega, e as duas entradas do gradiente são zero.

| \(x\) | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| \(y\) | 2 | 10 | 35 | 70 | 88 | 95 |
| reta \(\hat y\) | −2,4 | 18,5 | 39,5 | 60,5 | 81,5 | 102,4 |
| desvio \(\hat y - y\) | −4,4 | 8,5 | 4,5 | −9,5 | −6,5 | 7,4 |

[[diagram:least-squares]]

## A reta que ninguém testou

A segunda pergunta da gerente de produto continua em aberto. Dois zeros dizem que nenhum empurrãozinho ajuda. Mas e um pulo grande, para algum lugar bem longe? Um terreno pode ter um buraco bem aqui e um vale muito mais fundo do outro lado do morro.

Só que este terreno aqui não tem essa pegadinha. No laboratório, mexa num controle e leia a linha que começa com “último passo”: o risco antigo, mais a parte do gradiente, mais a média do quadrado da mudança na previsão, dá o risco novo, e não é aproximado, bate exatamente. Veja por quê. Escreva \(\boldsymbol\Delta\) (delta maiúsculo) para **qualquer** mudança nos pesos, grande ou pequena:

::: formula
\[ \part{new}{L_S(\mathbf w + \boldsymbol\Delta)} = \part{old}{L_S(\mathbf w)} + \part{slope}{\langle \nabla L_S(\mathbf w), \boldsymbol\Delta \rangle} + \part{square}{\frac1m \sum_{i=1}^m \langle \boldsymbol\Delta, \mathbf x_i \rangle^2} \]

```python
X = [(1, x) for x in range(6)]
ys = [2, 10, 35, 70, 88, 95]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L = lambda w: sum((dot(w, x) - y) ** 2 for x, y in zip(X, ys)) / 6
w, D = (0, 20), (0, 1)
<<old|old = L(w)>>
g = [sum(2 * (dot(w, x) - y) * x[j] for x, y in zip(X, ys)) / 6
     for j in (0, 1)]
<<slope|slope = dot(g, D)>>
<<square|square = sum(dot(D, x) ** 2 for x in X) / 6>>
<<new|new = L((w[0] + D[0], w[1] + D[1]))>>
print(round(old, 3), round(slope, 3), round(square, 3))
print(round(old + slope + square, 3), round(new, 3))
```

```text
53.0 -5.667 9.167
56.5 56.5
```

- old: O risco de onde você está.
  Here: a reta da sua colega, 53.
- slope: O gradiente vezes o passo, entrada por entrada. É o número que multiplicava o empurrão nas duas regras desta lição.
  Here: o passo aumenta a inclinação em 1, e a segunda entrada é \(-5.667\).
- square: \(\langle \boldsymbol\Delta, \mathbf x_i \rangle\) é quanto o passo muda a previsão da mensagem \(i\). Eleve ao quadrado e tire a média.
  Here: as previsões mudam 0, 1, 2, 3, 4, 5, e a média dos quadrados é \(55/6 = 9.167\).
- new: O risco depois do passo.
  Here: \(53 - 5.667 + 9.167 = 56.5\).
- all: O risco novo é o risco antigo, mais o gradiente vezes o passo, mais a média do quadrado da mudança na previsão.
  Here: exato, não é aproximação.
:::

::: steps
Numa mensagem, chame o desvio antigo de \(e\) e a mudança na previsão dela de \(c = \langle \boldsymbol\Delta, \mathbf x_i \rangle\). O quadrado novo é \((e + c)^2 = e^2 + 2ec + c^2\).
Why: a previsão é um produto interno, então mudar \(\mathbf w\) em \(\boldsymbol\Delta\) muda a previsão em \(c\).

Tire a média nas mensagens. Os \(e^2\) dão \(L_S(\mathbf w)\), e os \(2ec\) dão \(\langle \nabla L_S(\mathbf w), \boldsymbol\Delta \rangle\).
Why: é a fórmula do gradiente, lida com \(\boldsymbol\Delta\) do lado.

O que sobra, a média dos \(c^2\), nunca é negativo.
Why: um quadrado nunca é.
:::

Olhe o que acontece quando o gradiente é zero. O pedaço do meio some, qualquer que seja \(\boldsymbol\Delta\), e tudo o que um passo consegue fazer é **somar** uma média de quadrados. Nenhum passo desce, nem um minúsculo nem um enorme.

**Teorema (um gradiente zero é um certificado).** Para toda sequência de treino \(S\), os pesos \(\mathbf w\) têm o menor risco empírico entre todos os pesos exatamente quando \(\nabla L_S(\mathbf w) = \mathbf 0\), ou seja, quando \(A \mathbf w = \mathbf b\).

*Prova.* Se o gradiente é zero, a identidade diz que \(L_S(\mathbf w + \boldsymbol\Delta) \ge L_S(\mathbf w)\) para todo \(\boldsymbol\Delta\). Se não é zero, chame-o de \(\mathbf g\) e dê um passinho contra ele, \(\boldsymbol\Delta = -\eta \mathbf g\), com \(\eta\) (eta) um número positivo pequeno. O risco muda em \(-\eta \|\mathbf g\|^2 + \eta^2 \cdot \tfrac1m \sum_i \langle \mathbf g, \mathbf x_i \rangle^2\). Com \(\eta\) pequeno o bastante, o primeiro pedaço ganha, então o risco desce, e \(\mathbf w\) não era o melhor. \(\blacksquare\)

Ou seja, o ERM dos mínimos quadrados é exatamente resolver \(A \mathbf w = \mathbf b\). A sua reta com dois zeros ganha do ajuste cento e um, do milionésimo e de todos os que ninguém nunca vai digitar.

::: romanesco
Leia as letras miúdas desse certificado. O certificado diz que nenhuma reta tem risco empírico menor **nestas mensagens rotuladas**. Sobre as mensagens da semana que vem, ele não diz absolutamente nada.
:::

## Duas palavras que andam juntas

O marketing tem modelos de mensagem que sempre usam “free” junto com “gift” (“brinde”), então toda mensagem tem a mesma contagem das duas. Pegue três delas, com contagens 1, 2 e 3 e scores de spam 10, 35 e 70 (desta vez sem o 1 constante, para os números ficarem pequenos). Os pesos agora são \(w_1\) para “free” e \(w_2\) para “gift”. Aí \(A = \begin{pmatrix} 14 & 14 \\ 14 & 14 \end{pmatrix}\) e \(\mathbf b = (290, 290)\).

Tente resolver como antes, subtraindo uma equação da outra, e sai \(0 = 0\). Travou?

Leia as duas equações. As duas dizem \(14 w_1 + 14 w_2 = 290\). Só a **soma** importa, o que faz sentido: não há como distinguir as duas palavras. Divida meio a meio, \((10.357, 10.357)\), ou dê tudo para o “free”, \((20.714, 0)\). As duas opções resolvem o sistema, as duas têm gradiente zero, as duas saem com certificado, com o mesmo risco, 72,619. O teorema nunca pediu que a solução fosse uma só.

Quando não dá para desfazer uma matriz, como aqui, a gente diz que \(A\) é **singular**. Um sistema singular podia muito bem não ter solução nenhuma, mas este tipo sempre tem, para qualquer sequência de treino. A prova está no bloco dobrado, junto com um jeito de calcular uma solução para qualquer número de palavras.

::: cauliflower
Pule o bloco dobrado na primeira leitura. “Qualquer solução de \(A \mathbf w = \mathbf b\) tem certificado” é tudo de que o resto da lição precisa.
:::

::: fold Quando A não tem inversa: a pseudoinversa, e por que sempre há solução
**Duas direções especiais.** Veja o que o \(A\) das palavras gêmeas faz. Ele leva \((1, 1)\) para \((28, 28)\), a mesma direção esticada 28 vezes, e leva \((1, -1)\) para \((0, 0)\), amassado até sumir. Uma direção que \(A\) só estica é um **autovetor**, e o fator da esticada é o **autovalor** desse autovetor: 28 para \((1, 1)\), 0 para \((1, -1)\). É por causa do autovalor 0 que não dá para desfazer \(A\): a matriz achata uma direção inteira. A saída é desfazer \(A\) nas direções que a matriz estica e deixar em paz a que a matriz achatou.

**O único fato que a gente pega emprestado.** O **teorema espectral** da álgebra linear diz que uma matriz real simétrica (igual à própria transposta) pode ser escrita como \(A = V D V^\top\). Aqui \(D\) é **diagonal** (zero em todo lugar fora da diagonal principal) e guarda os autovalores, e \(V\) é **ortonormal**: as colunas dela, \(\mathbf v_1, \dots, \mathbf v_d\), são autovetores de comprimento 1, perpendiculares entre si, de modo que \(V^\top V\) é a identidade \(I\), a matriz que não muda nada. Leia \(V D V^\top\) da direita para a esquerda: meça quanto de um vetor está em cada autovetor, estique cada quantidade pelo autovalor, monte os pedaços de volta. No caso das gêmeas, \(\mathbf v_1 = (1, 1)/\sqrt 2\), \(\mathbf v_2 = (1, -1)/\sqrt 2\), e \(D\) tem 28 e 0. O nosso \(A\) é simétrico porque cada \(\mathbf x_i \mathbf x_i^\top\) é.

**A pseudoinversa.** Seja \(D^+\) a matriz diagonal com \(D^+_{i,i} = 1/D_{i,i}\) onde \(D_{i,i} \ne 0\), e \(D^+_{i,i} = 0\) nos outros casos.

::: formula
\[ \part{what}{\hat{\mathbf w}} = \part{plus}{A^+} \mathbf b, \qquad \part{plus}{A^+} = \part{back}{V} \part{inv}{D^+} \part{out}{V^\top} \]

```python
r = 2 ** -0.5
V = [[r, r], [r, -r]]
<<inv|D_plus = [1 / 28, 0]>>
<<plus|A_plus = [[sum(<<back|V[i][k]>> * D_plus[k] * <<out|V[j][k]>>
               for k in (0, 1)) for j in (0, 1)] for i in (0, 1)]>>
b = [290, 290]
<<what|w_hat = [sum(a * c for a, c in zip(row, b)) for row in A_plus]>>
print([[round(56 * a, 6) for a in row] for row in A_plus])
print([round(c, 3) for c in w_hat])
```

```text
[[1.0, 1.0], [1.0, 1.0]]
[10.357, 10.357]
```

- out: Meça quanto de um vetor está em cada autovetor.
  Here: as colunas de \(V\) são a direção em que os dois pesos andam juntos e a direção em que andam em sentidos opostos.
- inv: Divida cada quantidade pelo seu autovalor, e onde o autovalor for 0, ponha 0.
  Here: \(1/28\) e \(0\).
- back: Monte os pedaços de volta.
  Here: o mesmo \(V\).
- plus: Os três juntos são a **pseudoinversa** de \(A\).
  Here: \(56 A^+\) é a tabela só de uns, então \(A^+ = \tfrac1{56} \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}\).
- what: Os pesos que ela produz, marcados com um chapéu.
  Here: \((580/56, 580/56) \approx (10.357, 10.357)\), a divisão meio a meio.
- all: Desfaça \(A\) em todas as direções que a matriz estica, e ignore a direção que ela achata.
  Here: a divisão meio a meio dos pesos das gêmeas.
:::

**Afirmação.** \(A \hat{\mathbf w} = \mathbf b\), para toda sequência de treino. Logo, sempre existe uma solução.

*Prova.* Usando \(V^\top V = I\),

\[ A \hat{\mathbf w} = V D V^\top V D^+ V^\top \mathbf b = V D D^+ V^\top \mathbf b = \sum_{i \,:\, D_{i,i} \ne 0} \mathbf v_i \mathbf v_i^\top \mathbf b, \]
Tip: Multiplicar \(A\) pela solução proposta deixa só as partes de \(\mathbf b\) que apontam nas direções que \(A\) estica.
Formal: Usa \(V^\top V = I\).

porque \(D D^+\) tem 1 onde \(D_{i,i} \ne 0\) e 0 no resto (os dois-pontos embaixo do \(\sum\) se leem “tais que”). Então aplicar \(A\) depois de \(A^+\) guarda a parte de \(\mathbf b\) que está nas direções esticadas e joga o resto fora. O **espaço gerado** por alguns vetores é o conjunto de todas as combinações deles com pesos reais. O lado direito é a projeção ortogonal de \(\mathbf b\) sobre \(U = \operatorname{span}\{ \mathbf v_i : D_{i,i} \ne 0 \}\), o ponto de \(U\) mais próximo de \(\mathbf b\), e uma projeção não mexe num vetor de \(U\): se \(\mathbf b = \sum_k c_k \mathbf v_k\), somando só nesses \(k\), então \(\mathbf v_i^\top \mathbf b = c_i\) pela ortonormalidade. Portanto, basta mostrar que \(\mathbf b \in U\), em três passos.

*(a) \(U\) é a imagem de \(A\)*, o conjunto \(\{ A \mathbf v \}\). De fato, \(A \mathbf v = \sum_i D_{i,i} \mathbf v_i \langle \mathbf v_i, \mathbf v \rangle\) só envolve os \(\mathbf v_i\) com \(D_{i,i} \ne 0\), e cada um desses \(\mathbf v_i = A (\mathbf v_i / D_{i,i})\) está na imagem.

*(b) A imagem de \(A\) é o espaço gerado pelas mensagens \(\mathbf x_1, \dots, \mathbf x_m\).* Primeiro a ida: \(A \mathbf v = \sum_i \mathbf x_i \langle \mathbf x_i, \mathbf v \rangle\) é uma combinação de mensagens. Para a volta, olhe o **núcleo**, os vetores com \(A \mathbf v = \mathbf 0\). Para um \(\mathbf v\) desses, \(0 = \langle \mathbf v, A \mathbf v \rangle = \sum_i \langle \mathbf x_i, \mathbf v \rangle^2\), logo \(\mathbf v\) é perpendicular a todas as mensagens. E como \(A\) é simétrica, \(\langle \mathbf v, A \mathbf u \rangle = \langle A \mathbf v, \mathbf u \rangle\) para todo \(\mathbf u\), e o núcleo é exatamente o conjunto dos vetores perpendiculares à imagem: se \(A \mathbf v = \mathbf 0\), todo \(\langle \mathbf v, A \mathbf u \rangle\) é 0, e se \(\mathbf v\) é perpendicular à imagem, então \(\|A \mathbf v\|^2 = \langle \mathbf v, A (A \mathbf v) \rangle = 0\). Portanto, toda mensagem é perpendicular a todo vetor que é perpendicular à imagem, o que, em dimensão finita, quer dizer que toda mensagem está na imagem.

*(c) \(\mathbf b = \sum_i y_i \mathbf x_i\) é uma combinação de mensagens*, logo, por (b) e (a), está em \(U\). \(\blacksquare\)

**A afirmação nas gêmeas.** \(\mathbf v_1\) é a única direção que sobrevive, e \(\mathbf v_1 \mathbf v_1^\top \mathbf b = (290, 290)\): o \(\mathbf b\) inteiro, nada se perde. Este programa compara \(\hat{\mathbf w}\) com os pesos que põem tudo no “free”:

```python
cs, ys = [1, 2, 3], [10, 35, 70]
X, R = [(c, c) for c in cs], (0, 1)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
A = [[sum(x[i] * x[j] for x in X) for j in R] for i in R]
b = [sum(y * x[i] for x, y in zip(X, ys)) for i in R]
s = A[0][0]
A_plus = [[1 / (4 * s)] * 2, [1 / (4 * s)] * 2]
w_hat, w_other = [dot(row, b) for row in A_plus], [b[0] / s, 0]
L = lambda w: sum((dot(w, x) - y) ** 2 for x, y in zip(X, ys)) / 3
print(A, b, A[0][0] * A[1][1] - A[0][1] * A[1][0])
for w in (w_hat, w_other):
    Aw = [round(dot(row, w), 6) for row in A]
    print([round(c, 3) for c in w], Aw, round(L(w), 3))
```

Ele imprime

```
[[14, 14], [14, 14]] [290, 290] 0
[10.357, 10.357] [290.0, 290.0] 72.619
[20.714, 0] [290.0, 290.0] 72.619
```

Quando \(A\) é singular, o minimizador não é único, e \(A^+\) escolhe um.
:::

## Conserte o bug

Agora você sabe responder às duas perguntas. Existe, sim, uma reta melhor que a da sua colega, é só resolver \(A \mathbf w = \mathbf b\), e nenhuma reta ganha da sua nessas mensagens, porque o gradiente da sua é zero. Já a da sua colega não passa na conferência, com gradiente \((0, -5.667)\). A segunda entrada diz que aumentar a inclinação baixa o risco.

A gerente de produto gostou tanto que agora mais três times querem um score, e a gerente só aprova pesos com certificado.

[[lab-act2]]

## Resumindo

::: recap
- Regressão é prever um número. Com a perda quadrática, o risco empírico é a média dos desvios ao quadrado.
- Mínimos quadrados são o ERM para isso: resolva \(A \mathbf w = \mathbf b\). Qualquer solução tem certificado, e sempre existe uma, mesmo quando \(A\) é singular.
- Um gradiente zero é um certificado, porque aí todo passo \(\boldsymbol\Delta\) soma uma média de quadrados. O certificado fala das mensagens rotuladas, e não das mensagens novas.
:::

## O próximo bug

A gerente de produto aprovou, o score de spam foi para o ar, e você estava quase fechando o notebook quando a sua colega virou a tela para o seu lado. “Abri um pull request.”

O pull request estava lotado de regras que olham para uma palavra e um limiar cada: “dois ou mais ‘free’ é spam”. “O seu semiespaço é bom”, ela disse, “mas essas aqui são absurdamente baratas. Para cada palavra, é ordenar as mensagens e passar por elas uma vez só, e a melhor regra aparece. Cada uma é pouca coisa melhor que uma moeda, claro. Então a gente treina algumas centenas, faz cada uma prestar atenção nas mensagens que as outras erraram e **deixa todas votarem**.”

Será que um monte de regras fracas, cada uma só um tiquinho melhor que o chute, consegue, junto, virar uma forte? É a próxima lição.

## A reta não tem modos

O pull request dela pode esperar até amanhã. A lição se chama regressão linear e logística, e a segunda metade ainda está devendo. Além disso, a sua reta reluzente, com certificado e tudo, precisa confessar uma coisa. Ela é a melhor reta, e mesmo assim prevê \(-2.4\%\) de spam para uma mensagem sem nenhum “free” e 102,4% para uma com cinco. Da esquerda para a direita, ela passa abaixo dos scores, depois acima de dois pontos, abaixo de outros dois, depois acima: ela corta um S pelo meio. Dá para consertar de dois jeitos, entortando a reta ou espremendo.

**O primeiro jeito é entortar a reta.** Transforme cada contagem \(x\) na lista \(\psi(x) = (1, x, x^2, x^3)\) (psi) e rode os mínimos quadrados nessas listas. Um **polinômio** \(a_0 + a_1 x + a_2 x^2 + a_3 x^3\) é uma soma ponderada das potências de \(x\), então os pesos dele resolvem \(A \mathbf w = \mathbf b\) como quaisquer outros, e o certificado vale do jeito que está. Nas seis mensagens, a cúbica \(1.75 - 4.12x + 14.76x^2 - 2.05x^3\) derruba o risco empírico de 50,25 para 2,86.

[[diagram:polynomial]]

E por que parar no três?

::: talk
**Ajuste Perfeito:** Me dá grau 5. Seis pesos, seis mensagens, eu passo bem em cima de cada uma. Risco empírico zero.

**Gradiente Zero:** Correto, e eu assino embaixo. Nenhum polinômio de grau 5 se sai melhor nessas seis.

**Ajuste Perfeito:** Então eu sou o melhor que existe.

**Gradiente Zero:** O melhor nessas seis. Você também passaria pelas seis se alguém tivesse digitado os scores ao acaso.

**Ajuste Perfeito:** E qual é o problema?

**Gradiente Zero:** Então me diga: e uma mensagem com seis “free”? O meu certificado não dá um pio sobre essa mensagem, e o seu zero também não.
:::

É o aviso da lição 2 sobre classes ricas demais, de roupa nova.

::: fold A regressão polinomial por extenso, com código
Um polinômio de uma variável e grau \(n\) é \(p(x) = a_0 + a_1 x + a_2 x^2 + \dots + a_n x^n\), identificado pelo vetor de coeficientes \(\mathbf a = (a_0, \dots, a_n)\). A classe dos preditores de **regressão polinomial** de grau \(n\) é \(\mathcal H^n_{\text{poly}} = \{ x \mapsto p(x) \}\), todos os polinômios desse tipo, com \(\mathcal X = \mathcal Y = \mathbb R\). Com \(\psi(x) = (1, x, x^2, \dots, x^n)\), um mapa de \(\mathbb R\) para \(\mathbb R^{n+1}\),

\[ p(x) = \langle \mathbf a, \psi(x) \rangle. \]
Tip: Um polinômio é uma soma ponderada das potências de \(x\), portanto é um preditor linear na lista dessas potências.

Então transforme cada exemplo \((x_i, y_i)\) em \((\psi(x_i), y_i)\), rode os mínimos quadrados, e os pesos que saírem são os coeficientes.

```python
xs, ys = [0, 1, 2, 3, 4, 5], [2, 10, 35, 70, 88, 95]
dot = lambda u, v: sum(p * q for p, q in zip(u, v))
def solve(M):
    n = len(M)
    for c in range(n):
        for r in set(range(n)) - {c}:
            f = M[r][c] / M[c][c]
            M[r] = [a - f * q for a, q in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]
for n in (1, 3):
    P = [[x ** k for k in range(n + 1)] for x in xs]
    col = lambda i: [p[i] for p in P]
    M = [[dot(col(i), col(j)) for j in range(n + 1)]
         + [dot(col(i), ys)] for i in range(n + 1)]
    a = solve(M)
    e = [dot(a, p) - y for p, y in zip(P, ys)]
    print(n, [round(c, 2) for c in a], round(dot(e, e) / 6, 2))
    print([round(dot(a, p), 1) for p in P])
```

Ele imprime

```
1 [-2.43, 20.97] 50.25
[-2.4, 18.5, 39.5, 60.5, 81.5, 102.4]
3 [1.75, -4.12, 14.76, -2.05] 2.86
[1.7, 10.3, 36.2, 67.0, 90.4, 94.3]
```

`solve` é a eliminação de Gauss-Jordan na tabela \(A\) com \(\mathbf b\) colado como última coluna. Ela não troca linhas de lugar, o que aqui é seguro porque essas matrizes \(A\) têm pivôs positivos.
:::

## Uma probabilidade, não uma sentença

O segundo jeito é espremer, e para esse já tem gente pedindo. O pessoal que desenha a caixa de entrada tem o próprio pedido: deixar em cinza as mensagens que são **provavelmente** spam, e mostrar a confiança quando se passa o mouse. Um semiespaço diz \(+1\) ou \(-1\), com a mesma firmeza para um score de 0,001 e para um score de 5. Será que um aprendiz linear consegue dizer “spam, com probabilidade 0,73”?

Para isso, a gente volta aos rótulos da lição 9a, \(+1\) para spam e \(-1\) para ok, e ao filtro daquela lição, que pesa duas contagens, “free” e “meeting”, com \(\mathbf w = (-1, 2, -2)\), o termo de viés primeiro. A mensagem A, “FREE gift, FREE delivery, FREE” (brinde grátis, entrega grátis, grátis), tira score 5. A mensagem B, um vendedor oferecendo um teste grátis e uma reunião, tem dois “free” e um “meeting” e tira 1. A mensagem vazia tira \(-1\).

A gente quer jogar um score \(z\) numa função e receber de volta um número entre 0 e 1: perto de 1 para scores positivos grandes, perto de 0 para negativos grandes, e exatamente meio no 0, onde o semiespaço não sabe decidir. A função em forma de S para esse serviço é a **função logística**, também chamada de sigmoide:

::: formula
\[ \part{phi}{\varphi_{\text{sig}}(z)} = \part{over}{\frac{1}{\part{bottom}{1 + \part{exp}{\exp(\part{neg}{-z})}}}} \]

```python
import math

z = 1
<<neg|flipped = -z>>
<<exp|e = math.exp(flipped)>>
<<bottom|bottom = 1 + e>>
<<phi|p>> = <<over|1 / bottom>>
print(round(e, 3), round(bottom, 3), round(p, 3))
```

```text
0.368 1.368 0.731
```

- neg: Troque o sinal do score.
  Here: a mensagem B, com \(z = 1\), dá \(-1\).
- exp: \(\exp(u)\) é \(e^u\), com \(e \approx 2.718\). É enorme quando \(u\) é um positivo grande e minúsculo quando \(u\) é um negativo grande.
  Here: \(e^{-1} \approx 0.368\).
- bottom: Some 1, para o denominador ser sempre maior que 1.
  Here: 1,368.
- over: Um dividido pelo denominador, sempre entre 0 e 1.
  Here: \(1/1.368\).
- phi: A função logística do score.
  Here: 0,731.
- all: Ela espreme qualquer score até virar uma probabilidade, e o score 0 cai no meio.
  Here: o filtro diz que B é spam com probabilidade 0,731.
:::

Nos scores \(-3\), 0, 1 e 5, ela dá 0,047, 0,5, 0,731 e 0,993. A **regressão logística** usa a classe de hipóteses \(H_{\text{sig}} = \varphi_{\text{sig}} \circ L_d\): dê um score à mensagem, depois esprema o score (a bolinha \(\circ\) quer dizer que a resposta de uma função vai para a outra). O número \(h_{\mathbf w}(\mathbf x) = \varphi_{\text{sig}}(\langle \mathbf w, \mathbf x \rangle)\) é lido como a probabilidade de o rótulo ser \(+1\). O 1 está de novo dentro de \(\mathbf x\).

[[diagram:logistic]]

Longe do score 0, a hipótese logística e o semiespaço com os mesmos pesos concordam. Perto de 0, o semiespaço continua cravando \(\pm 1\), e a logística diz “talvez”.

### Quanto deve custar uma probabilidade errada?

Se o rótulo é \(+1\), a gente quer \(h_{\mathbf w}(\mathbf x)\) grande. Se é \(-1\), quer \(1 - h_{\mathbf w}(\mathbf x)\) grande, a probabilidade que sobra para ok. Acontece que essa sobra é igual à função logística do score *com o sinal trocado*, \(1 - \varphi_{\text{sig}}(z) = \varphi_{\text{sig}}(-z)\). Então, para os dois rótulos, **a probabilidade dada ao rótulo verdadeiro é \(\varphi_{\text{sig}}(y \langle \mathbf w, \mathbf x \rangle)\)**, a função logística do score com sinal. Uma fórmula só, graças outra vez aos rótulos \(\pm 1\). Para B, ela dá 0,731 ao spam e 0,269 ao ok.

::: fold A linha de álgebra que está por trás
\[ 1 - \frac{1}{1 + \exp(-z)} = \frac{\exp(-z)}{1 + \exp(-z)} = \frac{1}{1 + \exp(z)} \]
Tip: A probabilidade que sobra depois da função logística de um score é a função logística do mesmo score com o sinal trocado.

O primeiro passo escreve 1 como \((1 + \exp(-z))\) sobre ele mesmo e subtrai os numeradores. O segundo multiplica numerador e denominador por \(\exp(z)\).
:::

Quanto menos probabilidade o rótulo verdadeiro recebe, mais a hipótese tem que pagar. Essa é a **perda logística**:

::: formula
\[ \part{loss}{\ell(h_{\mathbf w}, (\mathbf x, y))} = \part{log}{\log} \Big( \part{one}{1 + \part{exp}{\exp \big( -\part{signed}{y \langle \mathbf w, \mathbf x \rangle} \big)}} \Big) \]

```python
import math

w, x, y = (-1, 2, -2), (1, 2, 1), 1
<<signed|z = y * sum(a * b for a, b in zip(w, x))>>
<<exp|e = math.exp(-z)>>
<<one|bottom = 1 + e>>
<<loss|cost>> = <<log|math.log(bottom)>>
print(z, round(bottom, 3), round(cost, 3))
```

```text
1 1.368 0.313
```

- signed: O score com sinal da lição 9a, positivo quando o lado está certo.
  Here: B, com o 1 na frente, tira \(+1\) e é spam, então 1.
- exp: Minúsculo quando o score com sinal é grande, enorme quando é muito negativo.
  Here: 0,368.
- one: O denominador da probabilidade dada ao rótulo verdadeiro.
  Here: 1,368.
- log: \(\log\) é o logaritmo natural, o inverso de \(\exp\).
  Here: \(\log 1.368 \approx 0.313\).
- loss: \(\ell\) é o nome de uma perda. Ela recebe uma hipótese e uma mensagem rotulada.
  Here: B custa 0,313.
- all: A perda é menos o log da probabilidade que a hipótese deu à resposta certa, já que essa probabilidade é um sobre o denominador.
  Here: \(-\log 0.731 = 0.313\).
:::

::: guess
Um score com sinal igual a 0 é um “sei lá”, meio a meio, e custa \(\log 2 \approx 0.69\). Um score com sinal \(-3\) é errar com a maior convicção, cerca de 95% de certeza na resposta errada. Quanto custa esse erro?

- Cerca de 0,95, a probabilidade de estar errado: A perda não é a probabilidade de estar errado. É menos o log da probabilidade de estar certo.
- Cerca de 1,4, o dobro do “sei lá”: Custa mais que isso. O custo dispara quando a probabilidade fica pequena.
+ Cerca de 3, mais de quatro vezes o “sei lá”: \(\log(1 + e^3) \approx 3.05\).
- Infinitamente: Só uma hipótese que não desse chance nenhuma à verdade pagaria isso, e \(\varphi_{\text{sig}}\) nunca chega a 0.

---

Custa 3,049. Uma mensagem com score com sinal 5, como a A, custa 0,007. **A perda castiga a confiança na direção errada muito mais que a hesitação.**
:::

Agora rode o ERM com essa perda. O ERM escolhe os pesos com a menor média. Desta vez não há um \(A \mathbf w = \mathbf b\) para resolver. O computador sai de todos os pesos zerados e vai descendo a ladeira, mil passinhos (o programa está no primeiro bloco dobrado abaixo), até parar em \((-0.92, 1.38, -0.95)\). O código abaixo compara esses pesos com o chute de quem não sabe nada (todos zero):

::: formula
\[ \part{best}{\operatorname*{argmin}_{\mathbf w \in \mathbb R^d}} \; \part{avg}{\frac1m \sum_{i=1}^m} \part{loss}{\log \big( 1 + \exp(-y_i \langle \mathbf w, \mathbf x_i \rangle) \big)} \]

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
<<loss|loss = lambda w, x, y: math.log(1 + math.exp(
    -y * (w[0] + w[1] * x[0] + w[2] * x[1])))>>
<<avg|risk = lambda w: sum(loss(w, x, y) for x, y in S) / len(S)>>
cands = [(0, 0, 0), (-0.92, 1.38, -0.95)]
print([round(risk(w), 3) for w in cands])
<<best|print(min(cands, key=risk))>>
```

```text
[0.693, 0.483]
(-0.92, 1.38, -0.95)
```

- loss: Quanto custa uma mensagem rotulada com os pesos \(\mathbf w\).
  Here: com todos os pesos 0, toda mensagem é um “sei lá” e custa 0,693.
- avg: A média nas \(m\) mensagens, o risco logístico.
  Here: dez mensagens, as oito da lição 9a e mais duas que contradizem duas delas.
- best: \(\operatorname{argmin}\) devolve os pesos que alcançam o menor valor, enquanto \(\min\) devolveria o valor.
  Here: o código só compara dois candidatos. O argmin de verdade olha todos os pesos.
- all: Ache os pesos com a menor perda logística média.
  Here: o segundo candidato é onde os mil passos terminaram.
:::

::: fold Como se acham esses pesos: gradiente descendente
Nenhuma fórmula como \(A \mathbf w = \mathbf b\) resolve este. Em vez disso, comece em \(\mathbf w = \mathbf 0\) e vá dando passos contra o gradiente, o que se chama **gradiente descendente** (lições mais adiante estudam isso direito). Pela regra da cadeia, e como a inclinação de \(\log(1 + e^{-z})\) é \(-\varphi_{\text{sig}}(-z)\) (a conta está no bloco dobrado sobre convexidade, mais abaixo), o gradiente é \(\frac1m \sum_i -y_i \mathbf x_i \, \varphi_{\text{sig}}(-y_i \langle \mathbf w, \mathbf x_i \rangle)\). Aqui, \(\varphi_{\text{sig}}(-y_i \langle \mathbf w, \mathbf x_i \rangle)\) é a probabilidade que os pesos atuais dão ao rótulo **errado**. Então cada mensagem puxa os pesos para o lado do próprio rótulo, com mais força quanto mais os pesos duvidam desse rótulo. Em \(\mathbf w = \mathbf 0\), toda dúvida é de meio, então a mensagem de spam A entra com \(-\tfrac12 (1, 3, 0)\) antes da média, e o passo move os pesos na direção de A em \(\tfrac{1}{2m}\) do vetor de A: uma atualização de Perceptron em versão suave. No código, `g` é o gradiente e o tamanho do passo é 1.

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
sigma = lambda z: 1 / (1 + math.exp(-z))
risk = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                     for x, y in zip(X, Y)) / len(X)
w = [0.0, 0.0, 0.0]
for step in range(1000):
    g = [sum(-y * x[j] * sigma(-y * dot(w, x))
             for x, y in zip(X, Y)) / len(X) for j in range(3)]
    w = [wj - gj for wj, gj in zip(w, g)]
print(round(risk([0, 0, 0]), 3), round(risk(w), 3))
print([round(c, 2) for c in w])
print([round(sigma(dot(w, x)), 2) for x in X])
```

Ele imprime

```
0.693 0.483
[-0.92, 1.38, -0.95]
[0.96, 0.71, 0.94, 0.61, 0.19, 0.13, 0.27, 0.28, 0.71, 0.19]
```

O risco cai de \(\log 2\) para 0,483. Os pesos contam a mesma história do semiespaço (um termo de viés negativo, “free” empurra para cima, “meeting” empurra para baixo), e toda mensagem ganha uma probabilidade.
:::

Duas dessas dez mensagens são encrenqueiras. Uma segunda mensagem com as contagens de B, dois “free” e um “meeting”, foi marcada como ok. E uma com as contagens de E, um “free” e dois “meeting”, foi marcada como spam. São as mesmas contagens com os dois rótulos, então nenhum semiespaço consegue acertar as dez, mas o ajuste logístico nem liga. O ajuste dá 0,96 à mensagem A, 0,28 à mensagem vazia, e 0,71 e 0,19 aos dois pares de contagens em disputa. Não é uma sentença seca, mas um palpite com peso, coisa que o pessoal do design consegue pintar de cinza.

**Boa notícia: este aqui é fácil de resolver.** A perda logística média é uma função **convexa** dos pesos. Imagine a perda como uma curva sobre o score com sinal e escolha dois pontos nela: score \(-3\) com perda 3,049, e score 1 com perda 0,313. Ligue os dois com uma vareta reta. No meio do caminho, no score \(-1\), a curva está em 1,313 e a vareta em 1,681. Uma curva que nunca passa por cima de nenhuma vareta dessas é convexa.

Com forma de tigela, a função não tem buraco enganoso, então os métodos padrão resolvem o problema com eficiência. E, ao contrário do Perceptron, esses métodos não precisam que os dados sejam separáveis. (Dados separáveis são o caso esquisito, aliás. Se algum semiespaço acerta todas as mensagens, alongar os pesos desse semiespaço sempre tira mais um tiquinho da perda, então não existe uma perda mínima. Você para quando a perda está pequena o bastante.)

::: fold Convexidade: a definição, e por que o risco logístico é convexo
Em símbolos, o desenho da vareta diz:

::: formula
\[ \part{mid}{f(\theta \mathbf u + (1 - \theta) \mathbf v)} \le \part{chord}{\theta f(\mathbf u) + (1 - \theta) f(\mathbf v)} \]

```python
import math

f = lambda z: math.log(1 + math.exp(-z))
u, v, theta = -3, 1, 0.5
<<mid|mid = f(theta * u + (1 - theta) * v)>>
<<chord|chord = theta * f(u) + (1 - theta) * f(v)>>
print(round(mid, 3), round(chord, 3), mid <= chord)
```

```text
1.313 1.681 True
```

- mid: Misture dois pontos com pesos \(\theta\) (teta, entre 0 e 1) e \(1 - \theta\), e aí calcule \(f\).
  Here: no meio do caminho entre \(-3\) e 1 está \(-1\), onde a perda é 1,313.
- chord: Calcule \(f\) nas duas pontas e depois misture os dois valores do mesmo jeito. Essa é a altura da vareta.
  Here: \((3.049 + 0.313)/2 = 1.681\).
- all: Uma função é convexa quando isso vale para todos os \(\mathbf u\), \(\mathbf v\) e \(\theta\): a corda fica sobre o gráfico ou acima dele.
  Here: um par de pontos só, um exemplo e ainda não uma prova.
:::

Seja \(g(z) = \log(1 + e^{-z})\). Escreva \(g'\) para a inclinação dela e \(g''\) para a rapidez com que a inclinação muda.

::: steps
A inclinação é \(g'(z) = -e^{-z}/(1 + e^{-z}) = -1/(e^z + 1) = -\varphi_{\text{sig}}(-z)\).
Why: a inclinação de \(\log u\) é \(1/u\) vezes a inclinação de \(u\), e depois é multiplicar numerador e denominador por \(e^z\).

A inclinação da própria função logística é \(\varphi_{\text{sig}}'(z) = e^{-z}/(1 + e^{-z})^2 = \varphi_{\text{sig}}(z) \, \varphi_{\text{sig}}(-z)\).
Why: as mesmas duas regras.

Então \(g''(z) = \varphi_{\text{sig}}(z) \, \varphi_{\text{sig}}(-z) > 0\), e \(g\) é convexa.
Why: uma função de uma variável cuja segunda derivada nunca é negativa é convexa.

Um termo do risco é \(g\) aplicada a \(z_i(\mathbf w) = y_i \langle \mathbf w, \mathbf x_i \rangle\), que é linear em \(\mathbf w\): \(z_i(\theta \mathbf u + (1 - \theta) \mathbf v) = \theta z_i(\mathbf u) + (1 - \theta) z_i(\mathbf v)\). Logo, cada termo é convexo em \(\mathbf w\).
Why: misturar os pesos mistura os scores do mesmo jeito, e aí vale a desigualdade da corda de \(g\).

O risco é convexo.
Why: uma média de funções convexas é convexa.
:::

Em \(z = 1\), a fórmula diz que \(g'' = 0.731 \cdot 0.269 \approx 0.197\). Medindo a mudança de inclinação em passos de um milésimo, o resultado é o mesmo:

```python
import math

g = lambda z: math.log(1 + math.exp(-z))
sigma = lambda z: 1 / (1 + math.exp(-z))
z, h = 1, 1e-3
numeric = (g(z + h) - 2 * g(z) + g(z - h)) / h ** 2
print(round(numeric, 3), round(sigma(z) * sigma(-z), 3))
```

Ele imprime `0.197 0.197`.
:::

::: fold Os mesmos pesos tornam os seus dados os mais prováveis
Suponha que os rótulos tenham sido mesmo sorteados pelo modelo logístico: uma mensagem \(\mathbf x\) é spam com probabilidade \(\mathbb P[y = +1 \mid \mathbf x] = \varphi_{\text{sig}}(\langle \mathbf w, \mathbf x \rangle)\), em que a barra se lê “dado”. Então o rótulo que você observou tem probabilidade \(\varphi_{\text{sig}}(y \langle \mathbf w, \mathbf x \rangle)\) nos dois casos.

::: steps
A probabilidade da sequência de treino inteira é \(\prod_i \varphi_{\text{sig}}(y_i \langle \mathbf w, \mathbf x_i \rangle)\), em que \(\prod_i\) é como \(\sum_i\), só que multiplica.
Why: os exemplos são independentes, então as probabilidades deles se multiplicam.

O logaritmo negativo disso é \(\sum_i \log(1 + \exp(-y_i \langle \mathbf w, \mathbf x_i \rangle))\).
Why: \(\log(ab) = \log a + \log b\) transforma o produto numa soma.

Essa soma é \(m\) vezes o risco logístico. Portanto, os pesos com o menor risco são os pesos com que os dados ficam mais prováveis.
Why: \(-\log\) desce quando a probabilidade sobe.
:::

Escolher pesos desse jeito se chama **máxima verossimilhança**, e mais adiante isso ganha uma lição só para si. Nas oito mensagens da lição 9a:

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
w = (-1, 2, -2)
sigma = lambda z: 1 / (1 + math.exp(-z))
z = [y * (w[0] + w[1] * x[0] + w[2] * x[1]) for x, y in S]
like = math.prod(sigma(zi) for zi in z)
risk = sum(math.log(1 + math.exp(-zi)) for zi in z) / len(S)
print([round(sigma(zi), 3) for zi in z])
print(round(like, 4), round(-math.log(like), 4))
print(round(len(S) * risk, 4))
```

Ele imprime

```
[0.993, 0.731, 0.953, 0.731, 0.953, 0.953, 0.953, 0.731]
0.3195 1.1408
1.1408
```
:::

Então a sua reta tem duas saídas para a falta de modos. Entorte, e continua sendo mínimos quadrados, agora nas potências \(\psi(x)\), em que um ajuste perfeito com uma classe rica não promete nada. Esprema, e você ganha uma probabilidade, uma perda que é menos o log da probabilidade da verdade e um risco convexo.

## Ainda com fôlego?

O que vem agora é extra, em qualquer ordem.

### Teste o que ficou

Escreva uma resposta, com o motivo, antes de abrir o bloco dobrado.

**1. Sem refazer o ajuste.** A reta ajustada tem gradiente zero e risco 50,25, e \(A = \begin{pmatrix} 6 & 15 \\ 15 & 55 \end{pmatrix}\). Sem olhar os scores de novo, ache o risco da reta cujo termo de viés é 1 ponto maior, e o da reta cuja inclinação é 1 ponto maior. Por que \(A\) é tudo de que você precisa?

::: fold Confira a resposta da pergunta 1
O gradiente é zero, então um passo \(\boldsymbol\Delta\) só acrescenta \(\frac1m \sum_i \langle \boldsymbol\Delta, \mathbf x_i \rangle^2\). Essa soma é igual a \(\boldsymbol\Delta^\top A \boldsymbol\Delta\), já que \(A\) é a soma das tabelas \(\mathbf x_i \mathbf x_i^\top\). Para \(\boldsymbol\Delta = (1, 0)\) ela dá 6, então o risco é \(50.25 + 6/6 = 51.25\). Para \(\boldsymbol\Delta = (0, 1)\) ela dá 55, então o risco é \(50.248 + 55/6 \approx 59.41\). Os scores só entram por meio do gradiente zero.
:::

**2. Um teto para os erros.** A perda 0-1 de um score com sinal \(z\) é 1 quando \(z \le 0\) e 0 nos outros casos. Mostre que \(\log(1 + e^{-z}) / \log 2\) é pelo menos igual à perda 0-1 para todo \(z\). O que isso diz sobre pesos cuja perda logística média na sequência de treino é 0,1?

::: fold Confira a resposta da pergunta 2
Se \(z \le 0\), então \(e^{-z} \ge 1\), logo \(\log(1 + e^{-z}) \ge \log 2\) e a razão é pelo menos 1. Se \(z > 0\), a razão é positiva e a perda 0-1 é 0. Tire a média na sequência de treino: a fração de erros de treino é no máximo \(0.1 / \log 2 \approx 0.144\). Então o semiespaço com esses pesos erra menos de 14,5% das mensagens de treino.
:::

**3. Qual das soluções das gêmeas?** Todo \((w_1, w_2)\) com \(w_1 + w_2 = 290/14\) resolve o sistema das gêmeas. Qual deles \(A^+ \mathbf b\) escolhe, e o que ele tem de especial? Use o passo (b) da prova no bloco dobrado da pseudoinversa: qual é o núcleo desse \(A\)?

::: fold Confira a resposta da pergunta 3
Ele escolhe a divisão meio a meio, \((10.357, 10.357)\). O núcleo são os múltiplos de \((1, -1)\), e toda mensagem \((c, c)\) é perpendicular a eles. Todas as soluções diferem entre si por um vetor do núcleo, e \(A^+ \mathbf b\) é a que não tem parte nenhuma nessa direção. Por isso é a solução mais curta: comprimento 14,647, contra 20,714 de \((20.714, 0)\).
:::

### Um problema para mastigar

**Problema 1 (perda absoluta como programa linear).** Um **programa linear** procura o maior valor de uma soma ponderada de incógnitas, sujeita a condições do tipo “pelo menos” (lição 9a). Mostre como escrever o ERM da regressão linear com perda absoluta, \(\min_{\mathbf w} \sum_{i=1}^m |\langle \mathbf w, \mathbf x_i \rangle - y_i|\), como um programa linear. Comece provando que, para todo real \(c\), \(|c|\) é o menor \(a \ge 0\) com \(c \le a\) e \(c \ge -a\).

::: fold Uma primeira dica
Dê a cada exemplo uma incógnita nova, só dele, \(s_i\), que no fim deve ficar igual ao desvio dele sem o sinal. Que duas condições lineares obrigam \(s_i\) a ser pelo menos desse tamanho?
:::

::: fold Confira o seu programa linear
Para o começo: \(c \le a\) e \(-c \le a\) dizem exatamente \(a \ge |c|\), e \(a = |c|\) é permitido. Então crie \(s_1, \dots, s_m\) e exija, para todo \(i\),

\[ s_i - \langle \mathbf w, \mathbf x_i \rangle \ge -y_i, \qquad s_i + \langle \mathbf w, \mathbf x_i \rangle \ge y_i. \]
Tip: As duas condições juntas obrigam cada \(s_i\) a ser pelo menos do tamanho do desvio no exemplo \(i\).

Depois maximize \(-\sum_i s_i\) sobre \((\mathbf w, \mathbf s) \in \mathbb R^{d+m}\). As duas condições dizem que \(s_i \ge |\langle \mathbf w, \mathbf x_i \rangle - y_i|\), e no ótimo cada \(s_i\) é empurrado para baixo até ficar igual, senão a soma ainda poderia diminuir.
:::

### Quantas mensagens rotuladas isso pede?

A lição 6a não responde: a dimensão VC é definida para classes com dois rótulos. Um caminho honesto é o truque da discretização da lição 4. Se cada peso e o termo de viés são guardados como floats de 64 bits, a classe é finita, com no máximo \(2^{64(d+1)}\) membros, e as cotas de classe finita se aplicam, desde que a perda seja limitada (scores entre 0 e 100, com as previsões cortadas para essa faixa, resolveriam). Lições mais adiante têm ferramentas mais afiadas para regressão.

### Os algoritmos e o custo de cada um

::: fold Pseudocódigo e quanto custa
```
LeastSquares(S):
  A ← matriz d × d de zeros;  b ← vetor nulo em R^d
  for i = 1..m:
    A ← A + x_i x_iᵀ
    b ← b + y_i · x_i
  if A é invertível: return w = solve(A, b)
  else:              return w = A⁺ b

PolynomialRegression(S, n):
  ψ(x) = (1, x, ..., x^n)
  S' ← ((ψ(x_1), y_1), ..., (ψ(x_m), y_m))
  a ← LeastSquares(S')
  return p(x) = ⟨a, ψ(x)⟩

LogisticRegression(S, steps, η):
  w ← 0 in R^d
  repeat steps vezes:
    g ← (1/m) Σ_i  −y_i · x_i · φ_sig(−y_i ⟨w, x_i⟩)
    w ← w − η · g
  return h(x) = φ_sig(⟨w, x⟩)
```

**LeastSquares** gasta tempo \(O(md^2)\) montando \(A\) (cada tabela tem \(d^2\) entradas) e \(O(md)\) montando \(\mathbf b\), depois \(O(d^3)\) resolvendo o sistema \(d \times d\) por eliminação de Gauss, ou calculando \(A^+\) a partir de uma decomposição em autovalores. No total, tempo \(O(md^2 + d^3)\) e espaço \(O(d^2)\), que não depende de \(m\), então dá para ir lendo os exemplos um a um.

**PolynomialRegression** acrescenta \(O(mn)\) para calcular as potências e depois roda os mínimos quadrados em dimensão \(n + 1\): \(O(mn^2 + n^3)\).

**LogisticRegression** custa \(O(md)\) por passo de gradiente e \(O(d)\) de espaço. Quantos passos são necessários, e como escolher o tamanho do passo \(\eta\), fica para mais adiante; o loop acima é só uma prévia.
:::

### Mão na massa

::: fold O arquivo inicial e quatro tarefas
```python
import math

XS, YS = [0, 1, 2, 3, 4, 5], [2, 10, 35, 70, 88, 95]
S10 = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
       ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
       ((2, 1), -1), ((1, 2), 1)]

def solve(A, b): ...
def least_squares(X, y): ...
def poly_features(x, n): ...
def mse(w, X, y): ...
def logistic_risk(w, S): ...
def logistic_grad(w, S): ...
def fit_logistic(S, steps=1000, eta=1.0): ...

if __name__ == "__main__":
    L1 = [(1, x) for x in XS]
    w1 = least_squares(L1, YS)
    assert [round(c, 3) for c in w1] == [-2.429, 20.971]
    P3 = [poly_features(x, 3) for x in XS]
    assert round(mse(least_squares(P3, YS), P3, YS), 2) == 2.86
    P5 = [poly_features(x, 5) for x in XS]
    assert mse(least_squares(P5, YS), P5, YS) < 1e-6
    twins = [(c, c) for c in (1, 2, 3)]
    assert least_squares(twins, [10, 35, 70]) is None
    zero = (0, 0, 0)
    assert abs(logistic_risk(zero, S10) - math.log(2)) < 1e-12
    w = fit_logistic(S10)
    assert round(logistic_risk(w, S10), 3) == 0.483
    assert max(abs(g) for g in logistic_grad(w, S10)) < 1e-6
```

1. `solve` é a eliminação de Gauss com troca de linhas (escolha o maior pivô); ela devolve `None` quando um pivô fica abaixo de `1e-9`. `least_squares` monta \(A\) e \(\mathbf b\) e chama `solve`.
2. `poly_features(x, n)` devolve \(\psi(x)\). O ajuste de grau 5 tem risco empírico praticamente 0. Preveja uma mensagem com seis “free” usando a reta, a cúbica e o polinômio de grau 5. Em qual você acredita, e como a lição 2 chama o comportamento do grau 5?
3. Estenda `least_squares` para devolver \(A^+ \mathbf b\) nos dados de `twins` em vez de `None`. Numa matriz \(2 \times 2\) simétrica, dá para achar os autovalores a partir do traço e do determinante.
4. `logistic_risk` e `logistic_grad` recebem `w` com o termo de viés primeiro e mensagens sem o 1. Rode `fit_logistic` nas oito mensagens da lição 9a, as oito primeiras de `S10`, com 100, 1.000 e 10.000 passos, e imprima \(\|\mathbf w\|\) e o risco a cada vez. O que está acontecendo, e por que isso não pode acontecer em `S10`?
:::

::: fold Confira os resultados das tarefas 2 a 4
**Tarefa 2.** A reta diz 123,4, a cúbica 66,3 e o polinômio de grau 5, 183,0. Nenhum dos três jamais viu uma mensagem assim. A reta e o grau 5 chegam a sair da faixa de uma porcentagem, e o comportamento do grau 5 é **overfitting**: histórico perfeito em \(S\) e nenhum motivo para confiar no polinômio em outro lugar.

**Tarefa 3.** Quando o determinante é 0 e o traço \(t = A_{11} + A_{22}\) não é, um autovalor é 0 e o outro é \(t\), e \(A^+ = A / t^2\). No caso das gêmeas, é \(A/784\), e \(A^+ \mathbf b = (10.357, 10.357)\).

**Tarefa 4.** O comprimento cresce, 5,45, 10,41 e 16,05, enquanto o risco cai, 0,045, 0,0059 e 0,0006. As oito mensagens são separáveis, então alongar os pesos de um separador sempre baixa a perda: não existe minimizador. Em `S10`, dois pares de mensagens carregam os dois rótulos. Aumentar os pesos prejudicaria uma mensagem de um par, a não ser que os dois pares ficassem na fronteira, e os únicos pesos que fazem isso, os múltiplos de \((3, -1, -1)\), erram C ou D, para qualquer lado que apontem.
:::

### Onde o pessoal escorrega

**“Um ponto plano pode ser só um buraco local.”** Em muitas perdas, pode. Na perda quadrática, não: num gradiente zero, todo passo soma uma média de quadrados, então todo ponto plano é um mínimo global.

**“O ajuste perfeito é o melhor ajuste.”** Um polinômio de grau 5 passa por quaisquer seis pontos com contagens diferentes, sejam quais forem os scores. É o truque do memorizador da lição 1.

**“Uma probabilidade logística de 0,71 quer dizer que 71% das mensagens assim são spam.”** Só se os dados seguirem mesmo o modelo logístico. O número é o que a hipótese ajustada diz. Se esse número bate com a frequência com que a coisa acontece (se a hipótese é **calibrada**) é outra pergunta.
