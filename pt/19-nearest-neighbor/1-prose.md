# O vizinho mais próximo

## Pergunte para o e-mail ao lado

A árvore que se explica deixou o pessoal do *compliance* feliz por exatamente um mês. Agora começam a chegar avisos de entrega de encomenda, metade de verdade e metade phishing. Faturas de fornecedor também, metade de verdade e metade golpe. Elas não batem com regra nenhuma que alguém tenha escrito, então vão descendo pela sua árvore, caem numa folha qualquer e ganham um rótulo por motivos que não têm nada a ver com elas.

Uma colega chega na sua mesa. “Pare de escrever regra”, ela diz. “Quando chega uma mensagem nova, você acha a mensagem rotulada mais parecida com ela e copia o rótulo. Sem classe, sem busca, sem treino.”

Parece simples demais para valer. E é o que você faria na mão: esta aqui se parece com aquelas, e aquelas eram spam.

A esta altura, toda mensagem da sala de correio é descrita por trinta números, os **scores** da equipe, cada um entre 0 e 1. Dois deles importam hoje. O **score de pagamento** diz o quanto a mensagem fala em pagar (0 para um convite para almoçar, perto de 1 para “quite hoje a fatura anexa”). O **score de remetente** diz o quanto o remetente é estranho (0 para a sua chefe, perto de 1 para um endereço que nunca ninguém viu). Os outros vinte e oito medem tudo o mais que a equipe conseguiu imaginar: proporção de links, contagem de palavras, a hora do envio.

A equipe tenta o truque duas vezes. Para os avisos de encomenda, o filtro compara as mensagens pelos dois scores que o painel de encomendas mostra, pagamento e remetente. Para as faturas, outra pessoa da engenharia compara pelos trinta, porque mais informação não atrapalha.

Um mês depois, o filtro de encomendas está errando em 14% das mensagens, e o de faturas, em 32%.

**Por que mais informação deixaria o filtro pior? E de quantos rótulos a gente precisa para prometer que copiar os vizinhos funciona?** Você vai responder às duas perguntas. Para isso bastam dois pontinhos e um punhado de caixinhas.

## Dois pontos num quadrado

Para copiar a mensagem mais parecida, é preciso dizer o quanto duas mensagens se parecem. Comece só com pagamento e remetente, e aí cada mensagem é um ponto num quadrado.

Uma fatura nova fica em pagamento 0,70 e remetente 0,70. Uma rotulada fica em 0,65 e 0,65. Elas diferem em 0,05 para o lado e 0,05 para cima, e uma régua posta entre os dois pontos marca cerca de 0,071. “Parecido” é só isso, a régua: **quanto mais curta a linha entre dois pontos, mais parecidas são as mensagens.** Vamos escrever \(\mathcal X = [0, 1]^d\) para o conjunto de todas as mensagens possíveis, todas as listas de \(d\) scores entre 0 e 1.

[[diagram:two-dots]]

Com trinta scores não dá para desenhar nada, mas a régua continua funcionando. Uma mensagem é uma lista de \(d\) scores, e a **distância euclidiana** entre duas mensagens \(x\) e \(x'\) (leia “x linha”) é

::: formula
\[ \part{rho}{\rho(x, x')} = \part{norm}{\|x - x'\|} = \part{root}{\sqrt{\textstyle \part{sum}{\sum_{i=1}^d} \part{square}{(\part{gap}{x_i - x'_i})^2}}}. \]

```python
import math

x, u = (0.70, 0.70), (0.65, 0.65)
total = <<sum|sum(<<square|(<<gap|a - b>>) ** 2>> for a, b in zip(x, u))>>
<<rho|rho>> = <<root|math.sqrt(total)>>
<<norm|length>> = math.dist(x, u)
print(round(total, 4), round(rho, 3), round(length, 3))
```

```text
0.005 0.071 0.071
```

- gap: \(x_i\) é o score número \(i\) da mensagem \(x\), e \(x'_i\) é o mesmo score da outra. Isto é o quanto as duas se afastam naquele score.
  Here: \(0.70 - 0.65 = 0.05\), nos dois scores.
- square: Elevar ao quadrado transforma toda diferença num tamanho, seja qual for o sinal.
  Here: \(0.0025\), duas vezes.
- sum: Some os quadrados para \(i = 1, 2, \dots, d\), um por score.
  Here: \(0.005\).
- root: A raiz quadrada desfaz o quadrado, então a resposta volta a ser medida em unidades de score.
  Here: \(\sqrt{0.005} \approx 0.071\).
- norm: As barras duplas são a **norma** da diferença, o comprimento dela. É um segundo nome para o mesmo número, e o `math.dist` do Python calcula isso.
  Here: `0.071`.
- rho: \(\rho\) (a letra grega rô) é o nome que damos à distância: entram duas mensagens e sai um número.
  Here: \(\rho(x, x') \approx 0.071\).
- all: O comprimento em linha reta que você mediria com uma régua entre os dois pontos.
  Here: `0.005 0.071 0.071`.
:::

Uma função como \(\rho\), que vai de um par de mensagens a uma distância, se chama **métrica**. Qualquer métrica serviria para o truque, e a gente vai usar a da régua.

## Um vizinho ou três?

Aqui estão oito faturas que os usuários rotularam, nos dois scores.

| mensagem | pagamento \(x_1\) | remetente \(x_2\) | rótulo |
|---|---|---|---|
| A | 0,90 | 0,80 | spam |
| B | 0,85 | 0,40 | spam |
| C | 0,70 | 0,90 | spam |
| D | 0,20 | 0,20 | ok |
| E | 0,30 | 0,70 | ok |
| F | 0,10 | 0,50 | ok |
| G | 0,65 | 0,65 | ok |
| H | 0,40 | 0,10 | ok |

Chega uma nova, a q3 (o q é de *query*, a mensagem que se está consultando), em (0,70; 0,70). A fatura rotulada mais próxima dela é a G, uma fatura de verdade, de um fornecedor que vocês usam, a só 0,071 de distância. A G diz ok.

::: guess
Agora chame para votar também a segunda e a terceira mais próximas, três ao todo. O que acontece com a q3?

- Continua ok, a G está muito mais perto: Está mais perto, sim, só que a G tem um voto só, como as outras.
+ Vira spam: Isso. As duas seguintes são a C (0,200) e a A (0,224), as duas spam. Dois votos ganham de um.
- A votação empata: Com três eleitores e dois rótulos, alguém sempre ganha.

---

Confie só na mensagem mais próxima e a q3 fica na caixa de entrada. Pergunte a três e ela é spam. Aqui estão seis faturas novas, cada uma com as três rotuladas mais próximas, a mais perto primeiro. O **1-NN** copia a primeira, o **3-NN** faz votação.

| nova | três mais próximas | 1-NN | 3-NN |
|---|---|---|---|
| q1 | B, A, G | spam | spam |
| q2 | D, F, H | ok | ok |
| q3 | G, C, A | ok | spam |
| q4 | H, D, B | ok | ok |
| q5 | B, H, G | spam | ok |
| q6 | E, C, G | ok | ok |

Olhe a q5, que vira para o outro lado. A mensagem mais próxima dela é spam, e a segunda e a terceira ganham no voto.
:::

O que você acabou de fazer tem nome. **A regra k-NN, abreviação de “k vizinhos mais próximos” (*k nearest neighbours*), dá a uma mensagem nova o rótulo da maioria entre as \(k\) mensagens rotuladas mais próximas dela.** Com \(k = 1\) é a **regra 1-NN**: copie a única mais próxima.

De quebra, a regra 1-NN recorta o quadrado inteiro em pedaços, um para cada mensagem rotulada. Todo ponto de um pedaço está mais perto daquela mensagem que de qualquer outra, então recebe o rótulo dela. O desenho se chama **tesselação de Voronoi**, e os pedaços são as **células**.

[[diagram:voronoi]]

::: talk
**Um Vizinho:** Achei a fatura mais próxima que existe, a 0,071. Por que eu ia perguntar para alguém mais longe?

**Muitos Vizinhos:** Porque a sua mais próxima pode ser aquele usuário que clicou em “ok” numa coisa que todo o resto chama de spam. Você repete o que essa única pessoa fez.

**Um Vizinho:** E você vai buscar vizinho lá longe. O seu terceiro vizinho está a mais do triplo da distância do meu primeiro, contando da q3.

**Muitos Vizinhos:** Está. Na q5, a fatura mais próxima dizia spam, e duas lá de longe ganharam no voto.

**Um Vizinho:** Então nenhum dos dois acerta em todo lugar?

**Muitos Vizinhos:** Isso. O meu resultado oscila menos, e o seu vizinho está mais perto. Quantos de nós consultar é um ajuste, e alguém tem que escolher o número.
:::

::: /guess

::: fold A regra por extenso: numerar os vizinhos, 1-NN, k-NN e números no lugar de rótulos
O **domínio** \(\mathcal X\) é o conjunto de todas as mensagens que podem chegar. Daqui em diante, \(\mathcal X = [0, 1]^d\), todas as listas de \(d\) scores entre 0 e 1, e \(\rho\) é a distância euclidiana. Uma métrica, em geral, é uma função \(\rho: \mathcal X \times \mathcal X \to \mathbb R\): recebe um par de mensagens e devolve um número. A **sequência de treino** é \(S = ((x_1, y_1), \dots, (x_m, y_m))\), ou seja, \(m\) mensagens \(x_i\) com os rótulos \(y_i\), em que o **conjunto de rótulos** \(\mathcal Y = \{0, 1\}\) tem 0 para ok e 1 para spam.

Para cada mensagem \(x\), sejam \(\pi_1(x), \dots, \pi_m(x)\) (a letra grega pi) os números \(1, \dots, m\) postos em ordem de distância até \(x\), o mais perto primeiro:

::: formula
\[ \part{here}{\rho(x, x_{\pi_i(x)})} \le \part{next}{\rho(x, x_{\pi_{i+1}(x)})} \quad \part{all}{\text{para todo } i < m}. \]

```python
import math

X = [(0.9, 0.8), (0.85, 0.4), (0.7, 0.9), (0.2, 0.2),
     (0.3, 0.7), (0.1, 0.5), (0.65, 0.65), (0.4, 0.1)]
x = (0.7, 0.7)
rho = lambda i: math.dist(x, X[i - 1])
pi = sorted(range(1, 9), key=lambda i: (rho(i), i))
print(pi)
print(<<all|all(<<here|rho(pi[i])>> <= <<next|rho(pi[i + 1])>> for i in range(7))>>)
```

```text
[7, 3, 1, 2, 5, 6, 8, 4]
True
```

- here: \(\pi_i(x)\) é uma posição na sequência de treino, o número da \(i\)-ésima mensagem mais próxima. Então \(x_{\pi_i(x)}\), um índice dentro de um índice, é essa mensagem.
  Here: para a q3, \(\pi_1 = 7\), que é a G, a 0,071 de distância.
- next: A mesma coisa para a que vem depois na lista.
  Here: \(\pi_2 = 3\), que é a C, a 0,200.
- all: Nenhuma mensagem da lista está mais longe de \(x\) que a seguinte.
  Here: `True`. A chave de ordenação `(rho(i), i)` é a regra de desempate: com distâncias exatamente iguais, o número menor vem primeiro, então a lista fica bem definida.
:::

Com as distâncias, as seis faturas novas ficam assim.

- q1 em (0,90; 0,55): B 0,158, A 0,250, G 0,269. O 1-NN diz spam e o 3-NN diz spam (2 de 3).
- q2 em (0,15; 0,30): D 0,112, F 0,206, H 0,320. O 1-NN diz ok e o 3-NN diz ok (0 de 3).
- q3 em (0,70; 0,70): G 0,071, C 0,200, A 0,224. O 1-NN diz ok e o 3-NN diz spam (2 de 3).
- q4 em (0,50; 0,30): H 0,224, D 0,316, B 0,364. O 1-NN diz ok e o 3-NN diz ok (1 de 3).
- q5 em (0,75; 0,20): B 0,224, H 0,364, G 0,461. O 1-NN diz spam e o 3-NN diz ok (1 de 3).
- q6 em (0,45; 0,85): E 0,212, C 0,255, G 0,283. O 1-NN diz ok e o 3-NN diz ok (1 de 3).

Os parênteses contam os votos para spam, e os números depois de cada letra são distâncias.

Então \(x_{\pi_1(x)}\) é o **vizinho mais próximo** de \(x\) em \(S\), e \(x_{\pi_1(x)}, \dots, x_{\pi_k(x)}\) são os \(k\) vizinhos mais próximos.

**A regra k-NN.** Fixe um número \(k\). Dado \(x \in \mathcal X\) (leia \(\in\) como “em”), consulte os rótulos \(\{y_{\pi_i(x)} : i \le k\}\) dos \(k\) vizinhos mais próximos e deixe a maioria ganhar. Com \(k\) ímpar não há empate na votação. Com \(k = 1\) é a regra 1-NN,

\[ h_S(x) = y_{\pi_1(x)}. \]
Tip: Para rotular uma mensagem nova, ache a mensagem rotulada mais próxima dela e dê a mesma resposta.

Aqui, \(h_S\) é a hipótese construída a partir de \(S\), e em palavras ela diz: **copie o rótulo da mensagem rotulada mais próxima.**

```python
import math

S = [((0.9, 0.8), 1), ((0.85, 0.4), 1), ((0.7, 0.9), 1),
     ((0.2, 0.2), 0), ((0.3, 0.7), 0), ((0.1, 0.5), 0),
     ((0.65, 0.65), 0), ((0.4, 0.1), 0)]
Q = [(0.9, 0.55), (0.15, 0.3), (0.7, 0.7),
     (0.5, 0.3), (0.75, 0.2), (0.45, 0.85)]

def knn(S, x, k):
    near = sorted(S, key=lambda z: math.dist(z[0], x))[:k]
    return int(sum(y for _, y in near) > k / 2)

print([knn(S, x, 1) for x in Q])
print([knn(S, x, 3) for x in Q])
```

Ele imprime `[1, 0, 0, 0, 1, 0]` e `[1, 0, 1, 0, 0, 0]`: as duas últimas colunas da tabela, com 1 para spam.

**Números no lugar de rótulos.** Se \(\mathcal Y = \mathbb R\), os números reais, digamos uma nota de spam que você quer prever, a resposta natural é a média dos vizinhos, \(h_S(x) = \frac1k \sum_{i=1}^k y_{\pi_i(x)}\): some os \(k\) valores e divida por \(k\). Se os três vizinhos da q1, B, A e G, trazem 1, 1 e 0, dá \(2/3\).

**A receita que você quiser.** Votar e tirar a média são duas escolhas de uma função \(\phi\) (a letra grega fi), \(\phi: (\mathcal X \times \mathcal Y)^k \to \mathcal Y\), que recebe \(k\) pares de mensagem e rótulo e devolve um rótulo. A regra k-NN com respeito a \(\phi\) é

::: formula
\[ \part{h}{h_S(x)} = \part{phi}{\phi}\big( \part{first}{(x_{\pi_1(x)}, y_{\pi_1(x)})}, \dots, \part{last}{(x_{\pi_k(x)}, y_{\pi_k(x)})} \big). \]

```python
import math

S = [((0.9, 0.8), 1), ((0.85, 0.4), 1), ((0.7, 0.9), 1),
     ((0.2, 0.2), 0), ((0.3, 0.7), 0), ((0.1, 0.5), 0),
     ((0.65, 0.65), 0), ((0.4, 0.1), 0)]
x, k = (0.9, 0.55), 3
near = sorted(S, key=lambda z: math.dist(z[0], x))[:k]
mean = lambda pairs: sum(y for _, y in pairs) / len(pairs)
vote = lambda pairs: int(mean(pairs) > 1 / 2)
for <<phi|phi>> in (vote, mean):
    print(<<first|near[0][1]>>, <<last|near[-1][1]>>, round(<<h|phi(near)>>, 3))
```

```text
1 0 1
1 0 0.667
```

- first: O exemplo mais próximo, como par: a mensagem e o rótulo dela. O programa imprime só o rótulo.
  Here: B, spam.
- last: O \(k\)-ésimo mais próximo, também com o rótulo. Os pontinhos estão no lugar dos que ficam no meio.
  Here: com \(k = 3\), o terceiro é a G, ok.
- phi: A receita fixa que lê os \(k\) pares.
  Here: primeiro uma votação por maioria, depois uma média simples.
- h: O que o filtro responde em \(x\).
  Here: 1 pelo voto, \(0.667\) pela média.
- all: Ache os \(k\) exemplos rotulados mais próximos e deixe uma receita fixa transformar esses exemplos numa previsão.
  Here: os mesmos três vizinhos, duas respostas.
:::

Uma média ponderada, com pesos que dependem da distância de cada vizinho, é uma terceira escolha de \(\phi\).

**A nota de um filtro.** No resto da lição, os rótulos são 0 e 1, e um rótulo errado custa 1. É a **perda 0-1**, \(\ell(h, (x, y)) = \mathbb 1[h(x) \neq y]\), em que a **indicadora** \(\mathbb 1[\cdot]\) vale 1 quando a afirmação lá dentro é verdadeira e 0 quando é falsa. Se a q3 for mesmo spam, o “ok” do 1-NN custa 1 e o “spam” do 3-NN custa 0.
:::

## Ainda é uma aposta

Acabou de acontecer uma coisa estranha. Quase todo aprendiz (o programa que aprende com os exemplos) até aqui começava fixando uma classe de hipóteses, as regras que ele podia devolver, e depois fazia uma busca nela. Este não buscou nada. Ele guarda as mensagens rotuladas e vai consultar quando perguntam.

Isso devia deixar você com um pé atrás. O memorizador da [lição 1](../../01-learning-needs-a-bias/3-page/3-page.html) também guardava tudo e consultava, e não aprendeu nada. E a [lição 5](../../05-no-free-lunch/3-page/3-page.html) mostrou que um aprendiz sem premissa nenhuma tem sempre algum mundo em que falha.

A diferença é uma palavra: *perto*. O memorizador só conhece as mensagens exatamente iguais às que viu, e diz ok para todo o resto. O vizinho mais próximo pega emprestada a resposta de uma mensagem quase igual, do mesmo jeito que o rato da lição 1 recusa uma comida nova porque o gosto lembra o da comida que o deixou doente. Esse empréstimo é uma aposta: **mensagens próximas têm quase a mesma chance de ser spam.** O viés não sumiu. Ele saiu da classe e se mudou para a distância. Se você medir a distância nas coisas erradas, aposta errado.

## Trinta scores, filtro pior

Hora de ver o que deu errado com as faturas. Aqui vai o segredo por trás do e-mail, que você, ao contrário do filtro, pode saber.

Cada um dos trinta scores de uma mensagem é sorteado entre 0 e 1, com todos os valores igualmente prováveis, cada score independente dos outros. E os usuários não concordam entre si: mostre uma fatura a dez pessoas e talvez sete cliquem em “spam”. Chame de \(\eta(x)\), com a letra grega eta, a chance de a mensagem \(x\) ser rotulada como spam:

\[ \eta(x) = \mathbb P[y = 1 \mid x], \]

leia “a probabilidade de o rótulo ser spam, dada a mensagem”. Neste mundo, ela depende só do score de pagamento \(x_1\) e do score de remetente \(x_2\):

::: formula
\[ \part{eta}{\eta(x)} = \part{cap}{\min\{1, \part{floor}{\max\{0,\; \part{raw}{2x_1 + 2x_2 - 1.5}\}}\}}. \]

- raw: Um número que cresce com os dois scores. Ele pode ficar abaixo de 0 ou passar de 1, coisa que probabilidade nenhuma pode.
  Here: \(1.2 + 1.0 - 1.5 = 0.7\). Em (0,2; 0,3) ele dá \(-0.5\), e em (0,9; 0,8) dá \(1.9\).
- floor: Fique com o maior entre 0 e esse número, então tudo o que é negativo vira 0.
  Here: \(0.7\) continua, \(-0.5\) vira 0.
- cap: Fique com o menor entre 1 e isso, então tudo o que passa de 1 vira 1. As duas coisas juntas **truncam** o número em \([0, 1]\).
  Here: \(1.9\) vira 1.
- eta: A chance de os usuários chamarem esta mensagem de spam.
  Here: \(\eta = 0.7\).
- all: A chance de spam sobe em linha reta com os dois scores, presa entre 0 e 1.
  Here: 0,7.
:::

Então scores baixos de pagamento e remetente (\(x_1 + x_2 \le 0.75\)) são sempre ok, scores altos (\(x_1 + x_2 \ge 1.25\)) são sempre spam, e no meio fica uma faixa em que os usuários discordam. Os outros vinte e oito scores não dizem nada sobre spam. Absolutamente nada.

Os avisos de encomenda e as faturas vivem nesse mesmo mundo. O time de encomendas e o de faturas tinham o mesmo tipo de e-mail e a mesma regra. A única diferença foi quais números entraram na régua.

::: guess
Com os trinta scores e 1.000 faturas rotuladas, a que distância fica o vizinho mais próximo de uma fatura nova, comparado com uma fatura rotulada tirada ao acaso?

- A cerca de um centésimo da distância: É o que mil mensagens dão quando há um ou dois scores só: um trinta avos, ou menos. Trinta scores é outro planeta.
- A cerca de um décimo: Ainda na esperança de que “mais próximo” queira dizer “perto”. Conte em quantas direções dá para ser diferente.
+ A cerca de dois terços: Isso. O mais próximo quase não está mais perto que um qualquer.

---

Com trinta scores, o vizinho mais próximo fica a cerca de 1,47, e uma fatura rotulada qualquer, a cerca de 2,22. “Mais próximo” quase deixou de querer dizer alguma coisa.

O motivo é este. Para dois scores sorteados, o quadrado da diferença é em média \(1/6\). Os dois scores que importam somam cerca de \(2/6\) à distância ao quadrado, e os vinte e oito que não importam somam cerca de \(28/6\). O vizinho mais próximo é escolhido principalmente pelo ruído.
:::

::: /guess

Sua vez. O laboratório pede uma aposta e depois entrega o controle: quantos scores entram na régua.

[[lab]]

## Perto tem que querer dizer parecido

Tirar o ruído funciona, e foi você quem mediu. Só que uma medição vale para um lote de e-mail, e a chefe vai pedir uma promessa. Para provar qualquer coisa, “mensagens próximas têm rótulos parecidos” precisa virar uma frase com números.

Pegue a fatura em (0,6; 0,5), que 70% dos usuários chamam de spam, e dê um empurrãozinho até (0,62; 0,52). A régua diz que você andou cerca de 0,028. A chance de spam foi de 0,70 para 0,78, uma mudança de 0,08. Isso é cerca de 2,83 vezes a distância, e neste mundo nunca passa disso. Mensagens próximas têm chances próximas de ser spam, a uma taxa de câmbio fixa.

**Definição (c-Lipschitz).** Uma função \(\eta: \mathcal X \to [0, 1]\) é **c-Lipschitz**, para uma constante \(c > 0\), se, para todas as mensagens \(x, x' \in \mathcal X\),

::: formula
\[ \part{change}{|\eta(x) - \eta(x')|} \le \part{c}{c}\, \part{dist}{\|x - x'\|}. \]

- change: O quanto a chance de spam difere entre as duas mensagens. As barras simples são o valor absoluto: o tamanho de uma mudança, sem olhar o sinal.
  Here: \(|0.70 - 0.78| = 0.08\).
- dist: A distância entre as duas mensagens.
  Here: cerca de 0,028.
- c: A taxa de câmbio. Com um \(c\) pequeno, a chance de spam muda devagar de uma mensagem para outra. Com um \(c\) grande, uma mudança minúscula nos scores pode virar o jogo.
  Here: \(c = 2\sqrt 2 \approx 2.83\).
- all: Ande uma distância \(r\) e a chance de spam muda no máximo \(c \cdot r\).
  Here: um empurrãozinho na diagonal gasta a cota inteira, \(0.08\) de \(0.08\).
:::

Isso é uma propriedade do mundo, não uma coisa que você escolhe. (A [lição 12a](../../12a-convexity/3-page/3-page.html) usou a mesma palavra para perdas.)

[[diagram:lipschitz]]

::: fold Por que o c deste mundo é 2√2, com uma conferência na força bruta
Antes de truncar, \(2x_1 + 2x_2 - 1.5\) muda em \(2(x'_1 - x_1) + 2(x'_2 - x_2)\). A **desigualdade de Cauchy–Schwarz** diz que uma soma de produtos \(a_1 b_1 + a_2 b_2\) é, em tamanho, no máximo o comprimento de \(a\) vezes o comprimento de \(b\). Então a mudança é no máximo \(\|(2, 2)\| \cdot \|x' - x\| = 2\sqrt 2\, \|x' - x\|\). Truncar nunca afasta dois números mais do que já estavam, então a cota se mantém. Os scores de ruído nem entram em \(\eta\), então a mesma constante serve com trinta scores.

```python
import math, random

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

rng, worst = random.Random(0), 0.0
nudge = lambda t: t + rng.uniform(-0.01, 0.01)
for _ in range(200_000):
    x = (rng.random(), rng.random())
    u = (nudge(x[0]), nudge(x[1]))
    if math.dist(x, u) > 0:
        worst = max(worst, abs(eta(x) - eta(u)) / math.dist(x, u))
print(round(worst, 3), round(2 * math.sqrt(2), 3))
```

Ele imprime `2.828 2.828`: a pior razão encontrada é a própria constante, alcançada andando na diagonal dentro da faixa.
:::

Mais um número. Quando os usuários discordam, não há filtro que acerte tudo. Numa fatura com \(\eta = 0.7\), dizer spam erra 30% das vezes, e dizer ok erra 70%. Então o melhor que dá para fazer ali é dizer spam e aceitar errar 30% das vezes. A [lição 3](../../03-a-formal-learning-model/3-page/3-page.html) chamou o filtro que sempre escolhe o rótulo mais provável (spam quando \(\eta \ge 1/2\)) de **preditor ótimo de Bayes** \(f_{\mathcal D}\), em que \(\mathcal D\) é a distribuição que diz com que frequência cada mensagem chega com cada rótulo. O erro dele é o **risco de Bayes**, o piso embaixo de qualquer filtro:

::: formula
\[ \part{risk}{L_{\mathcal D}(f_{\mathcal D})} = \part{avg}{\mathbb E_{\part{draw}{x \sim \mathcal D_x}}} \part{best}{\big[ \min\{\part{junk}{\eta(x)}, \part{keep}{1 - \eta(x)}\} \big]}. \]

- junk: Quantas vezes “ok” está errado nesta mensagem.
  Here: \(0.7\).
- keep: Quantas vezes “spam” está errado nela.
  Here: \(0.3\).
- best: O menor dos dois: o erro da melhor escolha ali.
  Here: \(0.3\).
- draw: \(x \sim \mathcal D_x\) se lê “\(x\) é sorteado de \(\mathcal D_x\)”, a distribuição só das mensagens: chega uma mensagem nova. Aqui todos os scores são igualmente prováveis, então uma grade fina de mensagens faz o papel do sorteio.
  Here: \(400 \times 400\) mensagens.
- avg: \(\mathbb E\), a **esperança**, é a média sobre essa mensagem aleatória.
  Here: uma média simples na grade.
- risk: O risco de Bayes. \(L_{\mathcal D}(h)\) é o **risco verdadeiro** de um filtro \(h\), a chance de ele errar o rótulo de um exemplo novo.
  Here: \(11/96 \approx 0.115\).
- all: O erro que ninguém consegue evitar, na média de todas as mensagens.
  Here: `0.1146`.
:::

## Uma promessa em quatro passos

Esta é a parte mais difícil. Encare primeiro as moedas e depois as caixas. As provas estão em dois blocos dobrados, e na primeira leitura dá para pular os dois.

Uma coisa antes de começar. O filtro depende de quais faturas calharam de ser rotuladas. Então a promessa é sobre a média: sorteie os mil rótulos de novo e de novo e pergunte com que frequência o filtro erra.

### 1. Até um gêmeo perfeito é uma moeda

Uma mensagem nova é spam com chance \(p = 0.7\). O rótulo dela é o clique de um usuário: uma moeda. Agora dê ao filtro a maior sorte que existe, um vizinho rotulado que é um **gêmeo perfeito**, também spam com chance 0,7. O rótulo do gêmeo é outro clique, outra moeda. O filtro erra quando as duas moedas saem diferentes: spam e depois ok, ou ok e depois spam, \(2 \times 0.7 \times 0.3 = 0.42\).

O melhor filtro possível diz spam e erra 0,3 das vezes. Então o gêmeo custa 0,42, menos que \(2 \times 0.3\). Isso vale para qualquer \(p\), porque \(2p(1-p)\) nunca passa do dobro do menor entre \(p\) e \(1-p\). **Copiar um gêmeo perfeito custa no máximo o dobro do melhor.**

### 2. O seu vizinho não é um gêmeo

O vizinho de verdade é uma mensagem um pouco diferente, spam com chance \(q = 0.6\).

::: guess
Duas moedas independentes: a primeira diz spam com probabilidade 0,7, a segunda, com probabilidade 0,6. Com que frequência elas discordam?

- 0,10: Essa é a distância entre as chances das duas. Mesmo duas moedas com a mesma chance discordam bastante.
- 0,42: Essa é a do gêmeo, com as duas chances em 0,7. Este vizinho é um pouco diferente.
+ 0,46: Isso. Spam e depois ok dá \(0.7 \times 0.4 = 0.28\), ok e depois spam dá \(0.3 \times 0.6 = 0.18\).

---

\(0.28 + 0.18 = 0.46\). São os 0,42 do gêmeo, mais 0,04 por não ser um gêmeo.
:::

::: formula
\[ \begin{aligned} \part{differ}{\mathbb P[y \neq y']} &= \part{one}{q(1 - p)} + \part{two}{(1 - q)p} \\ &= \part{same}{2p(1 - p)} + \part{gap}{(p - q)(2p - 1)}. \end{aligned} \]

```python
p, q = 0.7, 0.6
<<one|one = q * (1 - p)>>
<<two|two = (1 - q) * p>>
<<differ|differ = one + two>>
<<same|same = 2 * p * (1 - p)>>
<<gap|gap = (p - q) * (2 * p - 1)>>
print(round(differ, 2), round(same, 2), round(gap, 2))
```

```text
0.46 0.42 0.04
```

- one: \(y'\), o rótulo do vizinho, é spam enquanto \(y\), o rótulo da mensagem nova, é ok.
  Here: \(0.6 \times 0.3 = 0.18\).
- two: O contrário.
  Here: \(0.4 \times 0.7 = 0.28\).
- differ: \(\mathbb P[y \neq y']\), a chance de as duas moedas discordarem, que é quando o filtro erra.
  Here: \(0.46\).
- same: O que você pagaria se a moeda do vizinho fosse igualzinha à sua, \(q = p\). Até um gêmeo perfeito é uma moeda.
  Here: \(2 \times 0.7 \times 0.3 = 0.42\).
- gap: A multa por o vizinho ser uma mensagem diferente. Como \(2p - 1\) fica entre \(-1\) e 1, ela nunca é maior que a diferença \(|p - q|\).
  Here: \(0.1 \times 0.4 = 0.04\), menos que \(0.1\).
- all: Duas moedas discordam tanto quanto dois gêmeos discordariam, mais uma correção pelo quanto elas são diferentes.
  Here: \(0.46 = 0.42 + 0.04\).
:::

Os 0,04 a mais nunca passam da diferença entre as chances das duas moedas, aqui 0,1. E Lipschitz diz que essa diferença é no máximo \(c\) vezes a distância entre as duas mensagens. **Não ser um gêmeo custa no máximo \(c\) vezes a distância.**

Então, na média, o erro é no máximo o dobro do melhor, mais \(c\) vezes a distância até o vizinho mais próximo. Só falta mostrar que a distância fica pequena.

::: /guess

::: fold Os passos 1 e 2 completos: o lema, a prova e uma simulação
**Lema (o erro pela distância).** Sejam \(\mathcal X = [0, 1]^d\), \(\mathcal Y = \{0, 1\}\) e \(\mathcal D\) uma distribuição sobre \(\mathcal X \times \mathcal Y\) cuja probabilidade condicional de spam \(\eta\) é c-Lipschitz. Sejam \(S \sim \mathcal D^m\) e \(h_S\) a regra 1-NN em \(S\). Então

::: formula
\[ \begin{aligned} &\part{risk}{\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(h_S)]} \\ &\quad \le \part{bayes}{2\, L_{\mathcal D}(f_{\mathcal D})} \\ &\qquad + \part{c}{c}\, \part{dist}{\mathbb E_{S, x}\big[ \|x - x_{\pi_1(x)}\| \big]}. \end{aligned} \]

```python
import math, random

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))
def point(rng):
    return (rng.random(), rng.random())

rng, m, runs = random.Random(2), 1000, 2000
err = dist = 0.0
for _ in range(runs):
    S = [point(rng) for _ in range(m)]
    x = point(rng)
    nn = min(S, key=lambda s: math.dist(s, x))
    p, q = eta(x), eta(nn)
    err += q * (1 - p) + (1 - q) * p
    <<dist|dist += math.dist(x, nn)>>
<<c|c = 2 * math.sqrt(2)>>
<<bayes|twice = 2 * 11 / 96>>
print(round(<<risk|err / runs>>, 3), round(twice + c * dist / runs, 3))
```

```text
0.152 0.275
```

- dist: Aqui, \(S \sim \mathcal D^m\) e \(x \sim \mathcal D_x\) são os dois aleatórios. É a distância de uma mensagem nova \(x\) até o vizinho mais próximo \(x_{\pi_1(x)}\), na média das duas coisas aleatórias ao mesmo tempo, a sequência de treino e a mensagem.
  Here: cerca de 0,016 com mil rótulos em dois scores.
- c: A constante de Lipschitz, que transforma distância em mudança de chance.
  Here: \(2\sqrt 2\).
- bayes: O dobro do risco de Bayes. É o preço de copiar uma moeda.
  Here: \(2 \times 11/96 \approx 0.229\).
- risk: O risco verdadeiro médio do filtro 1-NN. O programa não joga as moedas, ele soma a chance de elas discordarem.
  Here: cerca de 0,152.
- all: O risco médio é no máximo o dobro do erro inevitável, mais \(c\) vezes a distância média até o vizinho mais próximo.
  Here: \(0.152 \le 0.275\).
:::

*Prova.* São cinco passos.

::: steps
**O risco médio é uma probabilidade só.** Para um \(S\) fixo, \(L_{\mathcal D}(h_S) = \mathbb P_{(x, y) \sim \mathcal D}[h_S(x) \neq y]\), uma probabilidade sobre um exemplo novo, sorteado independentemente de \(S\). Então \(\mathbb E_S[L_{\mathcal D}(h_S)]\) é a chance de, sorteando \(S\) e \((x, y)\), o rótulo \(y\) ser diferente de \(y_{\pi_1(x)}\).
Why: tirar a média de uma probabilidade condicional sobre aquilo em que ela está condicionada dá a probabilidade conjunta (é a lei da esperança total, aplicada à indicadora \(\mathbb 1[h_S(x) \neq y]\)).

**Primeiro as mensagens, depois os rótulos.** Sortear \((x_i, y_i)\) de \(\mathcal D\) é o mesmo que sortear \(x_i \sim \mathcal D_x\) e depois \(y_i\) com \(\mathbb P[y_i = 1 \mid x_i] = \eta(x_i)\). Então sorteie primeiro as mensagens \(x_1, \dots, x_m\) e a nova, \(x\). Isso já decide quem é o vizinho mais próximo, que chamamos de \(x' = x_{\pi_1(x)}\). Depois sorteie os rótulos.
Why: \(\pi_1(x)\) depende só de distâncias, nunca de rótulos.

**Duas moedas independentes.** Dadas todas as mensagens, \(y\) é 1 com probabilidade \(\eta(x)\), o rótulo \(y'\) do vizinho é 1 com probabilidade \(\eta(x')\), e os dois são independentes. Então \(\mathbb E_S[L_{\mathcal D}(h_S)] = \mathbb E_{x_1, \dots, x_m, x}\big[\mathbb P_{y \sim \eta(x),\, y' \sim \eta(x')}[y \neq y']\big]\), em que \(y \sim p\) quer dizer um rótulo que é 1 com probabilidade \(p\) e 0 caso contrário. O \(\mathbb P\) de dentro joga as duas moedas com as mensagens fixas, e o \(\mathbb E\) de fora tira a média sobre as mensagens.
Why: os \(m + 1\) exemplos são independentes, então cada rótulo depende só da própria mensagem.

**Lipschitz limita a multa.** Escreva \(p = \eta(x)\), \(q = \eta(x')\), e ponha \(q = p - (p - q)\) no primeiro termo e \(1 - q = (1 - p) + (p - q)\) no segundo: \(q(1-p) + (1-q)p = p(1-p) - (p - q)(1 - p) + (1 - p)p + (p - q)p = 2p(1-p) + (p - q)(2p - 1)\). Como \(|2p - 1| \le 1\) e \(|p - q| \le c\|x - x'\|\), isso dá \(\mathbb P[y \neq y'] \le 2\eta(x)(1 - \eta(x)) + c\,\|x - x'\|\).
Why: \(0 \le p \le 1\), e \(\eta\) é c-Lipschitz.

**Compare com o risco de Bayes.** Tirando a média da última linha e usando a linearidade da esperança (a média de uma soma é a soma das médias), \(\mathbb E_S[L_{\mathcal D}(h_S)] \le \mathbb E_x[2\eta(x)(1 - \eta(x))] + c\, \mathbb E_{S, x}[\|x - x_{\pi_1(x)}\|]\). Depois, para todo \(p \in [0, 1]\), \(p(1 - p) \le \min\{p, 1 - p\}\), então o primeiro termo é no máximo \(2 L_{\mathcal D}(f_{\mathcal D})\). \(\blacksquare\)
Why: \(p(1-p)\) é \(\min\{p, 1-p\}\) vezes \(\max\{p, 1-p\}\), e o max é no máximo 1.
:::

De onde vem a folga entre 0,152 e 0,275? Tire a média de \(2\eta(1-\eta)\) e de \(2\min\{\eta, 1-\eta\}\) na grade:

```python
def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

n = 400
grid = [((i + 0.5) / n, (j + 0.5) / n)
        for i in range(n) for j in range(n)]
coin = [2 * eta(x) * (1 - eta(x)) for x in grid]
bayes = [2 * min(eta(x), 1 - eta(x)) for x in grid]
print(round(sum(coin) / len(coin), 3),
      round(sum(bayes) / len(bayes), 3))
```

Ele imprime `0.151 0.229`. Então o filtro 1-NN paga de fato cerca de \(2\eta(1-\eta)\) por mensagem: o 0,152 de cima é quase o 0,151 de um gêmeo perfeito. No caminho até 0,275, a prova entrega duas coisas de graça. Ela cobra \(c\) vezes a distância, cerca de 0,046, onde o vizinho não ser um gêmeo custou na verdade cerca de 0,001. E troca 0,151 por 0,229, o dobro do risco de Bayes. A segunda perda é a maior.

Um sinal trocado na álgebra afundaria o argumento inteiro, então aqui está ela conferida numa grade de \(p\) e \(q\):

```python
grid = [i / 100 for i in range(101)]
gap = 0.0
for p in grid:
    for q in grid:
        differ = q * (1 - p) + (1 - q) * p
        split = 2 * p * (1 - p) + (p - q) * (2 * p - 1)
        gap = max(gap, abs(differ - split))
        assert differ <= 2 * p * (1 - p) + abs(p - q) + 1e-12
    assert min(p, 1 - p) >= p * (1 - p)
print(gap < 1e-12)
```

Ele imprime `True`: a identidade vale nos 10.201 pares, e nenhuma das duas desigualdades falha.
:::

### 3. As caixas seguram o vizinho por perto

Pique o quadrado numa grade 5 por 5: são 25 caixas de lado 0,2. Se a mensagem nova cai numa caixa que tem uma rotulada, o vizinho mais próximo está no máximo a uma diagonal de caixa, cerca de 0,283. A nossa q3, em (0,70; 0,70), divide a caixa com a G.

Se ela cai numa caixa sem ninguém, aí não dá para garantir mais nada: o vizinho pode estar tão longe quanto a diagonal do quadrado inteiro, cerca de 1,414.

[[diagram:boxes]]

### 4. Caixa pequena é pertinho, e muitas vezes vazia

E com que frequência a sua caixa está vazia? Tem um jeito bonito de contar. Sorteie 1.001 mensagens em vez de 1.000 e escolha uma delas ao acaso para fazer o papel da nova. A caixa dela não tem mensagem rotulada exatamente quando ela está **sozinha** na caixa. Com 25 caixas, no máximo 25 mensagens podem estar sozinhas, uma por caixa. Então a chance é no máximo \(25/1001\), cerca de 2,5%. Com \(r\) caixas e \(m\) rótulos, é no máximo \(r/(m+1)\).

Agora some os dois casos: uma diagonal de caixa, mais 1,414 vezes a chance de caixa vazia. Com 1.000 rótulos:

| lado da caixa | diagonal | pelas caixas vazias | distância média, no máximo |
|---|---|---|---|
| 0,5 | 0,71 | 0,01 | 0,72 |
| 0,1 | 0,14 | 0,14 | 0,28 |
| 0,05 | 0,07 | 0,57 | 0,64 |

Com caixas grandes demais, o vizinho pode estar longe mesmo dentro da própria caixa. Com caixas pequenas demais, é buraco para todo lado. **Existe um tamanho ótimo no meio.** Com mais rótulos, dá para usar caixas menores. Mais scores jogam contra: cortar o lado pela metade dá \(2^d\) vezes mais caixas. Escolhendo bem o lado, em \([0,1]^d\) a distância média é no máximo \(4\sqrt d\, m^{-1/(d+1)}\).

::: fold Os passos 3 e 4 completos: a cota da distância e um lema mais afiado da massa não vista
**A contagem, exata.** Entregue cada ponto de fronteira a uma caixa só, para que as \(r\) caixas não se sobreponham. Sorteie \(m + 1\) mensagens de \(\mathcal D_x\), de forma independente, e escolha uma ao acaso para ser a nova, \(x\); as outras \(m\) são as mensagens de treino. É o mesmo experimento de antes. A caixa de \(x\) não tem mensagem de treino exatamente quando \(x\) está sozinha nela entre todas as \(m + 1\). Cada caixa guarda no máximo uma mensagem solitária, então no máximo \(r\) das \(m + 1\) são solitárias, e a chance de a sorteada ser uma delas é no máximo \(r/(m+1)\). Essa chance é a massa não vista esperada. Sem cálculo nenhum.

Olhando mais de perto, sai um teto ainda menor, com o produto \(me\) no lugar de \(m + 1\).

**Lema (massa não vista).** Sejam \(C_1, \dots, C_r\) subconjuntos de um domínio \(\mathcal X\), e seja \(S\) uma sequência de \(m\) pontos sorteados i.i.d. (de forma independente, cada um da mesma distribuição) de uma distribuição \(\mathcal D\) sobre \(\mathcal X\). Então

::: formula
\[ \part{exp}{\mathbb E_{S \sim \mathcal D^m}}\Big[ \part{sum}{\sum}_{\part{missed}{i \,:\, C_i \cap S = \emptyset}} \part{prob}{\mathbb P[C_i]} \Big] \le \part{bound}{\frac{r}{me}}. \]

```python
import math, random

r, m = 25, 40
<<prob|P = [1 / 40] * 10 + [0.05] * 15>>
rng, runs, total = random.Random(3), 20_000, 0.0
for _ in range(runs):
    hit = set(rng.choices(range(r), weights=P, k=m))
    <<sum|total += sum(p for i, p in enumerate(P) <<missed|if i not in hit>>)>>
<<exp|average = total / runs>>
exact = sum(p * (1 - p) ** m for p in P)
<<bound|limit = r / (m * math.e)>>
print(round(average, 3), round(exact, 3), round(limit, 3))
```

```text
0.187 0.187 0.23
```

- prob: \(\mathbb P[C_i]\) é a chance de um ponto sorteado cair no conjunto \(C_i\).
  Here: dez conjuntos com \(1/40\) e quinze com 0,05, somando 1.
- missed: \(C_i \cap S\) são os pontos de \(S\) que estão dentro de \(C_i\) (leia \(\cap\) como “e também em”), e \(\emptyset\) é o conjunto vazio. Então isto escolhe os conjuntos em que nenhum dos \(m\) pontos caiu.
  Here: os índices que não estão em `hit`.
- sum: Some as probabilidades deles. Essa é a **massa não vista**.
  Here: um número por sorteio de \(S\).
- exp: Tire a média sobre o sorteio de \(S\).
  Here: em 20.000 sorteios, 0,187, o mesmo que o valor exato \(\sum_i \mathbb P[C_i](1 - \mathbb P[C_i])^m\).
- bound: O teto: o número de conjuntos sobre \(m\) vezes \(e\).
  Here: \(25 / (40e) \approx 0.23\).
- all: Na média, os conjuntos que uma amostra aleatória não toca carregam no máximo \(r/(me)\) da probabilidade.
  Here: \(0.187 \le 0.23\).
:::

*Prova.*

::: steps
**Um conjunto de cada vez.** A massa não vista é \(\sum_{i=1}^r \mathbb P[C_i] \cdot \mathbb 1[C_i \cap S = \emptyset]\), então a esperança dela é \(\sum_{i=1}^r \mathbb P[C_i] \cdot \mathbb P_S[C_i \cap S = \emptyset]\).
Why: os números \(\mathbb P[C_i]\) são fixos, e a esperança é linear.

**A chance de passar batido.** Um ponto sozinho não cai em \(C_i\) com probabilidade \(1 - \mathbb P[C_i]\), então os \(m\) não caem com probabilidade \((1 - \mathbb P[C_i])^m \le e^{-\mathbb P[C_i]\, m}\). Para um conjunto de probabilidade \(1/40\) e 40 pontos, dá \((39/40)^{40} \approx 0.363 \le e^{-1} \approx 0.368\).
Why: os pontos são independentes, e \(1 - a \le e^{-a}\) para todo real \(a\) (\(e^{-a}\) é convexa e \(1 - a\) é a reta tangente dela em 0).

**O pior tamanho de conjunto.** Então cada termo é no máximo \(a e^{-ma}\), com \(a = \mathbb P[C_i]\). O maior valor disso está em \(a = 1/m\), onde vale \(\frac{1}{me}\). São \(r\) termos. \(\blacksquare\)
Why: a derivada é \(e^{-ma}(1 - ma)\), positiva para \(a < 1/m\) e negativa depois. Uma grade de valores de \(a\) concorda: com \(m = 40\), o maior \(a e^{-40a}\) é \(1/(40e) \approx 0.0092\).
:::

Agora, as caixas. Escolha um número inteiro \(T\) e faça \(\varepsilon = 1/T\). Corte cada um dos \(d\) eixos de \([0, 1]^d\) em \(T\) fatias e pegue todas as combinações. Com \([T]\) para a lista \(1, \dots, T\), o conjunto \([T]^d\) reúne todas as listas de \(d\) números desses, e cada lista \(\alpha = (\alpha_1, \dots, \alpha_d) \in [T]^d\) (a letra grega alfa) dá nome a uma caixa:

::: formula
\[ \part{box}{C_\alpha} = \{ x : \part{every}{x_j} \in [\part{left}{(\alpha_j - 1)/T},\; \part{right}{\alpha_j/T}] \part{all}{\text{ para todo } j} \}. \]

```python
import math

T, x = 5, (0.65, 0.65)
<<box|alpha>> = tuple(max(1, math.ceil(t * T)) for t in x)
inside = <<all|all(<<left|(a - 1) / T>> <= <<every|xj>> <= <<right|a / T>>
             for xj, a in zip(x, alpha))>>
print(alpha, inside, T ** 2, round(math.sqrt(2) / T, 3))
```

```text
(4, 4) True 25 0.283
```

- every: \(x_j\) é o score \(j\) da mensagem.
  Here: a G tem 0,65 nos dois.
- left: A borda esquerda da fatia número \(\alpha_j\).
  Here: \(3/5 = 0.6\).
- right: A borda direita.
  Here: \(4/5 = 0.8\).
- all: Cada score tem que cair na sua própria fatia.
  Here: os dois scores da G caem, então `True`.
- box: A caixa guarda toda mensagem que passa. São \(r = T^d\) caixas, cobrindo o cubo inteiro.
  Here: \(\alpha = (4, 4)\), uma das 25 caixas, a mesma em que está a q3.
:::

Dois pontos da mesma caixa diferem no máximo em \(\varepsilon\) em cada score, então ficam no máximo a \(\sqrt{d\varepsilon^2} = \sqrt d\,\varepsilon\) um do outro, uma diagonal de caixa. Dois pontos quaisquer do cubo ficam no máximo a \(\sqrt d\).

**Para um \(S\) fixo.** Sorteie um \(x\) novo. Se uma caixa que contém \(x\) também guarda uma mensagem de treino, o vizinho mais próximo está a no máximo \(\sqrt d\,\varepsilon\). Se não, \(x\) está na união das caixas não vistas, e mesmo assim o vizinho está a no máximo \(\sqrt d\). Então

::: formula
\[ \part{dist}{\mathbb E_x\big[\|x - x_{\pi_1(x)}\|\big]} \le \part{near}{\sqrt d\, \varepsilon} + \part{far}{\sqrt d} \sum_{\part{missed}{i : C_i \cap S = \emptyset}} \part{mass}{\mathbb P[C_i]}. \]

```python
import math, random

rng = random.Random(0)
S = [(rng.random(), rng.random()) for _ in range(40)]
hit = {(int(5 * a), int(5 * b)) for a, b in S}
<<missed|missed = [(i, j) for i in range(5) for j in range(5)
          if (i, j) not in hit]>>
<<mass|mass = len(missed) / 25>>
bound = <<near|math.sqrt(2) * 0.2>> + <<far|math.sqrt(2)>> * mass
fresh = [(rng.random(), rng.random()) for _ in range(2000)]
<<dist|dist = sum(min(math.dist(x, s) for s in S) for x in fresh) / 2000>>
print(len(missed), round(dist, 3), round(bound, 3))
```

```text
7 0.085 0.679
```

- missed: As caixas sem nenhuma mensagem de treino.
  Here: 7 das 25, neste sorteio de 40 pontos.
- mass: A parcela do e-mail que cabe a elas. Cada caixa desta grade tem \(1/25\).
  Here: \(7/25 = 0.28\).
- near: O caso em que a mensagem nova divide uma caixa: no máximo uma diagonal de caixa. E ainda contamos esse caso com probabilidade 1.
  Here: \(0.283\).
- far: O caso em que não divide: no máximo a diagonal do cubo, vezes a chance desse caso.
  Here: \(1.414 \times 0.28\).
- dist: A distância média até o vizinho mais próximo, com \(S\) parado.
  Here: 0,085, bem abaixo da cota.
- all: No máximo uma diagonal de caixa, mais uma diagonal de cubo vezes a massa não vista.
  Here: \(0.085 \le 0.679\).
:::

A chance de cair na união das caixas não vistas é no máximo a soma das chances delas: é a **cota da união** da [lição 2](../../02-a-gentle-start/3-page/3-page.html).

**Média sobre \(S\).** As caixas são conjuntos fixos e as mensagens de treino são i.i.d. de \(\mathcal D_x\), então a contagem se aplica com \(r = T^d\):

::: formula
\[ \part{dist}{\mathbb E_{S, x}\big[\|x - x_{\pi_1(x)}\|\big]} \le \part{diag}{\sqrt d} \Big( \part{box}{\varepsilon} + \part{miss}{\frac{T^d}{m + 1}} \Big). \]

```python
import math

d, m, T = 2, 1000, 5
<<box|eps = 1 / T>>
<<miss|missed = T ** d / (m + 1)>>
<<dist|bound>> = <<diag|math.sqrt(d)>> * (eps + missed)
print(round(missed, 4), round(bound, 3))
```

```text
0.025 0.318
```

- box: O lado da caixa.
  Here: \(0.2\).
- miss: O teto da massa não vista, com \(r = T^d\) caixas. O \(T^d/(me)\) do lema também serve, e é menor.
  Here: \(25 / 1001 \approx 0.025\).
- diag: Os dois casos são múltiplos de \(\sqrt d\).
  Here: \(1.414\).
- dist: A distância até o vizinho mais próximo, agora na média também sobre a sequência de treino.
  Here: no máximo 0,318 com mil rótulos.
- all: Uma diagonal de caixa, mais uma diagonal de cubo vezes a massa não vista média.
  Here: `0.318`.
:::

**A escolha do tamanho da caixa.** Seja \(u = m^{1/(d+1)}\), a raiz \((d+1)\)-ésima de \(m\), de modo que \(u^{d+1} = m\). Para \(m = 1{,}000\) e \(d = 2\), \(u = 10\).

Se \(u \ge 2\), tome \(T = \lceil u/2 \rceil\), em que \(\lceil \cdot \rceil\) arredonda para cima, até um número inteiro. Então \(T \ge u/2\), e daí \(\varepsilon = 1/T \le 2/u\). Além disso, \(T \le u/2 + 1 \le u\) (porque \(u \ge 2\)), então \(T^d \le u^d\) e \(\frac{T^d}{m+1} \le \frac{u^d}{u^{d+1}} = \frac{1}{u}\). Como \(1/u = m^{-1/(d+1)}\), juntando tudo:

::: formula
\[ \begin{aligned} \part{dist}{\mathbb E_{S, x}\big[\|x - x_{\pi_1(x)}\|\big]} &\le \sqrt d \Big(\part{two}{2} + \part{miss}{1}\Big) \part{shrink}{m^{-1/(d+1)}} \\ &\le \part{four}{4\sqrt d\, m^{-1/(d+1)}}. \end{aligned} \]

```python
import math

d, m = 2, 1000
<<shrink|shrink = m ** (-1 / (d + 1))>>
middle = math.sqrt(d) * (<<two|2>> + <<miss|1>>) * shrink
<<four|last = 4 * math.sqrt(d) * shrink>>
print(<<dist|round(middle, 3)>>, round(last, 3))
```

```text
0.424 0.566
```

- shrink: Um sobre a raiz \((d+1)\)-ésima de \(m\): diminui conforme os rótulos se acumulam.
  Here: \(1000^{-1/3} = 0.1\).
- two: O termo da caixa, \(\varepsilon \le 2/u\).
  Here: 2.
- miss: O termo da massa não vista.
  Here: 1.
- four: \(2 + 1 = 3\), arredondado para 4 (com o lema, é \(2 + 1/e\)). Ficamos com 4 porque é a constante de costume e todo número daqui para a frente a usa.
  Here: \(0.566\).
- dist: Então a distância que a gente procurava é no máximo isto.
  Here: no máximo 0,424 e, portanto, no máximo 0,566.
- all: A distância média até o vizinho mais próximo é no máximo \(4\sqrt d\) sobre a raiz \((d+1)\)-ésima do número de rótulos.
  Here: `0.424 0.566`.
:::

Se \(u < 2\), então \(m^{-1/(d+1)} > 1/2\), logo \(4\sqrt d\, m^{-1/(d+1)} > 2\sqrt d\), e a desigualdade vale de qualquer jeito, porque nada no cubo fica mais longe que \(\sqrt d\). \(\blacksquare\)

**Juntando tudo**, sai a prova do teorema abaixo: coloque esta cota da distância no lema do erro pela distância, dos passos 1 e 2.

O quanto o argumento das caixas é frouxo? Aqui está a distância média de verdade em duas dimensões, ao lado da cota das caixas e da cota final:

```python
import math, random

def mean_nn_dist(m, d, rng, queries=300):
    S = [[rng.random() for _ in range(d)] for _ in range(m)]
    total = 0.0
    for _ in range(queries):
        x = [rng.random() for _ in range(d)]
        total += min(math.dist(s, x) for s in S)
    return total / queries

rng, d = random.Random(4), 2
for m in (100, 1000, 10000):
    T = math.ceil(m ** (1 / (d + 1)) / 2)
    boxes = math.sqrt(d) * (T ** d / (m + 1) + 1 / T)
    final = 4 * math.sqrt(d) * m ** (-1 / (d + 1))
    print(m, round(mean_nn_dist(m, d, rng), 4),
          round(boxes, 3), round(final, 3))
```

Ele imprime `100 0.0549 0.597 1.219`, `1000 0.0159 0.318 0.566` e `10000 0.005 0.146 0.263`. Em duas dimensões, a distância de verdade encolhe mais ou menos como \(m^{-1/2}\), e a cota, só como \(m^{-1/3}\). A conta por caixas cobra o preço das caixas, e não o que os pontos fazem de verdade.
:::

### A promessa

Agora é só somar o que você viu: o dobro do melhor (passo 1), mais \(c\) vezes a distância (passo 2), em que a distância média é no máximo \(4\sqrt d\, m^{-1/(d+1)}\) (passos 3 e 4).

Para escrever isso, três nomes. \(S \sim \mathcal D^m\) quer dizer que os \(m\) exemplos rotulados são sorteados de \(\mathcal D\) de forma independente. \(h_S\) é o filtro 1-NN construído com eles. E \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(h_S)]\) é o risco verdadeiro dele, na média desse sorteio.

**Teorema (a garantia do 1-NN).** Sejam \(\mathcal X = [0, 1]^d\), \(\mathcal Y = \{0, 1\}\) e \(\mathcal D\) uma distribuição sobre \(\mathcal X \times \mathcal Y\) cuja probabilidade condicional \(\eta\) é c-Lipschitz. Seja \(h_S\) a regra 1-NN em \(S \sim \mathcal D^m\). Então

::: formula
\[ \begin{aligned} &\part{risk}{\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(h_S)]} \\ &\quad \le \part{bayes}{2\, L_{\mathcal D}(f_{\mathcal D})} \\ &\qquad + \part{excess}{4 \part{c}{c} \part{root}{\sqrt d}\; \part{shrink}{m^{-1/(d+1)}}}. \end{aligned} \]

- shrink: Um sobre a raiz \((d+1)\)-ésima do número de rótulos. Encolhe conforme os rótulos se acumulam, devagar quando \(d\) é grande.
  Here: com 100.000 rótulos em dois scores, \(0.0215\).
- c: A constante de Lipschitz do mundo.
  Here: \(2\sqrt 2\).
- root: A raiz quadrada do número de scores.
  Here: \(\sqrt 2\).
- excess: Tudo o que o vizinho custa por não estar exatamente no lugar certo.
  Here: \(4 \times 2.83 \times 1.414 \times 0.0215 \approx 0.345\).
- bayes: O dobro do piso que ninguém fura.
  Here: \(0.229\).
- risk: O risco verdadeiro médio do filtro 1-NN.
  Here: no máximo \(0.574\).
- all: No máximo o dobro do risco de Bayes, mais um excesso que encolhe como um sobre a raiz \((d+1)\)-ésima do número de rótulos.
  Here: \(0.229 + 0.345 = 0.574\).
:::

Fora a amostragem honesta e os scores entre 0 e 1, a única coisa que supusemos sobre o e-mail é que a chance de spam não muda mais depressa que \(c\) vezes a distância. Não se fez busca em classe nenhuma. E, conforme os rótulos se acumulam, o excesso vai a zero: **o aprendiz mais simples que existe acaba a no máximo o dobro do melhor que qualquer um conseguiria.**

Não espere um teto justo. Com 1.000 rótulos em dois scores, esse teto é 1,829, e um teto acima de 1 não promete nada, embora o filtro que você mediu errasse só 14% das vezes. Uma garantia tem que valer para todo mundo com esse \(c\) e esse \(d\), inclusive mundos bem mais cruéis que o nosso.

## Quanto custa um score a mais

Olhe o \(d\) no expoente de \(m^{-1/(d+1)}\): quanto mais scores, menos cada rótulo novo ajuda. Menos quanto? Digamos que você tolere um excesso de 0,1, e chame esse número de \(\varepsilon\). Resolver \(4c\sqrt d\, m^{-1/(d+1)} \le \varepsilon\) para \(m\) dá

::: formula
\[ \part{m}{m} \ge \part{power}{\Big( \part{ratio}{\frac{\part{top}{4c\sqrt d}}{\part{eps}{\varepsilon}}} \Big)^{d+1}}. \]

- top: A constante na frente do excesso.
  Here: com \(c = 2\) e dois scores, \(11.31\).
- eps: O excesso que você topa pagar.
  Here: 0,1.
- ratio: Quantas vezes a constante é grande demais.
  Here: cerca de 113.
- power: Multiplique isso por ele mesmo \(d + 1\) vezes.
  Here: \(113^3\).
- m: O número de rótulos que basta para o teorema.
  Here: cerca de 1,4 milhão.
- all: Os rótulos que o teorema pede são uma razão fixa, elevada ao número de scores mais um.
  Here: `1448155`.
:::

O número de scores está no expoente. Para \(c = 2\) e \(\varepsilon = 0.1\):

| scores \(d\) | 1 | 2 | 3 | 10 | 30 |
|---|---|---|---|---|---|
| rótulos que o teorema pede | 6.400 | 1,4 milhão | 370 milhões | \(10^{26}\) | \(10^{82}\) |

Nenhuma sala de correio, e nenhum planeta, vai rotular \(10^{82}\) mensagens. Essa explosão com o número de scores se chama **maldição da dimensionalidade**.

::: think
Aqui um cético ia reclamar. Você acabou de ver como aquela prova é frouxa. Será que uma prova mais esperta, ou um aprendiz mais esperto, não escapa dessa explosão?
:::

Não. Imagine pontos tão espalhados que saber um rótulo não diz nada sobre o seguinte. Aí dá para distribuir spam entre eles de qualquer jeito, e o mundo continua respeitando o limite de velocidade \(c\). Com \(c = 2\) e \(d\) scores cabem \(3^d\) pontos desses. Se você vê o rótulo de no máximo metade deles, nos outros está chutando: erra em pelo menos um quarto do e-mail, na média.

**Então, para um número inteiro \(c \ge 1\) e qualquer aprendiz, por mais esperto que seja, com no máximo \((c+1)^d/2\) rótulos existe um mundo c-Lipschitz, sem ruído nenhum, em que ele erra em pelo menos um quarto do e-mail na média.** Com trinta scores e \(c = 2\), isso dá cerca de \(10^{14}\) rótulos. O piso e o teto discordam feio sobre o número, mas os dois concordam que ele explode com \(d\).

[[diagram:curse]]

::: fold O enunciado exato e a prova: uma grade e o No-Free-Lunch
**Teorema (a maldição é de verdade).** Seja \(c \ge 1\) um número inteiro e \(A\) um aprendiz qualquer. Para todo tamanho de sequência de treino \(m \le (c+1)^d/2\), existe uma distribuição \(\mathcal D\) sobre \([0, 1]^d \times \{0, 1\}\), com probabilidade condicional \(\eta\) c-Lipschitz e risco de Bayes 0, tal que \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A(S))] \ge 1/4\) e, com probabilidade pelo menos \(1/7\), \(L_{\mathcal D}(A(S)) \ge 1/8\).

*Prova.* A ideia é pegar pontos tão afastados que saber um rótulo não diga nada sobre outro.

[[diagram:grid]]

::: steps
**Uma grade de pontos afastados.** Seja \(G\) o conjunto dos pontos de \([0, 1]^d\) cujas coordenadas estão todas em \(\{0, 1/c, 2/c, \dots, 1\}\). Então \(|G| = (c+1)^d\), e dois pontos diferentes de \(G\) ficam a pelo menos \(1/c\) um do outro. Para \(c = 2\) no quadrado, \(G\) são nove pontos.
Why: cada coordenada tem \(c + 1\) opções, e dois pontos diferentes diferem em pelo menos \(1/c\) em alguma coordenada.

**Na grade, toda rotulagem é Lipschitz.** Para qualquer \(\eta: G \to [0, 1]\) e \(g, g' \in G\) diferentes, \(|\eta(g) - \eta(g')| \le 1 = c \cdot \frac1c \le c\|g - g'\|\).
Why: probabilidades diferem em no máximo 1, e os pontos estão a pelo menos \(1/c\) um do outro.

**Rode o No-Free-Lunch na grade.** A prova da [lição 5](../../05-no-free-lunch/3-page/3-page.html) escolhe um conjunto \(C\) de \(2m\) pontos e monta nele as tarefas difíceis: todos os pontos de \(C\) igualmente prováveis, rotulados por alguma função \(f_i: C \to \{0, 1\}\). Escolha \(C \subseteq G\) (um subconjunto da grade). Cada tarefa dessas tem risco de Bayes 0 e \(\eta = f_i\) em \(C\). Para qualquer aprendiz, uma delas dá risco verdadeiro esperado de pelo menos \(1/4\), e risco verdadeiro de pelo menos \(1/8\) com probabilidade de pelo menos \(1/7\).
Why: \(2m \le (c+1)^d\), então a grade tem lugar para \(C\).

**Estenda \(\eta\) ao cubo inteiro.** O teorema quer \(\eta\) em todo o \([0, 1]^d\). A tarefa não põe probabilidade nenhuma fora de \(C\), então qualquer extensão descreve a mesma tarefa, e a de baixo é c-Lipschitz e concorda com \(f_i\) em \(C\). \(\blacksquare\)
Why: veja a fórmula e as conferências logo abaixo.
:::

::: formula
\[ \part{ext}{\tilde\eta(x)} = \part{cap}{\min\Big\{1,} \part{lowest}{\min_{g \in C}} \big( \part{label}{f_i(g)} + \part{climb}{c\|x - g\|} \big) \part{cap}{\Big\}}. \]

```python
import itertools, math, random

c, d = 2, 2
G = list(itertools.product([i / c for i in range(c + 1)],
                           repeat=d))
rng = random.Random(8)
f = {g: rng.randint(0, 1) for g in G}

def ext(x):
    return <<cap|min(1, <<lowest|min(<<label|f[g]>> + <<climb|c * math.dist(x, g)>> for g in G)>>)>>

print(len(G), <<ext|all(ext(g) == f[g] for g in G)>>)
pt = lambda: (rng.random(), rng.random())
ratios = [abs(ext(x) - ext(u)) / math.dist(x, u)
          for x, u in ((pt(), pt()) for _ in range(5000))]
print(max(ratios) <= c)
```

```text
9 True
True
```

- label: Comece no ponto \(g\) da grade, com o rótulo dele.
  Here: 0 ou 1.
- climb: Suba à taxa \(c\) conforme \(x\) se afasta de \(g\).
  Here: 2 por unidade de distância.
- lowest: Entre todos os pontos da grade, fique com a mais baixa dessas subidas.
  Here: nove pontos da grade (o código toma \(C\) como o \(G\) inteiro).
- cap: Nunca passe de 1, porque isto é uma probabilidade.
  Here: `min(1, ...)`.
- ext: \(\tilde\eta\) (leia “eta til”). Num ponto \(g'\) da grade, o termo de \(g'\) dá \(f_i(g')\), e todo outro termo é pelo menos \(c \cdot \frac1c = 1\), então \(\tilde\eta(g') = f_i(g')\).
  Here: `True` nos nove.
- all: Perto de um ponto da grade rotulado ok, a chance de spam é baixa, e ela sobe à taxa \(c\) conforme você se afasta. É c-Lipschitz porque cada subida é, e tomar mínimos preserva isso.
  Here: nenhum par sorteado mudou mais depressa que \(c\) vezes a distância.
:::
:::

E agora as faturas fazem sentido. O spam daquele mundo depende de dois scores, e \(c\) é \(2\sqrt 2\) com trinta scores exatamente como com dois. Nada nos rótulos ficou mais difícil. O que ficou mais difícil foi o espaço onde ficam os vizinhos. **Escolher quais scores comparar é escolher \(d\),** e é desse conhecimento prévio que este aprendiz vive. É por isso que o vizinho mais próximo costuma vir depois de uma etapa que reduz o número de scores. Você vai aprender uma boa mais adiante.

## Conserte o bug: ponha o filtro no ar com certificado

A chefe quer o filtro de faturas consertado, e com um **certificado**: um teto provado a partir de um teorema, dizendo que o risco verdadeiro esperado é no máximo 0,40. Nota de teste não serve. A promessa tem que valer para todo mundo com o mesmo risco de Bayes e o mesmo \(c\).

Os cliques dos usuários em “spam” e “não é spam” se acumulam a cerca de 80.000 rótulos por mês, um milhão por ano, em e-mail sorteado do mesmo jeito que o resto. A equipe colocou os scores em ordem: pagamento primeiro, remetente depois, e então os outros vinte e oito. Você escolhe quantos manter, \(d\).

::: romanesco
Um certificado diz “no máximo”. O erro de verdade pode ser bem menor.
:::

[[lab-act2]]

::: fold Travou, ou bateu a curiosidade? O certificado em forma de programa
Com as constantes do time de dados (um score: risco de Bayes \(25/96 \approx 0.260\), \(c = 2\); dois ou mais: \(11/96 \approx 0.115\), \(c = 2\sqrt 2\), porque os scores depois do segundo não carregam nada):

```python
import math

def certificate(d, k, m):
    bayes = 25 / 96 if d == 1 else 11 / 96
    c = 2.0 if d == 1 else 2 * math.sqrt(2)
    shrink = m ** (-1 / (d + 1))
    if k == 1:
        return 2 * bayes + 4 * c * math.sqrt(d) * shrink
    assert k >= 10
    slack = (6 * c * math.sqrt(d) + k) * shrink
    return (1 + math.sqrt(8 / k)) * bayes + slack

for d in (1, 2, 3, 30):
    print(d, round(certificate(d, 1, 10**6), 3))
print(round(certificate(1, 10, 10**6), 3))
for d in (1, 2):
    print(d, round(certificate(d, 1, 80_000), 3))
```

Ele imprime `1 0.529`, `2 0.389`, `3 0.849`, `30 39.913`, `0.515`, depois `1 0.549` e `2 0.601`. Com um ano de rótulos, só dois scores e um vizinho ficam abaixo de 0,40: um score tem o piso alto demais, um terceiro score aprofunda a raiz, e a votação vai buscar longe demais. Com um mês de rótulos, é um score só que dá o menor teto.

O mesmo teorema com outros orçamentos de rótulos, dois scores, um vizinho:

```python
import math

c, d, bayes = 2 * math.sqrt(2), 2, 11 / 96
for m in (10**3, 10**5, 10**6, 10**7):
    excess = 4 * c * math.sqrt(d) * m ** (-1 / (d + 1))
    print(m, round(2 * bayes, 3), round(excess, 3),
          round(2 * bayes + excess, 3))
```

Ele imprime `1000 0.229 1.6 1.829`, `100000 0.229 0.345 0.574`, `1000000 0.229 0.16 0.389` e `10000000 0.229 0.074 0.303`.
:::

Um 0,40 certificado parece fraco ao lado dos 14% que você mediu. Essa diferença é o preço de uma promessa feita para o pior caso. Algumas configurações até medem melhor que as que você consegue certificar. Medir não é certificar (a [lição 11](../../11-model-selection/3-page/3-page.html) tem mais sobre confiar em medições).

## Para levar

::: recap
- O **k-NN** copia o rótulo da maioria das \(k\) mensagens rotuladas mais próximas. Ele não faz busca em classe nenhuma. A aposta está na distância: mensagens próximas, chances parecidas (\(\eta\) é c-Lipschitz).
- O risco médio do 1-NN é no máximo o dobro do risco de Bayes (um gêmeo é uma moeda) mais \(4c\sqrt d\, m^{-1/(d+1)}\) (o vizinho não é um gêmeo, e as caixas mostram que ele está perto).
- Com \(k \ge 10\), a votação baixa o multiplicador para \(1 + \sqrt{8/k}\), e o excesso ganha uma constante maior: \(4c\sqrt d\) vira \(6c\sqrt d + k\).
- No pior mundo c-Lipschitz, todo aprendiz precisa de uma quantidade de rótulos exponencial no número de scores. Quantos scores e vizinhos usar depende de quantos rótulos você tem.
:::

## Quem inventou esses scores?

O filtro de faturas vai para o ar com certificado. Mas veja o trabalho que deu. Alguém teve que inventar o score de pagamento e o de remetente. Depois alguém teve que pôr em ordem trinta scores feitos à mão para você jogar fora a maioria.

Todo filtro que você montou se apoia em números assim: contagens de palavras, reputação de remetente, proporção de links, cada um o palpite de uma pessoa sobre o que poderia importar. E o próximo tipo de spam pode ser uma coisa que nenhum score inventado por alguém enxerga. Será que o sistema conseguiria aprender as próprias pistas, direto da mensagem crua, e ao mesmo tempo aprender o filtro em cima delas? É o que vem aí: redes neurais.

## Ainda com fôlego?

Tudo daqui para baixo é extra, em qualquer ordem.

::: fold Mais vizinhos: a garantia do k-NN e o que a votação custa
Um filtro 1-NN copia uma única moeda ruidosa, e paga \(2\eta(1-\eta)\) mesmo quando o vizinho está exatamente no lugar certo. Já a maioria de \(k\) moedas com a mesma chance cai no rótulo mais provável muito mais vezes que uma moeda só.

**Teorema (a garantia do k-NN).** Sejam \(\mathcal X = [0, 1]^d\), \(\mathcal Y = \{0, 1\}\) e \(\mathcal D\) uma distribuição sobre \(\mathcal X \times \mathcal Y\) cuja probabilidade condicional \(\eta\) é c-Lipschitz. Seja \(h_S\) a regra k-NN em \(S \sim \mathcal D^m\), com \(k \ge 10\). Então

::: formula
\[ \begin{aligned} &\part{risk}{\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(h_S)]} \\ &\quad \le \part{factor}{\Big(1 + \sqrt{8/k}\Big)} \part{bayes}{L_{\mathcal D}(f_{\mathcal D})} \\ &\qquad + \part{reach}{\big(6c\sqrt d + k\big)}\, \part{shrink}{m^{-1/(d+1)}}. \end{aligned} \]

```python
import math

d, m, k, c, bayes = 2, 10**6, 10, 2 * math.sqrt(2), 11 / 96
<<factor|factor = 1 + math.sqrt(8 / k)>>
<<reach|reach = 6 * c * math.sqrt(d) + k>>
<<shrink|shrink = m ** (-1 / (d + 1))>>
<<risk|bound>> = factor * <<bayes|bayes>> + reach * shrink
print(round(factor, 3), round(reach, 1),
      round(shrink, 2), round(bound, 3))
```

```text
1.894 34.0 0.01 0.557
```

- factor: O multiplicador do risco de Bayes. Com um vizinho era 2, e ele desliza na direção de 1 conforme \(k\) cresce.
  Here: \(1.894\) com \(k = 10\).
- bayes: O piso que ninguém fura.
  Here: \(11/96\).
- reach: A constante do excesso. Com um vizinho era \(4c\sqrt d\), e agora é \(6c\sqrt d + k\).
  Here: \(24 + 10 = 34\).
- shrink: A mesma raiz de \(m\) de antes.
  Here: \(0.01\).
- risk: O risco verdadeiro médio do filtro k-NN.
  Here: no máximo 0,557, pior que os 0,389 do 1-NN neste orçamento.
- all: A votação corta o múltiplo do risco de Bayes que você paga e põe uma constante maior no excesso.
  Here: \(0.217 + 0.34 = 0.557\).
:::

O multiplicador, e a cota inteira, para vários \(k\):

```python
import math

c, d, bayes = 2 * math.sqrt(2), 2, 11 / 96
shrink = (10**6) ** (-1 / (d + 1))
for k in (1, 10, 50, 100, 1000):
    factor = 2 if k == 1 else 1 + math.sqrt(8 / k)
    reach = 4 * c * math.sqrt(d) if k == 1 else (
        6 * c * math.sqrt(d) + k)
    bound = factor * bayes + reach * shrink
    print(k, round(factor, 3), round(bound, 3))
```

Ele imprime `1 2 0.389`, `10 1.894 0.557`, `50 1.4 0.9`, `100 1.283 1.387` e `1000 1.089 10.365`. Com dados suficientes, um filtro k-NN de \(k\) grande chega perto do risco de Bayes em si. Com orçamento fixo, o \(k\, m^{-1/(d+1)}\) a mais logo toma conta.

A prova segue o mesmo caminho, com duas mudanças. Uma caixa agora é problema quando tem menos de \(k\) mensagens de treino, e a moeda única vira uma votação por maioria. Você pode montar a prova nos [problemas](#problems).
:::

### A regra em código

::: fold Pseudocódigo, quanto custa e como buscar mais depressa
```
KNN-Train(S):
  guarde S

KNN-Predict(S, x, k):
  for i = 1..m:
    dist_i ← ρ(x, x_i)
  N ← os índices dos k menores dist_i
      (empates vão para o menor índice)
  return o rótulo da maioria em {y_i : i ∈ N}
```

Para números, devolva a média de \(\{y_i : i \in N\}\), ou qualquer \(\phi\) dos \(k\) vizinhos.

Lembre que \(O(\cdot)\) quer dizer “no máximo uma constante vezes”; \(\Theta(\cdot)\) quer dizer “uma constante vezes, por cima e por baixo”. Treinar é só guardar \(S\): \(O(md)\) de espaço, e nenhum tempo além de copiar. Quem trabalha é a previsão: as \(m\) distâncias custam \(\Theta(md)\), escolher as \(k\) menores com um heap custa \(O(m \log k)\), e a votação, \(O(k)\), então uma previsão leva tempo \(O(md + m\log k)\). O pseudocódigo guarda as \(m\) distâncias, \(O(m)\) de espaço; calculando uma de cada vez e guardando só o heap, bastam \(O(k)\). Para o 1-NN é \(\Theta(md)\). Um semiespaço da lição 9a faz a previsão em \(O(d)\), não importa com quantos exemplos foi treinado. O vizinho mais próximo joga o custo todo para a previsão, e cada mensagem paga esse custo.

**Buscar mais depressa.** Será que é preciso medir as \(m\) distâncias? Digamos que o melhor vizinho até agora esteja a 0,01, e que exista um monte inteiro de mensagens com score de pagamento acima de 0,8, enquanto o da sua é 0,3. Nenhuma delas pode estar a menos de 0,5, então pule o monte. Uma **árvore k-d**, que você pode montar logo abaixo, arruma as coisas para isso, dividindo as mensagens ao meio por um score de cada vez. Com dois scores, o ganho é enorme. Com trinta, ela não pula nada, porque quase tudo está mais ou menos à mesma distância.

Por isso, passando de alguns scores, o pessoal abre mão da exatidão. Uma **busca r-aproximada** promete uma mensagem de treino a no máximo \(r\) vezes a distância da mais próxima de verdade. O **locality-sensitive hashing** joga as mensagens em baldes de um jeito que as próximas tendem a cair no mesmo, e procura só ali. As **ball trees** embrulham grupos de mensagens em esferas e pulam as esferas que estão longe demais. Existem também estruturas exatas com tempo de consulta polinomial em \(d\) vezes \(\log m\), mas elas pedem cerca de \(m^{O(d)}\) de espaço, coisa que só um \(d\) pequeno consegue bancar.
:::

::: fold Mão na massa
Só a biblioteca padrão do Python:

```python
import heapq
import math
import random

S = [((0.9, 0.8), 1), ((0.85, 0.4), 1), ((0.7, 0.9), 1),
     ((0.2, 0.2), 0), ((0.3, 0.7), 0), ((0.1, 0.5), 0),
     ((0.65, 0.65), 0), ((0.4, 0.1), 0)]
Q = [(0.9, 0.55), (0.15, 0.3), (0.7, 0.7),
     (0.5, 0.3), (0.75, 0.2), (0.45, 0.85)]

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

def draw(m, d, seed):
    rng = random.Random(seed)
    xs = [tuple(rng.random() for _ in range(d)) for _ in range(m)]
    return [(x, int(rng.random() < eta(x))) for x in xs]

def knn(S, x, k): ...
def knn_regress(S, x, k): ...
def build_kd(points): ...
def nearest_kd(tree, x): ...

def test_risk(train, test, k):
    return sum(knn(train, x, k) != y for x, y in test) / len(test)

if __name__ == "__main__":
    assert [knn(S, x, 1) for x in Q] == [1, 0, 0, 0, 1, 0]
    assert [knn(S, x, 3) for x in Q] == [1, 0, 1, 0, 0, 0]
    assert round(knn_regress(S, Q[0], 3), 3) == 0.667
    train, test = draw(2000, 2, 1), draw(1000, 2, 2)
    assert round(test_risk(train, test, 1), 3) == 0.161
    assert round(test_risk(train, test, 15), 3) == 0.122
    wide_train, wide_test = draw(2000, 30, 1), draw(1000, 30, 2)
    assert round(test_risk(wide_train, wide_test, 1), 3) == 0.325
    tree = build_kd([x for x, _ in train])
    for x, _ in test[:300]:
        scan = min((p for p, _ in train),
                   key=lambda p: math.dist(p, x))
        assert nearest_kd(tree, x) == scan
    print("all asserts pass")
```

1. Escreva `knn` com `heapq.nsmallest`, e `knn_regress` como a média dos rótulos dos \(k\) mais próximos. Os três primeiros asserts são o exemplo resolvido, com a média \(2/3\) da q1.
2. Rode os asserts de risco. Com dois scores, quinze vizinhos ganham de um (0,122 contra 0,161). Com trinta, um vizinho erra quase um terço do e-mail.
3. Escreva `build_kd` (ordene pelo score `depth % d`, ponha a mediana no nó e repita nas duas metades) e um `nearest_kd` exato, que desce primeiro para o lado da consulta e só visita a outra metade quando o plano de divisão está mais perto que o melhor até ali.
4. Conte quantas distâncias o `nearest_kd` calcula por consulta em 2.000 pontos com \(d = 2\) e com \(d = 30\) (monte a árvore com `wide_train`). Antes, dê um palpite para os dois números.

::: broccoli
Se o assert da árvore k-d falhar, confira a outra metade: você só pode pular quando a folga até o plano de divisão é pelo menos a sua melhor distância até ali.
:::
:::

::: fold Mão na massa: uma solução e as contagens
Coloque isto no lugar dos quatro esqueletos.

```python
import heapq, math

def knn(S, x, k):
    near = heapq.nsmallest(k, S, key=lambda z: math.dist(z[0], x))
    return int(sum(y for _, y in near) > k / 2)

def knn_regress(S, x, k):
    near = heapq.nsmallest(k, S, key=lambda z: math.dist(z[0], x))
    return sum(y for _, y in near) / k

def build_kd(points, depth=0):
    if not points:
        return None
    axis = depth % len(points[0])
    points = sorted(points, key=lambda p: p[axis])
    mid = len(points) // 2
    return (points[mid], axis,
            build_kd(points[:mid], depth + 1),
            build_kd(points[mid + 1:], depth + 1))

def nearest_kd(tree, x, best=None, seen=None):
    if tree is None:
        return best
    point, axis, left, right = tree
    if seen is not None:
        seen.append(point)
    if best is None or math.dist(point, x) < math.dist(best, x):
        best = point
    gap = x[axis] - point[axis]
    first, other = (left, right) if gap < 0 else (right, left)
    best = nearest_kd(first, x, best, seen)
    if best is None or abs(gap) < math.dist(best, x):
        best = nearest_kd(other, x, best, seen)
    return best
```

Com isso, todos os asserts passam. Na tarefa 4, passe uma lista como `seen` e pegue o tamanho dela. Nos dados de cima, uma consulta com dois scores calcula cerca de 17 distâncias das 2.000, na média de 300 consultas. Com trinta scores, calcula todas as 2.000: nada é pulado.
:::

### Confira os números na mão

::: fold Todos os programas por trás dos números de cima
A chance de spam, truncada, em (0,6; 0,5):

```python
x = (0.6, 0.5)
raw = 2 * x[0] + 2 * x[1] - 1.5
eta = min(1.0, max(0.0, raw))
print(round(raw, 2), round(eta, 2))
```

Ele imprime `0.7 0.7`. E 10.000 usuários respondendo sobre essa mesma fatura:

```python
import random

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

rng, x = random.Random(6), (0.6, 0.5)
ys = [int(rng.random() < eta(x)) for _ in range(10_000)]
print(round(eta(x), 2), round(sum(ys) / len(ys), 3))
```

Ele imprime `0.7 0.701`.

Os dois filtros:

```python
import math, random

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))
def draw(m, rng):
    xs = [[rng.random() for _ in range(30)] for _ in range(m)]
    return [(x, int(rng.random() < eta(x))) for x in xs]
def nn_label(S, x, d):
    return min(S, key=lambda z: math.dist(z[0][:d], x[:d]))[1]

rng = random.Random(1)
S, test = draw(1000, rng), draw(1000, rng)
for d in (2, 30):
    err = sum(nn_label(S, x, d) != y for x, y in test) / 1000
    print(d, round(err, 2))
```

Ele imprime `2 0.14` e `30 0.32`.

Agora, a distância de um ponto novo até o vizinho mais próximo entre 1.000 pontos aleatórios, ao lado da distância média até todos eles:

```python
import math, random

rng, m = random.Random(5), 1000
for d in (1, 2, 10, 30):
    S = [[rng.random() for _ in range(d)] for _ in range(m)]
    near = far = 0.0
    for _ in range(200):
        x = [rng.random() for _ in range(d)]
        ds = [math.dist(s, x) for s in S]
        near += min(ds) / 200
        far += sum(ds) / m / 200
    print(d, round(near, 4), round(far, 3), round(near / far, 3))
```

Ele imprime

```text
1 0.0005 0.336 0.001
2 0.0156 0.526 0.03
10 0.499 1.271 0.393
30 1.4726 2.224 0.662
```

Com um score, a mais próxima de mil mensagens está centenas de vezes mais perto que uma qualquer. Com trinta, está a dois terços da distância.

O empurrãozinho até (0,62; 0,52), a mudança e o teto dela:

```python
import math

eta = lambda x: min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))
x, u = (0.6, 0.5), (0.62, 0.52)
change = abs(eta(x) - eta(u))
dist = math.dist(x, u)
c = 2 * math.sqrt(2)
print(round(change, 3), round(dist, 3), round(c * dist, 3))
```

Ele imprime `0.08 0.028 0.08`.

O risco de Bayes, como média numa grade:

```python
def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

n = 400
grid = [((i + 0.5) / n, (j + 0.5) / n)
        for i in range(n) for j in range(n)]
errs = [min(eta(x), 1 - eta(x)) for x in grid]
bayes = sum(errs) / len(errs)
print(round(bayes, 4), round(11 / 96, 4))
```

Ele imprime `0.1146 0.1146`.

As duas moedas do passo 2, jogadas 100.000 vezes:

```python
import random

p, q = 0.7, 0.6
rng, n = random.Random(7), 100_000
flips = sum((rng.random() < p) != (rng.random() < q)
            for _ in range(n))
print(round(flips / n, 3))
```

Ele imprime `0.458`.

O teto do 1-NN com 100.000 rótulos:

```python
import math

d, m, c, bayes = 2, 100_000, 2 * math.sqrt(2), 11 / 96
shrink = m ** (-1 / (d + 1))
excess = 4 * c * math.sqrt(d) * shrink
twice = 2 * bayes
bound = twice + excess
print(round(shrink, 4), round(excess, 3),
      round(twice, 3), round(bound, 3))
```

Ele imprime `0.0215 0.345 0.229 0.574`.

Os rótulos que a garantia pede com dois scores:

```python
import math

c, d = 2, 2
top = 4 * c * math.sqrt(d)
eps = 0.1
ratio = top / eps
labels = ratio ** (d + 1)
print(round(top, 2), round(ratio, 1), round(labels))
```

Ele imprime `11.31 113.1 1448155`. E para mais scores, ao lado do piso \((c+1)^d/2\):

```python
import math

c, eps = 2, 0.1
for d in (1, 2, 3, 5, 10, 30):
    upper = (4 * c * math.sqrt(d) / eps) ** (d + 1)
    print(d, f"{upper:.2g}", f"{(c + 1) ** d / 2:.2g}")
```

Ele imprime

```text
1 6.4e+03 1.5
2 1.4e+06 4.5
3 3.7e+08 14
5 3.3e+13 1.2e+02
10 2.7e+26 3e+04
30 7.8e+81 1e+14
```
:::

### Onde o pessoal escorrega

**“O vizinho mais próximo não tem viés indutivo, porque não tem classe de hipóteses.”** Não: o viés se mudou para a distância. A regra funciona quando mensagens próximas têm chances parecidas, num espaço pequeno o bastante para os vizinhos ficarem perto.

**“A regra 1-NN converge para o risco de Bayes.”** Não: o que se garante, conforme \(m\) cresce, é no máximo o dobro do risco de Bayes. Para chegar até o fim, muitos vizinhos precisam votar, que é o que o multiplicador \(1 + \sqrt{8/k}\) descreve.

**“\(m^{-1/(d+1)}\) é a velocidade com que o erro cai de verdade.”** Não: é um teto que sai de um argumento por caixas, e as distâncias medidas caíram mais depressa. Já a explosão com \(d\) é real, porque a prova da grade mostra que no pior caso nenhum aprendiz escapa dela.

**“Um \(k\) maior é sempre mais seguro.”** Não: um \(k\) maior vai buscar mais longe, e o certificado cobra \(k\, m^{-1/(d+1)}\) por isso. Com orçamento fixo existe um \(k\) melhor, e ele pode ser 1.

### Teste o que ficou

Escreva alguma coisa antes de espiar, com o raciocínio.

**1. Sem ruído.** Suponha que \(\eta(x)\) é 0 ou 1 para todo \(x \in [0, 1]^d\), e que \(\eta\) é c-Lipschitz para algum \(c\). Isso obriga \(\eta\) a ser o quê, e o que a garantia do 1-NN diz então? As tarefas difíceis do teorema da maldição também têm rótulos sem ruído e um \(\eta\) c-Lipschitz. Por que isso não é contradição?

::: fold Confira a resposta da pergunta 1
Uma função Lipschitz é contínua, e no cubo, que é um pedaço só, uma função contínua que só assume os valores 0 e 1 é constante: na linha reta de um 0 até um 1 ela teria que passar por \(1/2\). Então toda mensagem tem o mesmo rótulo. O risco de Bayes é 0, a garantia diz que o risco esperado é no máximo \(4c\sqrt d\, m^{-1/(d+1)}\), e na verdade ele é exatamente 0, porque todo rótulo de treino é o mesmo. Já as tarefas difíceis têm rótulos sem ruído só onde põem probabilidade, nos pontos \(C\) da grade. Entre eles, \(\tilde\eta\) assume valores estritamente entre 0 e 1, e mensagem nenhuma chega ali.
:::

**2. Onde entra a independência.** Em que ponto da prova do lema do erro pela distância a independência é usada, e o que quebra se o vizinho mais próximo for escolhido olhando os rótulos de treino? E mais: num mundo em que \(\eta(x) = 0.1\) para toda mensagem, qual é o risco de Bayes, quanto o 1-NN paga e o que o teorema permite conforme \(m\) cresce?

::: fold Confira a resposta da pergunta 2
O exemplo novo é independente de \(S\), então o risco médio é uma única probabilidade conjunta. A escolha do vizinho usa só as mensagens, então cada rótulo continua sendo uma moeda com a chance da própria mensagem. E exemplos diferentes são independentes, logo as duas moedas também são. Se o vizinho fosse escolhido pelo rótulo (digamos, “a mensagem spam mais próxima”), o rótulo dele já não seria uma moeda de chance \(\eta(x')\). Com \(\eta = 0.1\) em toda parte: o risco de Bayes é 0,1, o 1-NN paga \(2 \times 0.1 \times 0.9 = 0.18\) para todo \(m\), e o teorema permite \(2 \times 0.1 = 0.2\) mais um excesso que encolhe até 0.
:::

**3. As duas pontas.** Tome \(c = 3\) e \(d = 8\). Quantos rótulos a garantia do 1-NN pede para o excesso ficar em no máximo 0,1? Até que tamanho o teorema da maldição diz que alguma tarefa 3-Lipschitz derrota qualquer aprendiz? Por que os dois números não se contradizem?

::: fold Confira a resposta da pergunta 3
\((4 \cdot 3 \cdot \sqrt 8 / 0.1)^9 \approx 6 \times 10^{22}\) rótulos bastam. Até \(4^8/2 = 32{,}768\) rótulos, nenhum aprendiz está a salvo. Um número diz quantos com certeza são suficientes, o outro, quantos com certeza não são, e a verdade para o pior mundo fica no meio. Os dois explodem quando \(d\) cresce.
:::

### Problemas

São três problemas. Os dois últimos provam a garantia do k-NN, e o primeiro é um primo mais pesado da contagem das caixas. Tente cada um antes de abrir qualquer coisa.

**Problema 1 (caixas com pontos de menos).** Sejam \(C_1, \dots, C_r\) subconjuntos de um domínio \(\mathcal X\), e \(S\) uma sequência de \(m\) pontos sorteados i.i.d. de uma distribuição \(\mathcal D\) sobre \(\mathcal X\). Prove que, para todo \(k \ge 2\), com \(|C_i \cap S|\) o número de pontos de \(S\) em \(C_i\),

::: formula
\[ \part{exp}{\mathbb E_{S \sim \mathcal D^m}}\Big[ \sum_{\part{few}{i \,:\, |C_i \cap S| < k}} \part{prob}{\mathbb P[C_i]} \Big] \le \part{bound}{\frac{2rk}{m}}. \]

```python
import random

r, m, k = 25, 1000, 2
<<prob|P = [1 / r] * r>>
rng, runs, total = random.Random(1), 200, 0.0
for _ in range(runs):
    draws = rng.choices(range(r), weights=P, k=m)
    total += sum(p for i, p in enumerate(P) <<few|if draws.count(i) < k>>)
<<exp|average = total / runs>>
<<bound|limit = 2 * r * k / m>>
print(round(average, 3), limit)
```

```text
0.0 0.1
```

- prob: A chance de um ponto cair no conjunto \(i\).
  Here: \(1/25\) cada um.
- few: Só contam os conjuntos com menos de \(k\) pontos da amostra.
  Here: menos de 2.
- exp: Média sobre o sorteio de \(S\).
  Here: com mil pontos em 25 conjuntos, é praticamente 0.
- bound: O teto a provar.
  Here: \(2 \cdot 25 \cdot 2 / 1000 = 0.1\).
- all: Na média, os conjuntos com menos de \(k\) pontos carregam no máximo \(2rk/m\) da probabilidade.
  Here: `0.0`, abaixo de `0.1`.
:::

::: fold Dica para o problema 1
Escreva a esperança como \(\sum_i \mathbb P[C_i]\, \mathbb P_S[|C_i \cap S| < k]\) e trate cada conjunto de um jeito, conforme \(k \ge \mathbb P[C_i] m / 2\) ou não. No segundo caso você precisa da **cota de Chernoff**: uma soma \(Z\) de moedas independentes com média \(\mu\) tem \(\mathbb P[Z < (1 - \delta)\mu] \le e^{-\mu h(-\delta)}\), em que \(h(a) = (1 + a)\log(1 + a) - a\).
:::

::: fold Solução do problema 1
Por linearidade, a esperança é \(\sum_{i=1}^r \mathbb P[C_i]\, \mathbb P_S[|C_i \cap S| < k]\). Pegue um conjunto, com \(a = \mathbb P[C_i]\).

Se \(k \ge am/2\), o termo é no máximo \(a \le 2k/m\).

Se \(k < am/2\), então \(|C_i \cap S|\) é uma soma de \(m\) moedas com média \(\mu = am\), e \(|C_i \cap S| < k\) obriga \(|C_i \cap S| < \mu/2\). Chernoff com \(\delta = 1/2\) e \(h(-1/2) \approx 0.153 \ge 1/8\) dá \(\mathbb P_S[|C_i \cap S| < k] \le e^{-am/8}\). O termo é no máximo \(a e^{-am/8}\), que é maior em \(a = 8/m\), onde vale \(8/(me)\).

Como \(k \ge 2\), \(8/(me) \le 2k/m\). Então todo termo é no máximo \(2k/m\), e os \(r\) termos somam no máximo \(2rk/m\). \(\blacksquare\)
:::

**Problema 2 (mudar a chance de uma moeda).** Fixe \(p, p' \in [0, 1]\) e um rótulo \(y' \in \{0, 1\}\). Mostre que \(\mathbb P_{y \sim p}[y \neq y'] \le \mathbb P_{y \sim p'}[y \neq y'] + |p - p'|\). Para \(p = 0.7\), \(p' = 0.6\), \(y' = 1\), isso fica \(0.3 \le 0.4 + 0.1\).

::: fold Solução do problema 2
Se \(y' = 1\), as probabilidades dos dois lados são \(1 - p\) e \(1 - p'\), que diferem em \(p' - p\). Se \(y' = 0\), são \(p\) e \(p'\), que diferem em \(p - p'\). Qualquer das duas diferenças é no máximo \(|p - p'|\). \(\blacksquare\)
:::

**Problema 3 (a garantia do k-NN).** Prove a garantia do k-NN, para \(k \ge 10\). Você pode usar, sem provar, este fato sobre votações por maioria. Sejam \(Z_1, \dots, Z_k\) moedas independentes com \(\mathbb P[Z_i = 1] = p_i\), sejam \(p = \frac1k\sum_i p_i\) e \(p' = \frac1k \sum_i Z_i\), e seja \(k \ge 10\). Então

::: formula
\[ \begin{aligned} &\part{exp}{\mathbb E_{Z_1, \dots, Z_k}}\, \part{miss}{\mathbb P_{y \sim p}\big[ y \neq \part{vote}{\mathbb 1[p' > 1/2]} \big]} \\ &\quad \le \part{factor}{\Big(1 + \sqrt{8/k}\Big)}\, \part{best}{\mathbb P_{y \sim p}\big[ y \neq \mathbb 1[p > 1/2] \big]}. \end{aligned} \]

```python
import math

k, p = 11, 0.3
pmf = [math.comb(k, j) * p**j * (1 - p)**(k - j)
       for j in range(k + 1)]
<<vote|junk = sum(pmf[j] for j in range(k + 1) if j / k > 1 / 2)>>
<<exp|<<miss|wrong = p * (1 - junk) + (1 - p) * junk>>>>
<<factor|factor = 1 + math.sqrt(8 / k)>>
<<best|floor = min(p, 1 - p)>>
print(round(junk, 3), round(wrong, 3), round(factor * floor, 3))
```

```text
0.078 0.331 0.556
```

- vote: \(p'\) é a fração das \(k\) moedas que deram 1, então isto é a votação por maioria delas.
  Here: onze moedas de chance 0,3 votam spam 7,8% das vezes.
- miss: A chance de uma moeda nova de chance \(p\) discordar da votação.
  Here: \(0.331\).
- exp: Média sobre o resultado das \(k\) moedas. O código faz a média dentro da linha de `wrong`, usando a chance de cada votação.
  Here: \(0.331\).
- factor: O quanto a votação pode ser pior que a melhor resposta fixa.
  Here: \(1.853\).
- best: A taxa de erro da melhor resposta fixa para uma moeda de chance \(p\).
  Here: \(0.3\).
- all: A votação por maioria de \(k\) moedas erra uma moeda nova no máximo \(1 + \sqrt{8/k}\) vezes mais que a melhor resposta fixa.
  Here: \(0.331 \le 0.556\).
:::

::: fold Dica para o problema 3
Primeiro despache o caso \(m^{1/(d+1)} \le k\). Depois use caixas, e limite a chance de a caixa da mensagem nova ter menos de \(k\) mensagens de treino com a contagem do passo 4: sorteie \(m + 1\) mensagens. Nas outras caixas, os \(k\) vizinhos estão todos perto: use o problema 2 para trocar a moeda em \(x\) por uma moeda com a chance média dos vizinhos.
:::

::: fold Solução do problema 3
Seja \(u = m^{1/(d+1)}\).

**Poucos rótulos: nada a provar.** Se \(u \le k\), então \(k\, m^{-1/(d+1)} = k/u \ge 1\), e um risco nunca passa de 1. Então, daqui em diante, \(u > k \ge 10\).

**Caixas.** Seja \(T\) o número \(u/2\) arredondado para cima, e \(\varepsilon = 1/T\), de modo que \(\varepsilon \le 2/u\). Além disso, \(T \le u/2 + 1 \le 0.6\,u\), porque \(u \ge 10\). Corte o cubo em \(r = T^d \le (0.6\,u)^d\) caixas, entregando cada ponto de fronteira a uma caixa só.

**Caixas ralas, contadas diretamente.** Diga que uma caixa é rala para \(x\) quando ela tem menos de \(k\) mensagens de treino. Sorteie \(m + 1\) mensagens e escolha uma ao acaso para ser \(x\). A caixa dela é rala exatamente quando tem no máximo \(k\) de todas as \(m + 1\). Cada caixa pode ter no máximo \(k\) mensagens nessa situação, então no máximo \(rk\) das \(m + 1\) estão assim. A chance é no máximo
\[ \frac{rk}{m+1} \le \frac{(0.6\,u)^d\, k}{u^{d+1}} \le \frac{k}{u} = k\, m^{-1/(d+1)}. \]
Tip: Cada caixa só consegue pôr poucas mensagens nessa situação ruim, então, mesmo somando todas as caixas, elas são uma parcela pequena, que encolhe conforme o conjunto de treino cresce.
Formal: No máximo \(rk\) das \(m + 1\) mensagens, com \(r \le (0.6\,u)^d\) e \(m = u^{d+1}\).

**O caso bom.** Fixe todas as mensagens de modo que a caixa de \(x\) tenha pelo menos \(k\) de treino. Então as \(k\) mais próximas, que chamamos de \(x_1, \dots, x_k\), estão a no máximo \(\varepsilon\sqrt d\) de \(x\). Sejam \(p_i = \eta(x_i)\) e \(p = \frac1k\sum p_i\). Os rótulos delas são moedas independentes, e \(h_S(x)\) é a maioria. Pelo problema 2 e depois pelo fato da maioria,

\[ \begin{aligned} \mathbb P[h_S(x) \neq y] &\le \mathbb E\, \mathbb P_{y \sim p}[y \neq h_S(x)] + |p - \eta(x)| \\ &\le \Big(1 + \sqrt{8/k}\Big) \min\{p, 1 - p\} \\ &\quad + |p - \eta(x)|. \end{aligned} \]
Tip: A chance de responder errado é no máximo o melhor que daria para fazer contra uma moeda com a chance média dos vizinhos, esticado por um fator que chega mais perto de 1 quanto mais vizinhos você consulta, mais a distância entre essa média e a chance de verdade em \(x\).
Formal: Primeiro o problema 2, depois o fato da maioria, tirando a média sobre os rótulos dos vizinhos, para \(k \ge 10\).

**De volta a \(x\).** Lipschitz dá \(|p - \eta(x)| \le c\varepsilon\sqrt d\), e \(\min\{p, 1-p\} \le \min\{\eta(x), 1 - \eta(x)\} + |p - \eta(x)|\). Como \(1 + \sqrt{8/k} \le 2\) para \(k \ge 10\), o erro é no máximo \((1 + \sqrt{8/k}) \min\{\eta(x), 1 - \eta(x)\} + 3c\varepsilon\sqrt d\). A média sobre \(x\) dá \((1 + \sqrt{8/k}) L_{\mathcal D}(f_{\mathcal D}) + 3c\varepsilon\sqrt d\).

**Some tudo.** \(3c\varepsilon\sqrt d \le 6c\sqrt d\, m^{-1/(d+1)}\). Com as caixas ralas: \((1 + \sqrt{8/k}) L_{\mathcal D}(f_{\mathcal D}) + (6c\sqrt d + k)\, m^{-1/(d+1)}\). \(\blacksquare\)
:::
