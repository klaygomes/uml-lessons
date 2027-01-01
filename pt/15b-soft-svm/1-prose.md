# Soft-SVM e vetores de suporte

## Tem mensagem que não encaixa

O pessoal de *facilities* recebeu os convites de almoço, a promessa da [lição 15a](../../15a-hard-svm/3-page/3-page.html) valeu, e durante um mês não aconteceu nada. Aí o job da noite rodou o hard-SVM nos rótulos novos, e de manhã não tinha filtro novo. Só uma linha no log: **no feasible point** (nenhum ponto cumpre as restrições). Os pesos do mês passado continuam rodando.

Dois dos rótulos novos chamam a atenção. I é uma consultoria gratuita que pede para você marcar uma reunião. J é a despedida da Ana, com bolo de graça e abraço de graça, e ela queria que o pessoal fosse. Aqui estão as duas, junto com G, o convite do almoço de antes, cada uma como duas contagens de palavras.

| mensagem | rótulo | “free” | “meeting” |
|---|---|---|---|
| I, consultoria | spam | 1 | 2 |
| J, despedida | ok | 3 | 1 |
| G, almoço | ok | 1 | 2 |

Olhe I e G. É o mesmo ponto. Um é spam, o outro é ok.

Qualquer reta que você desenhe dá a esse ponto um score só, digamos \(t\). O score com sinal é o score vezes o rótulo (\(+1\) para spam, \(-1\) para ok), então o de I é \(t\) e o de G é \(-t\). Não tem como os dois serem positivos. Nenhuma rua, larga ou estreita, separa essas mensagens, e, se você pede ao hard-SVM a rua mais larga quando não existe rua nenhuma, ele não devolve nada.

J incomoda menos: uma reta ainda poderia acertar essa mensagem, só que ela fica bem para dentro do território do spam. É I que quebra o job.

Ninguém errou aqui. Duas pessoas olharam duas mensagens diferentes que por acaso têm as mesmas contagens. Com e-mail de verdade isso acontece o tempo todo, e um aprendiz (o programa que aprende com os exemplos) que desiste toda vez que acontece não serve para nada.

Então: **o que um aprendiz que adora margens largas faz quando as mensagens *quase* se separam, mas não de todo?** E tem uma segunda preocupação. O hard-SVM vinha com uma promessa que não ligava para quantas palavras você conta, e essa promessa supunha mensagens separáveis. A gente perde essa garantia também?

::: fold O que você precisa da lição 15a, numa página
- **As oito mensagens** da semana tranquila. Uma mensagem é um vetor de contagens, \(x_1\) para “free” e \(x_2\) para “meeting”. O rótulo \(y\) é \(+1\) para spam e \(-1\) para ok.

| | \(x_1\) | \(x_2\) | \(y\) | do que trata |
|---|---|---|---|---|
| A | 5 | 2 | \(+1\) | teste FREE |
| B | 3 | 0 | \(+1\) | brinde FREE |
| C | 4 | 1 | \(+1\) | celular de graça |
| D | 4 | 0 | \(+1\) | cruzeiro grátis |
| E | 0 | 0 | \(-1\) | até logo |
| F | 0 | 1 | \(-1\) | reunião remarcada |
| G | 1 | 2 | \(-1\) | almoço grátis |
| H | 1 | 3 | \(-1\) | pizza grátis |

- **Semiespaço** \((\mathbf w, b)\): rotula \(\mathbf x\) com \(\operatorname{sign}(\langle \mathbf w, \mathbf x \rangle + b)\). \(\mathbf w\) é o vetor de pesos, \(b\) é o termo de viés, \(\langle \mathbf w, \mathbf x \rangle = w_1x_1 + \dots + w_dx_d\) é o produto interno, \(\langle \mathbf w, \mathbf x \rangle + b\) é o score e \(\|\mathbf w\|\) é o comprimento de \(\mathbf w\).
- **Score com sinal** \(y(\langle \mathbf w, \mathbf x \rangle + b)\): é positivo exatamente quando a mensagem está certa. Uma sequência de treino \(S\) com \(m\) mensagens é **separável** quando algum semiespaço deixa todos os scores com sinal positivos.
- **Distância e margem.** Uma mensagem está a \(|\langle \mathbf w, \mathbf x \rangle + b|/\|\mathbf w\|\) da reta, e a margem de uma reta que separa é a menor dessas distâncias nas mensagens de treino. Com \(\|\mathbf w\| = 1\), é o menor score com sinal. A reta que o Perceptron achou nas oito era \(\mathbf w = (4, -1)\), \(b = -3\), com margem de só 0,243.
- **Hard-SVM** resolve “minimize \(\|\mathbf w\|^2\) de modo que \(y_i(\langle \mathbf w, \mathbf x_i \rangle + b) \ge 1\) para todo \(i\)”, e a margem mais larga é \(1/\|\mathbf w_0\|\). Nas oito: \(\mathbf w_0 = (\tfrac23, -\tfrac13)\), \(b_0 = -1\), margem \(3/\sqrt5 \approx 1.342\), com B, E e G exatamente no score com sinal 1.
- Semiespaços **homogêneos** não têm \(b\). **Colar o 1** numa mensagem, que vira \((1, x_1, x_2)\), transforma \(b\) no primeiro peso, e aí \(b\) conta no comprimento (a gente diz que ele é **regularizado**). A margem das oito com o 1 colado é \(3/\sqrt{14} \approx 0.802\).
- **Margem \((\gamma, \rho)\).** A fonte \(\mathcal D\) das mensagens rotuladas é separável com uma margem \((\gamma, \rho)\) quando um separador unitário faz toda mensagem que essa fonte pode mandar ficar com score com sinal de pelo menos \(\gamma\), e nenhuma mensagem é mais comprida que \(\rho\), o **raio**. Reescalar as mensagens reescala \(\gamma\) e \(\rho\) juntos, então só a razão \(\rho/\gamma\) quer dizer alguma coisa. Para as oito com o 1 colado, \(\gamma \approx 0.8018\) e \(\rho = \sqrt{30} \approx 5.4772\).
- **A garantia do hard-SVM.** Com essa suposição e um semiespaço homogêneo, com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\) (\(m\) sorteios independentes), o risco verdadeiro 0-1 do hard-SVM homogêneo é no máximo \(\sqrt{4(\rho/\gamma)^2/m} + \sqrt{2\log(2/\delta)/m}\). A dimensão não aparece. Com \(\rho/\gamma = 10\), \(m = 1000\), \(\delta = 0.05\), dá cerca de 0,718.
- **O caminho da VC.** Os semiespaços homogêneos em \(d\) palavras têm dimensão VC \(d\) e, pela [lição 6a](../../06a-vc-dimension/3-page/3-page.html), com muito menos que \(d/\varepsilon\) rótulos nenhum aprendiz consegue prometer risco verdadeiro \(\varepsilon\) em toda distribuição.

No código, os números decimais usam ponto no lugar da vírgula.

```python
import math
from fractions import Fraction as Fr

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
X = [(1,) + x for x, _ in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w0 = (Fr(-1), Fr(2, 3), Fr(-1, 3))
signed = [y * dot(w0, x) for x, (_, y) in zip(X, S)]
print([str(s) for s in signed])
gamma = min(signed) / math.sqrt(dot(w0, w0))
rho = max(math.sqrt(dot(x, x)) for x in X)
ratio = (rho / gamma) ** 2
print(round(gamma, 4), round(rho, 4), round(ratio, 2))
```

Ele imprime `['5/3', '1', '4/3', '5/3', '1', '4/3', '1', '4/3']` e depois `0.8018 5.4772 46.67`.
:::

## Deixe a mensagem pagar

A regra do hard-SVM é rígida: toda mensagem tem que chegar a um score com sinal 1. Fique com a rua do mês passado, o score \((2x_1 - x_2)/3 - 1\), e veja quem quebra a regra agora. I tem score \(-1\) e é spam, então o score com sinal dela é \(-1\): faltam 2 para chegar a 1. J tem score \(\tfrac23\) e é ok: score com sinal \(-\tfrac23\), faltam \(\tfrac53\). As outras oito estão bem.

O conserto é deixar uma mensagem ficar devendo e cobrar por isso. O quanto falta para chegar a 1 é a **folga** (*slack*) da mensagem. Aí peça que duas coisas sejam pequenas ao mesmo tempo: o comprimento dos pesos (isso é a margem) e a folga média (isso são as violações). Um número \(\lambda > 0\) (lambda) diz o quanto o comprimento é caro em comparação com a folga.

Veja no que isso dá nas dez mensagens com um preço só, \(\lambda = 0.1\). (Qual solver achou a reta, a gente vê depois.)

[[diagram:slack]]

A mensagem E está do lado dela, mas dentro da margem, e paga um pouco. I e J estão do lado errado e pagam caro. As outras sete andam de graça.

Agora em símbolos. Cada mensagem ganha a folga dela, \(\xi_i \ge 0\) (csi), e no lugar de “score com sinal de pelo menos 1” a gente pede “pelo menos \(1 - \xi_i\)”.

**Definição (soft-SVM).** Dados \(S\) e \(\lambda > 0\), o **soft-SVM** resolve

::: formula
\[ \begin{gathered} \part{min}{\min_{\mathbf w, b, \boldsymbol\xi}} \Big( \part{price}{\lambda\|\mathbf w\|^2} + \part{avg}{\frac1m \sum_{i=1}^m \xi_i} \Big) \\ \text{sujeito a } \part{rules}{\part{signed}{y_i(\langle \mathbf w, \mathbf x_i \rangle + b)} \ge 1 - \part{slack}{\xi_i}} \\ \part{rules}{\text{e } \xi_i \ge 0 \text{ para todo } i,} \end{gathered} \]

```python
from fractions import Fraction as Fr

S10 = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
       ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1),
       ((1, 2), 1), ((3, 1), -1)]
w, b, lam = (Fr(2, 3), Fr(-1, 3)), Fr(-1), Fr(1, 10)
<<signed|s = [y * (w[0] * x[0] + w[1] * x[1] + b) for x, y in S10]>>
<<slack|xi = [max(Fr(0), 1 - si) for si in s]>>
<<rules|ok = all(si >= 1 - k and k >= 0 for si, k in zip(s, xi))>>
<<price|price = lam * (w[0] ** 2 + w[1] ** 2)>>
<<avg|average = sum(xi) / len(S10)>>
print([str(k) for k in xi], ok)
print(price, average, price + average)
```

```text
['0', '0', '0', '0', '0', '0', '0', '0', '2', '5/3'] True
1/18 11/30 19/45
```

- signed: O score com sinal de cada mensagem.
  Here: \(-1\) para I, \(-\tfrac23\) para J, pelo menos 1 para as outras oito.
- slack: Um número por mensagem: o quanto a regra dela é afrouxada. O \(\boldsymbol\xi\) em negrito é a lista inteira. O programa escolhe o menor que cada regra permite.
  Here: 2 para I, \(\tfrac53\) para J, 0 para o resto.
- rules: Toda mensagem tem que chegar a 1 menos a própria folga, e nenhuma folga é negativa.
  Here: as dez regras valem, então este candidato pode concorrer.
- price: \(\lambda\) vezes o comprimento de \(\mathbf w\) ao quadrado. O termo de viés \(b\) não entra.
  Here: \(0.1 \cdot \tfrac59 = \tfrac1{18}\).
- avg: As folgas somadas e divididas por \(m\), o número de mensagens.
  Here: \((2 + \tfrac53)/10 = \tfrac{11}{30}\).
- min (no code): O solver pode escolher \(\mathbf w\), \(b\) e todas as folgas, e devolve o \((\mathbf w, b)\) com o menor total.
  Here: o programa só avalia um candidato, a rua do mês passado, em \(\tfrac{19}{45} \approx 0.42\).
- all: **Ache o semiespaço que melhor equilibra duas coisas: pesos curtos e, na média, pouco faltando para o score com sinal 1.**
  Here: todo candidato paga alguma coisa em I e J.
:::

Agora, o solver nunca pagaria mais folga do que precisa. Para uma reta dada, a folga mais barata que vale é o quanto falta para 1, ou nada se não falta: \(\max\{0, 1 - \text{score com sinal}\}\), o maior desses dois números. Você já viu essa expressão. É a **perda hinge** da lição 12a, que a [lição 12b](../../12b-convex-learnability/3-page/3-page.html) usou como substituta para a contagem de erros.

**Afirmação (folga é perda hinge).** O soft-SVM é o mesmo problema que

\[ \min_{\mathbf w, b} \Big( \lambda\|\mathbf w\|^2 + L_S^{\text{hinge}}((\mathbf w, b)) \Big), \]
Tip: Ache os pesos e o termo de viés com o menor total de duas coisas: o preço do comprimento deles e o quanto, na média, as mensagens de treino ficam devendo para chegar a 1. As folgas deixam de ser coisa que se escolhe.

em que \(L_S^{\text{hinge}}\) é a perda hinge média na sequência de treino.

Então as folgas somem do problema, e o que sobra é um velho amigo: **um preço pelo comprimento de \(\mathbf w\) mais a perda média.** É a minimização da perda regularizada da [lição 13a](../../13a-stability/3-page/3-page.html).

::: fold Por que os dois problemas têm as mesmas respostas
Por extenso, com \((\mathbf x_i, y_i)\) um exemplo de treino:

::: formula
\[ \part{risk}{L_S^{\text{hinge}}((\mathbf w, b))} = \part{avg}{\frac1m\sum_{i=1}^m} \part{short}{\max\{0, \, 1 - \part{signed}{y_i(\langle \mathbf w, \mathbf x_i\rangle + b)}\}} \]

```python
S10 = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
       ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1),
       ((1, 2), 1), ((3, 1), -1)]
w, b = (2 / 3, -1 / 3), -1
<<signed|s = [y * (w[0] * x[0] + w[1] * x[1] + b) for x, y in S10]>>
<<short|hinge = [max(0.0, 1 - si) for si in s]>>
<<avg|risk = sum(hinge) / len(S10)>>
<<risk|print(round(risk, 4))>>
```

```text
0.3667
```

- signed: O score com sinal de um exemplo.
  Here: \(-1\) para I.
- short: O quanto ele fica devendo para chegar a 1, e 0 se não fica.
  Here: 2 para I.
- avg: Some na sequência de treino e divida por \(m\).
  Here: \((2 + \tfrac53)/10\).
- risk: O risco hinge: **o quanto, na média, as mensagens ficam devendo para chegar ao score com sinal 1.**
  Here: 0,3667.
:::

*Prova.* Fixe \((\mathbf w, b)\) e minimize o objetivo do soft-SVM só nas folgas. O objetivo é uma soma, e cada \(\xi_i\) aparece em exatamente um termo e num par de restrições, então dá para minimizar cada \(\xi_i\) separado. Escreva \(s_i = y_i(\langle \mathbf w, \mathbf x_i\rangle + b)\). As restrições sobre \(\xi_i\) são \(\xi_i \ge 0\) e \(\xi_i \ge 1 - s_i\), então \(\xi_i \ge \max\{0, 1 - s_i\}\), e o menor valor permitido é exatamente \(\max\{0, 1 - s_i\}\), a perda hinge do exemplo \(i\). Colocando as melhores folgas, o objetivo vira \(\lambda\|\mathbf w\|^2 + L_S^{\text{hinge}}((\mathbf w, b))\). Minimizar em \((\mathbf w, b, \boldsymbol\xi)\) é o mesmo que primeiro minimizar em \(\boldsymbol\xi\) para cada \((\mathbf w, b)\) e depois em \((\mathbf w, b)\), então os dois problemas têm os mesmos minimizadores em \((\mathbf w, b)\) e o mesmo valor ótimo. \(\blacksquare\)
:::

Mais um lance. Daqui para a frente, a gente cola um 1 na frente de cada mensagem, de modo que \(b\) vira só o primeiro peso e o problema é \(\min_{\mathbf w}\big(\lambda\|\mathbf w\|^2 + L_S^{\text{hinge}}(\mathbf w)\big)\). Isso quer dizer que agora \(b\) também conta no comprimento. Os números mudam um pouco, a ideia não, e a figura de cima já foi desenhada desse jeito: a reta dela é o score \((x_1 - x_2 - 1)/2\), que vem de \(\mathbf w = (-\tfrac12, \tfrac12, -\tfrac12)\). (O laboratório em que você joga mensagens fora, mais abaixo, deixa o \(b\) de fora, como na lição passada.)

::: pencil
A rua do mês passado ignora I e J completamente. Com o 1 colado e o \(b\) contando no comprimento, ela é \(\mathbf w = (-1, \tfrac23, -\tfrac13)\), e o risco hinge dela nas dez é \(\tfrac{11}{30}\). Quanto ela custa com \(\lambda = 0.1\), e por que o soft-SVM largou essa rua?

:::: answer Confira a sua resposta
\(\|\mathbf w\|^2 = 1 + \tfrac49 + \tfrac19 = \tfrac{14}9\), então o custo é \(0.156 + 0.367 = 0.522\), mais que os 0,475 da figura. A reta nova deixa E escorregar para dentro da margem, paga um pouco mais de folga e, com isso, compra um \(\mathbf w\) bem mais curto: é uma boa troca a esse preço.
::::
:::

## Quanto vale uma violação?

Agora tudo depende de \(\lambda\), e nenhuma fórmula conta o que ele faz tão bem quanto o seu próprio dedo. Abaixo estão as dez mensagens e um controle deslizante. Primeiro, o palpite.

[[lab]]

Quando o comprimento é caro (\(\lambda\) grande), \(\mathbf w\) encolhe, o espaço \(1/\|\mathbf w\|\) cresce, e a folga total também. (Num trecho do controle, a rua desenhada até estreita, porque o desenho mede a rua sem o \(b\).) Quando as violações são caras (\(\lambda\) pequeno), a reta se ajusta com mais força, até que, de 0,03 para baixo, é a rua do mês passado de novo, com I e J pagando tudo. **O preço não decide se I e J são um problema. Ele decide quanto do espaço de todos os outros você vai gastar com eles.**

O job da noite volta a devolver um filtro. Ainda faltam duas coisas: saber em quais mensagens ele se apoia e um número que você possa assinar.

## Quais mensagens seguram a rua?

A lição passada achou a rua mais larga entre as oito mensagens. De quantas dessas mensagens a rua precisa de verdade? Jogue algumas fora e veja.

[[lab-support]]

Então a maior parte das mensagens de treino não fez nada além de assistir. É daí que vem o nome **máquina de vetores de suporte** (*support vector machine*, SVM): a resposta é construída com as poucas mensagens que a seguram. E “construída” é no sentido literal.

**Teorema (vetores de suporte).** Seja \(\mathbf w_0\) a solução do hard-SVM homogêneo num \(S\) separável (o \(\mathbf w\) mais curto com \(y_i\langle\mathbf w, \mathbf x_i\rangle \ge 1\) para todo \(i\)), e seja \(Q = \{i : |\langle \mathbf w_0, \mathbf x_i\rangle| = 1\}\), as mensagens no meio-fio. Então existem números \(\alpha_i\), \(i \in Q\), com

::: formula
\[ \part{w}{\mathbf w_0} = \part{sum}{\sum_{i \in \part{set}{Q}}} \part{term}{\part{alpha}{\alpha_i} \mathbf x_i}. \]

```python
from fractions import Fraction as Fr

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
X = [(1,) + x for x, _ in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w0 = (Fr(-1), Fr(2, 3), Fr(-1, 3))
<<set|Q = [i for i, x in enumerate(X) if abs(dot(w0, x)) == 1]>>
<<alpha|alpha = {1: Fr(5, 18), 4: Fr(-10, 9), 6: Fr(-1, 6)}>>
<<sum|w = [sum(<<term|alpha[i] * X[i][k]>> for i in Q)>>
     <<sum|for k in range(3)]>>
<<w|print(["ABCDEFGH"[i] for i in Q], [str(c) for c in w])>>
```

```text
['B', 'E', 'G'] ['-1', '2/3', '-1/3']
```

- set: As posições cuja mensagem tem score exatamente \(+1\) ou \(-1\) com \(\mathbf w_0\).
  Here: B, E e G.
- alpha: Um número por mensagem do meio-fio. De onde saem esses três está na segunda dobra, mais abaixo.
  Here: \(\tfrac5{18}\) para B, \(-\tfrac{10}9\) para E, \(-\tfrac16\) para G. Os negativos são das mensagens ok.
- term: Uma mensagem com o 1 dela na frente, esticada ou virada pelo número dela.
  Here: \(\tfrac5{18}(1, 3, 0)\) para B.
- sum: Some esses termos só nas mensagens do meio-fio. Mais ninguém ganha termo.
  Here: três termos.
- w: A soma é o vetor de pesos do hard-SVM.
  Here: \((-1, \tfrac23, -\tfrac13)\), a rua da lição passada.
- all: **O vetor de pesos do hard-SVM é construído com as mensagens que estão na margem e com mais nada.**
  Here: B, E e G, e cinco mensagens que não apitam nada.
:::

Os \(\mathbf x_i\) com \(i \in Q\), as mensagens na margem, se chamam **vetores de suporte**.

Vale a pena recontar o truque da prova. Suponha que \(\mathbf w_0\) tivesse uma sobra que as mensagens do meio-fio não enxergam, um pedaço em ângulo reto com todas elas. Raspe um pouquinho dessa sobra. As mensagens do meio-fio nem percebem. Todas as outras tinham espaço de sobra, então uma raspada pequena o bastante não quebra regra nenhuma. E \(\mathbf w\) ficou mais curto, o que é impossível, porque \(\mathbf w_0\) já era o mais curto. Então não havia sobra.

Na sala de correio, isso vira uma receita: empurre na direção de B, que é spam, empurre para longe de E e G, que são ok, na medida certa, e você cai exatamente nos pesos. Um sinal de menos quer dizer “empurre para longe”.

[[diagram:support]]

::: fold A prova completa, e por que apagar as outras não muda nada
Primeiro, \(\mathbf w_0\) está bem definido quando \(S\) é separável. Ele **existe**: pegue qualquer \(\mathbf w'\) viável (que cumpre as restrições). Os vetores viáveis com \(\|\mathbf w\| \le \|\mathbf w'\|\) formam um conjunto fechado e limitado (cada restrição é um semiespaço fechado), esse conjunto não é vazio, e uma função contínua num conjunto fechado, limitado e não vazio atinge o mínimo. Ele é **único**: se \(\mathbf w\) e \(\mathbf w'\) fossem dois minimizadores diferentes, os dois de norma \(r\), o ponto médio deles seria viável (tire a média das duas desigualdades de restrição) e, pela identidade \(\|\tfrac{\mathbf w + \mathbf w'}2\|^2 = \tfrac12\|\mathbf w\|^2 + \tfrac12\|\mathbf w'\|^2 - \tfrac14\|\mathbf w - \mathbf w'\|^2\), teria norma ao quadrado \(r^2 - \tfrac14\|\mathbf w - \mathbf w'\|^2 < r^2\), o que contradiz a minimalidade.

Como \(\mathbf w_0\) é viável, \(y_i\langle\mathbf w_0, \mathbf x_i\rangle \ge 1 > 0\) para todo \(i\), então \(|\langle \mathbf w_0, \mathbf x_i\rangle| = y_i\langle\mathbf w_0, \mathbf x_i\rangle\). Assim, \(Q\) é o conjunto dos exemplos cuja restrição vale com igualdade, os que estão à distância exatamente \(1/\|\mathbf w_0\|\) do hiperplano, e todo outro exemplo tem \(y_i\langle\mathbf w_0, \mathbf x_i\rangle > 1\).

*Prova.* Seja \(V\) o espaço gerado pelos vetores de suporte, o conjunto de todas as combinações lineares de \(\{\mathbf x_i : i \in Q\}\).

::: steps
**Separe os pesos.** Escreva \(\mathbf w_0 = \mathbf p + \mathbf r\) com \(\mathbf p \in V\) e \(\langle \mathbf r, \mathbf x_i\rangle = 0\) para todo \(i \in Q\). O teorema diz exatamente que \(\mathbf r = \mathbf 0\). Suponha que não seja, e pegue \(\mathbf w_t = \mathbf w_0 - t\mathbf r\) com \(0 < t \le 1\).
Why: todo vetor se divide numa parte em \(V\) (a projeção ortogonal dele) e numa parte perpendicular a \(V\) inteiro.

**Os vetores de suporte não percebem.** Para \(i \in Q\), \(y_i\langle\mathbf w_t, \mathbf x_i\rangle = y_i\langle\mathbf w_0, \mathbf x_i\rangle - t\,y_i\langle\mathbf r, \mathbf x_i\rangle = 1 - 0 = 1\).
Why: \(\mathbf r\) é perpendicular a \(\mathbf x_i\), então as restrições deles continuam valendo.

**Os outros têm espaço de sobra.** Para \(i \notin Q\), \(y_i\langle\mathbf w_t, \mathbf x_i\rangle \ge y_i\langle\mathbf w_0, \mathbf x_i\rangle - t|\langle\mathbf r, \mathbf x_i\rangle|\), que continua sendo pelo menos 1 enquanto \(t|\langle\mathbf r, \mathbf x_i\rangle| \le y_i\langle\mathbf w_0, \mathbf x_i\rangle - 1\), um número positivo. Então algum \(t \in (0, 1]\) serve para todos de uma vez, e \(\mathbf w_t\) é viável.
Why: os exemplos são em número finito, então o menor entre um número finito de valores permitidos de \(t\) ainda é positivo.

**Mas ele é mais curto.** \(\|\mathbf w_t\|^2 = \|\mathbf w_0\|^2 - 2t\langle\mathbf w_0, \mathbf r\rangle + t^2\|\mathbf r\|^2\). Como \(\mathbf p \in V\) e \(\mathbf r\) é perpendicular a \(V\), \(\langle\mathbf p, \mathbf r\rangle = 0\), então \(\langle\mathbf w_0, \mathbf r\rangle = \|\mathbf r\|^2\). Logo, \(\|\mathbf w_t\|^2 = \|\mathbf w_0\|^2 - (2t - t^2)\|\mathbf r\|^2 < \|\mathbf w_0\|^2\).
Why: a primeira linha é o \((a + c)^2\) das setas, e \(2t - t^2 = t(2 - t) > 0\) quando \(0 < t \le 1\).
:::

Um vetor viável mais curto que o minimizador é uma contradição, então \(\mathbf r = \mathbf 0\) e \(\mathbf w_0 = \mathbf p \in V\). \(\blacksquare\)

Um caso de borda sai de graça: com pelo menos um exemplo, \(Q\) não pode ser vazio. Se fosse, \(V = \{\mathbf 0\}\), e o teorema daria \(\mathbf w_0 = \mathbf 0\), que viola todas as restrições.

A prova que se vê nos livros usa outra coisa, uma ferramenta geral de otimização, as **condições de Fritz John**: num mínimo com restrições (sob uma condição leve sobre elas, que restrições lineares como as nossas sempre cumprem), o gradiente do objetivo, aqui \(2\mathbf w_0\), é uma combinação dos gradientes das restrições justas, aqui \(-y_i\mathbf x_i\). A gente não vai provar essa ferramenta.

**E o apagar.** Tire uma mensagem com \(y_i\langle\mathbf w_0, \mathbf x_i\rangle > 1\) e suponha que algum \(\mathbf w'\) obedeça a todas as outras regras e seja mais curto que \(\mathbf w_0\). Dê um passo pequeno de \(\mathbf w_0\) na direção de \(\mathbf w'\): em \((1 - t)\mathbf w_0 + t\mathbf w'\), as outras regras valem (as duas pontas obedecem), a mensagem tirada ainda cumpre a regra dela (ela tinha espaço, e \(t\) é pequeno), e o comprimento é no máximo \((1 - t)\|\mathbf w_0\| + t\|\mathbf w'\| < \|\mathbf w_0\|\). Isso ganharia de \(\mathbf w_0\) com todas as mensagens, o que nada consegue. Então \(\mathbf w_0\) continua sendo a resposta. O mesmo passo funciona com um termo de viés livre, como no laboratório, desde que continuem os dois rótulos (ande com \(b\) junto com \(\mathbf w\)). E o termo de viés também fica preso: com os dois rótulos presentes, um \(\mathbf w\) mais curto só tem um \(b\), porque, se dois valores servissem, o do meio deixaria toda mensagem com espaço de sobra, e \(\mathbf w\) poderia encolher. Repita tudo, uma mensagem de cada vez.
:::

De onde saem \(\tfrac5{18}\), \(-\tfrac{10}9\) e \(-\tfrac16\)? De um segundo problema, o **dual**, que acha um coeficiente por mensagem. Está tudo no próximo bloco dobrado, e você pode seguir a lição sem ele. Mas leve um fato com você: **o dual só olha para os produtos internos \(\langle \mathbf x_i, \mathbf x_j\rangle\) entre as mensagens.** Logo você vai querer isso.

::: fold De onde vêm os coeficientes: o problema dual
Este trecho é a álgebra mais pesada da lição. Ele vai em cinco passos, para o programa homogêneo.

**Passo 1: esconda as restrições dentro de um max.** Defina

::: formula
\[ \part{g}{g(\mathbf w)} = \part{max}{\max_{\boldsymbol\alpha \in \mathbb R^m : \boldsymbol\alpha \ge \mathbf 0}} \; \part{sum}{\sum_{i=1}^m} \part{alpha}{\alpha_i} \part{short}{(1 - y_i\langle\mathbf w, \mathbf x_i\rangle)}. \]

```python
S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))

def inner(w, alpha):
    <<short|short = [1 - y * dot(w, x) for x, y in zip(X, Y)]>>
    <<sum|return sum(<<alpha|a>> * s for a, s in zip(alpha, short))>>

for w in [(-1, 2 / 3, -1 / 3), (0, 0, 0)]:
    <<max|sums = [inner(w, <<alpha|[a] * 8>>) for a in (0, 1, 10, 100)]>>
    <<g|print([round(v, 2) for v in sums])>>
```

```text
[0.0, -2.33, -23.33, -233.33]
[0, 8, 80, 800]
```

- short: O quanto o exemplo \(i\) fica devendo para chegar ao score com sinal 1. É negativo quando a regra vale com sobra.
  Here: em \(\mathbf w_0\), as oito faltas somam \(-\tfrac73\). Em \(\mathbf w = \mathbf 0\), cada uma é 1.
- alpha: Um peso não negativo em cada falta. \(\boldsymbol\alpha \ge \mathbf 0\) quer dizer que toda entrada da lista é pelo menos 0.
  Here: o programa testa pesos iguais a \(a\).
- sum: A soma ponderada das faltas.
  Here: \(-\tfrac73 a\) em \(\mathbf w_0\), e \(8a\) em \(\mathbf 0\).
- max: Um adversário escolhe os pesos para deixar essa soma a maior possível.
  Here: em \(\mathbf w_0\), o melhor é 0. Em \(\mathbf 0\), não existe melhor.
- g: O valor que o adversário alcança.
  Here: o programa só testa alguns pesos.
- all: **\(g\) é a maior multa que um adversário consegue cobrar por regras quebradas.**
  Here: nada para um \(\mathbf w\) que cumpre as regras, e sem limite para um que não cumpre.
:::

No geral: se \(\mathbf w\) cumpre todas as restrições, cada falta é no máximo 0, então todo termo com \(\alpha_i \ge 0\) é no máximo 0, e o máximo é 0, alcançado em \(\boldsymbol\alpha = \mathbf 0\). Se alguma restrição falha, a falta dela é positiva, e mandar aquele \(\alpha_i\) para o infinito (com os outros em 0) deixa a soma tão grande quanto você quiser, então \(g(\mathbf w) = \infty\). Logo, o hard-SVM é o problema sem restrições \(\min_{\mathbf w}\big(\|\mathbf w\|^2 + g(\mathbf w)\big)\).

**Passo 2: um min de um max.** Dividir o objetivo por dois não muda o minimizador, e \(\tfrac12 g = g\) porque \(g\) só vale 0 ou \(\infty\). Então o hard-SVM tem a mesma solução que

\[ \min_{\mathbf w} \max_{\boldsymbol\alpha \ge \mathbf 0} \Big( \tfrac12\|\mathbf w\|^2 + \sum_{i=1}^m \alpha_i(1 - y_i\langle\mathbf w, \mathbf x_i\rangle) \Big). \]
Tip: Primeiro você escolhe os pesos, depois um adversário escolhe o α dele para punir toda regra quebrada. Você quer os pesos cujo pior caso custe menos. As respostas são as mesmas do hard-SVM.

**Passo 3: troque a ordem.** Trocar o min e o max de lugar só pode baixar o valor:

\[ \min_{\mathbf w}\max_{\boldsymbol\alpha \ge \mathbf 0}(\cdots) \;\ge\; \max_{\boldsymbol\alpha \ge \mathbf 0}\min_{\mathbf w}(\cdots). \]
Tip: O valor quando quem minimiza se compromete primeiro é pelo menos o valor quando quem maximiza se compromete primeiro.

Os pontinhos são a mesma expressão dos dois lados. Na esquerda, quem minimiza joga primeiro e quem maximiza responde. Na direita, quem maximiza tem que se comprometer primeiro. Essa desigualdade, que vale para qualquer função de duas variáveis, é a **dualidade fraca**, e provar isso é um dos problemas desta lição. Para o hard-SVM vale uma coisa mais forte, a **dualidade forte**: os dois lados são iguais. A gente enuncia sem provar, porque é um resultado conhecido de otimização convexa. O lado direito é o **problema dual**.

[[diagram:duality]]

**Passo 4: resolva a minimização de dentro.** Com \(\boldsymbol\alpha\) fixo, a função de dentro, em \(\mathbf w\), é \(\tfrac12\|\mathbf w\|^2\) mais uma função linear: ela é convexa e diferenciável, então fica no mínimo exatamente onde o gradiente zera. O gradiente é \(\mathbf w - \sum_i\alpha_i y_i\mathbf x_i\), então

\[ \mathbf w = \sum_{i=1}^m \alpha_i y_i \mathbf x_i. \]
Tip: O melhor vetor de pesos é a soma das mensagens de treino, cada uma multiplicada pelo peso dual e pelo rótulo dela.

**Com os pesos duais fixos, o melhor \(\mathbf w\) é a soma das mensagens, cada uma multiplicada pelo peso e pelo rótulo dela.** Aqui os \(\alpha_i\) não são negativos, e o rótulo leva o sinal. No teorema lá de cima, o sinal ia dentro do \(\alpha_i\), e por isso E e G ficavam negativos lá.

**Passo 5: substitua.** Ponha esse \(\mathbf w\) de volta. Como \(\sum_i\alpha_i y_i\langle\mathbf w, \mathbf x_i\rangle = \langle\mathbf w, \sum_i\alpha_i y_i\mathbf x_i\rangle = \|\mathbf w\|^2\), o objetivo vira \(\tfrac12\|\mathbf w\|^2 + \sum_i\alpha_i - \|\mathbf w\|^2\). Abrindo \(\|\mathbf w\|^2\) um par de termos de cada vez (o produto interno de duas somas é a soma dos produtos internos dos termos), sai o problema dual:

::: formula
\[ \part{max}{\max_{\boldsymbol\alpha \in \mathbb R^m : \boldsymbol\alpha \ge \mathbf 0}} \Big( \part{total}{\sum_{i=1}^m \alpha_i} - \part{half}{\frac12} \part{pairs}{\sum_{i=1}^m\sum_{j=1}^m \alpha_i\alpha_j y_i y_j \part{dot}{\langle\mathbf x_j, \mathbf x_i\rangle}} \Big). \]

```python
from fractions import Fraction as Fr

X = [(1, 3, 0), (1, 0, 0), (1, 1, 2)]      # B, E, G
Y = [1, -1, -1]
alpha = [Fr(5, 18), Fr(10, 9), Fr(1, 6)]
<<dot|K = [[sum(a * b for a, b in zip(u, v)) for v in X] for u in X]>>
<<pairs|pairs = sum(alpha[i] * alpha[j] * Y[i] * Y[j] * <<dot|K[i][j]>>>>
            <<pairs|for i in range(3) for j in range(3))>>
<<total|total = sum(alpha)>>
value = total - <<half|pairs / 2>>
print(total, pairs, value)
```

```text
14/9 14/9 7/9
```

- dot: O produto interno de duas mensagens. É tudo o que o dual sabe sobre elas.
  Here: \(\langle B, E\rangle = 1\).
- pairs: Todos os pares de posições, com pesos. É o \(\|\mathbf w\|^2\) escrito par por par.
  Here: \(\tfrac{14}9\), o comprimento de \(\mathbf w_0\) ao quadrado. As mensagens que ficaram de fora têm peso 0.
- total: Os pesos somados.
  Here: \(\tfrac{14}9\).
- half: Sai metade da soma dos pares.
  Here: \(\tfrac{14}9 - \tfrac79 = \tfrac79\).
- max (no code): Tente todos os pesos não negativos e fique com o melhor.
  Here: o programa avalia os vencedores. O solver logo abaixo acha esses pesos.
- all: **Escolha pesos não negativos para que o total deles, menos a metade do comprimento ao quadrado do vetor que eles constroem, seja o maior possível.**
  Here: \(\tfrac79\), que também é \(\tfrac12\|\mathbf w_0\|^2\).
:::

**Um solver.** Fixe todo \(\alpha_j\) menos o \(\alpha_i\). Aumentar \(\alpha_i\) num passo \(s\) move \(\mathbf w\) em \(s y_i\mathbf x_i\), então o valor dual \(\sum_j\alpha_j - \tfrac12\|\mathbf w\|^2\) muda em \(s(1 - y_i\langle\mathbf w, \mathbf x_i\rangle) - \tfrac12 s^2\|\mathbf x_i\|^2\) (abra o quadrado, usando \(y_i^2 = 1\)). É uma parábola virada para baixo em \(s\), com o topo em \(s = (1 - y_i\langle\mathbf w, \mathbf x_i\rangle)/\|\mathbf x_i\|^2\), e cortar o novo \(\alpha_i\) em 0 mantém o valor permitido. Passando pelas coordenadas várias e várias vezes, você sobe até o máximo. Isso é a **ascensão dual por coordenadas**, um solver conhecido.

O soft-SVM pede uma mudança só. Repetindo a dedução com as folgas, sai um dual cuja única diferença é um teto: cada \(\alpha_i\) tem que ficar entre 0 e \(1/(2\lambda m)\), então a atualização corta nas duas pontas. (Com esse dual, continua valendo \(\mathbf w = \sum_i\alpha_i y_i\mathbf x_i\).) Aqui estão os dois, nas oito e nas dez:

```python
S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1),
     ((1, 2), 1), ((3, 1), -1)]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))

def ascend(S, ceiling):
    X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
    alpha, w = [0.0] * len(S), [0.0] * 3
    for sweep in range(20000):
        for i in range(len(S)):
            gap = 1 - Y[i] * dot(w, X[i])
            new = alpha[i] + gap / dot(X[i], X[i])
            new = min(ceiling, max(0.0, new))
            step = (new - alpha[i]) * Y[i]
            w = [c + step * xk for c, xk in zip(w, X[i])]
            alpha[i] = new
    print([round(a, 4) for a in alpha])
    print([round(c, 4) for c in w], round(dot(w, w) / 2, 4),
          round(sum(alpha) - dot(w, w) / 2, 4))

ascend(S[:8], float("inf"))           # hard-SVM
ascend(S, 1 / (2 * 0.1 * 10))         # soft-SVM, lambda = 0.1
```

Ele imprime

```
[0.0, 0.2778, 0.0, 0.0, 1.1111, 0.0, 0.1667, 0.0]
[-1.0, 0.6667, -0.3333] 0.7778 0.7778
[0.0, 0.5, 0.125, 0.0, 0.5, 0.125, 0.5, 0.0, 0.5, 0.5]
[-0.5, 0.5, -0.5] 0.375 2.375
```

As duas primeiras linhas são o hard-SVM: peso só em B, E e G, e o primal e o dual concordam em \(\tfrac79\), como a dualidade forte promete. As duas últimas são o soft-SVM com \(\lambda = 0.1\). O valor dual dele, 2,375, é o objetivo 0,475 dividido por \(2\lambda\): é o mesmo problema medido em outra unidade. (O 0,375 é só a metade do comprimento ao quadrado, sem as folgas.)
:::

O soft-SVM também constrói os pesos com mensagens, e a turma é maior. Com \(\lambda = 0.1\) nas dez, B, C, E, F, G, I e J levam peso. Vamos chamar essas de **puxadoras**, porque são elas que puxam a reta. As puxadoras só podem sair das mensagens que estão na margem ou dentro dela, inclusive as que pagam folga, então as mensagens que quebram as regras têm voz na reta. **Mas estar ali não obriga ninguém a ter voz.** A está exatamente na margem e não puxa nada: apague A, rode o soft-SVM nas outras nove, e a reta não se mexe. Então separe três nomes: **vetores de suporte** são as mensagens no meio-fio do hard-SVM, a **turma da margem** do soft-SVM é todo mundo em cima ou dentro da margem, e as **puxadoras** são as que têm número diferente de zero.

## Um número que dá para assinar

O pessoal de operações quer uma promessa por escrito, antes do treino. A do hard-SVM precisava de mensagens separáveis. Sobrou alguma coisa?

Sobrou, e você já tem. O soft-SVM é minimização da perda regularizada, e a [lição 13b](../../13b-strong-convexity/3-page/3-page.html) assinou uma promessa para isso, a **desigualdade de oráculo**. Ela pede duas coisas da perda: que seja convexa e que tenha um limite de velocidade (seja Lipschitz). A hinge passa nas duas. Ela é o maior entre dois pedaços planos, então é convexa. E, se você empurrar \(\mathbf w\) uma distância \(t\), a hinge de uma mensagem anda no máximo \(t\) vezes o comprimento da mensagem. Então, se nenhuma mensagem é mais comprida que \(\rho\), o raio das mensagens faz dois serviços: ele é também o limite de velocidade.

Isso dá a promessa. Fixe um vetor de pesos \(\mathbf u\) qualquer antes de ver os dados, um **comparador**. Então, na média sobre a sequência de treino, o risco hinge do soft-SVM em mensagens novas é no máximo a soma de três coisas: **quanto custam as violações do comparador, quanto você paga pelos pesos compridos dele e quanto você paga por ter poucos rótulos.** (As mensagens não passam de \(\rho\), e não há termo de viés fora dos pesos.)

::: formula
\[ \part{left}{\mathbb E_{S \sim \mathcal D^m}\big[L^{\text{hinge}}_{\mathcal D}(A(S))\big]} \le \part{best}{L^{\text{hinge}}_{\mathcal D}(\mathbf u)} + \part{pen}{\lambda\|\mathbf u\|^2} + \part{est}{\frac{2\rho^2}{\lambda m}}. \]

```python
import math

hinge_u, norm2_u = 0.04, 4     # o comparador u, comprimento 2
rho, m = 5, 10_000
lam = math.sqrt(2 * rho ** 2 / (norm2_u * m))
<<best|best = hinge_u>>
<<pen|penalty = lam * norm2_u>>
<<est|estimate = 2 * rho ** 2 / (lam * m)>>
<<left|print(round(lam, 4), best, round(penalty, 4),>>
      <<left|round(estimate, 4), round(best + penalty + estimate, 4))>>
```

```text
0.0354 0.04 0.1414 0.1414 0.3228
```

- left: \(A(S)\) é o que o soft-SVM devolve na sequência de treino \(S\). \(L^{\text{hinge}}_{\mathcal D}\) é a perda hinge média dele em mensagens novas de \(\mathcal D\), e \(\mathbb E\) tira a média disso sobre todas as sequências de treino que você poderia ter sorteado.
  Here: é o número que está sendo prometido.
- best: As violações do seu comparador: o que o próprio \(\mathbf u\) perde em mensagens novas.
  Here: 0,04.
- pen: Pesos compridos: \(\lambda\) vezes o comprimento de \(\mathbf u\) ao quadrado. Cresce com \(\lambda\).
  Here: \(0.0354 \cdot 4 \approx 0.141\).
- est: Poucos rótulos: o máximo de overfitting que o aprendiz sofre, na média. Encolhe com um \(\lambda\) maior e com mais rótulos.
  Here: \(50/354 \approx 0.141\).
- all: **Na média, o aprendiz é quase tão bom quanto \(\mathbf u\): você paga pelo comprimento de \(\mathbf u\), mais um termo que encolhe com mais rótulos.**
  Here: no máximo 0,323 com 10.000 rótulos.
:::

A hinge nunca cobra menos do que um erro vale (foi isso que fez dela uma substituta), então o mesmo teto vale para a chance de um rótulo errado. E os dois preços puxam um contra o outro: um \(\lambda\) grande infla o dos pesos compridos, um pequeno infla o dos poucos rótulos. Digamos que você aceite comparar com qualquer \(\mathbf u\) de comprimento no máximo \(B\). Equilibre os dois, com \(\lambda = \sqrt{2\rho^2/(B^2 m)}\) (foi o que o programa de cima fez), e sai

::: formula
\[ \part{risk}{\mathbb E_{S}\big[L^{0-1}_{\mathcal D}(A(S))\big]} \le \part{best}{\min_{\mathbf w : \|\mathbf w\| \le B} L^{\text{hinge}}_{\mathcal D}(\mathbf w)} + \part{cost}{\sqrt{\frac{8\rho^2 B^2}{m}}}. \]

```python
import math

rho, B, m = 5, 2, 10_000
<<best|best_hinge = 0.04>>             # o melhor até o comprimento B
<<cost|cost = math.sqrt(8 * rho ** 2 * B ** 2 / m)>>
<<risk|print(round(cost, 4), round(best_hinge + cost, 4))>>
```

```text
0.2828 0.3228
```

- best: O menor risco hinge que um vetor de pesos de comprimento até \(B\) alcança em mensagens novas. Você não chega a ver esse número, porque ele é uma propriedade das mensagens.
  Here: digamos 0,04.
- cost: Os dois preços juntos: cresce com o raio e com o orçamento, e encolhe como um sobre a raiz quadrada de \(m\).
  Here: \(\sqrt{8 \cdot 25 \cdot 4/10{,}000} \approx 0.283\).
- risk: A chance de um rótulo errado em mensagens novas, na média sobre as sequências de treino.
  Here: no máximo 0,323.
- all: **Na média, o erro em mensagens novas é no máximo o melhor risco hinge dentro do seu orçamento de comprimento, mais o custo de aprender.**
  Here: os mesmos 0,3228 de antes.
:::

Procure o \(d\), o número de palavras. Ele não está lá. **Então cinquenta mil palavras não custam mais rótulos que cinquenta, e dá para contar a um amigo o porquê em três lances.**

1. **Uma mensagem de treino só consegue empurrar os pesos até certo ponto.** Troque essa mensagem por outra, e \(\mathbf w\) se move no máximo \(2\rho/(\lambda m)\), como a lição 13b mostrou. Com mais rótulos, ou um \(\lambda\) maior, o empurrão encolhe.
2. **Um empurrão nos pesos só aparece na perda através do comprimento de uma mensagem.** A hinge muda no máximo o empurrão vezes esse comprimento, então, na média, o overfitting é no máximo \(2\rho^2/(\lambda m)\): o preço dos poucos rótulos.
3. **O comprimento de uma mensagem não sabe o tamanho do dicionário.** Pegue uma mensagem que usa 25 palavras, cada uma um sim ou não. O comprimento dela é \(\sqrt{25} = 5\), tenha o dicionário cinquenta palavras ou cinquenta milhões: todas as outras entradas são zeros, e zero não soma nada a um comprimento.

Então a quantidade de rótulos que a promessa pede cresce com \((\rho B)^2\): o raio medido em margens, ao quadrado (uma margem de \(1/B\) cabe em \(\rho\) exatamente \(\rho B\) vezes). O porém está no \(B\). Se a regra que acerta de verdade precisa espalhar peso por milhares de palavras, \(B\) é grande, e a promessa fica cara.

Dois cuidados antes de assinar: esta é uma promessa na média sobre as sequências de treino, e não “com probabilidade \(1 - \delta\)” como a do hard-SVM. E ela fala de mensagens que não passam de \(\rho\), com o \(b\), se houver, contado dentro de \(\mathbf w\) (e aí o 1 da frente também conta dentro de \(\rho\)).

::: fold O teorema exato, e a prova em três lances
**Teorema (a complexidade amostral do soft-SVM depende da norma, e não da dimensão).** Seja \(\mathcal X = \{\mathbf x \in \mathbb R^d : \|\mathbf x\| \le \rho\}\), seja \(\mathcal D\) uma distribuição sobre \(\mathcal X \times \{\pm1\}\), e seja \(A(S)\) a solução do soft-SVM homogêneo em \(S \sim \mathcal D^m\) com parâmetro \(\lambda\). Então, para todo \(\mathbf u\),

\[ \mathop{\mathbb E}_{S\sim\mathcal D^m}\left[L_{\mathcal D}^{\text{hinge}}(A(S))\right] \le L_{\mathcal D}^{\text{hinge}}(\mathbf u) + \lambda\|\mathbf u\|^2 + \frac{2\rho^2}{\lambda m}, \]
Tip: Na média sobre as sequências de treino, o risco hinge do aprendiz é no máximo o do comparador, mais o preço do comprimento do comparador, mais o preço dos poucos rótulos.

e a mesma cota vale para o risco verdadeiro 0-1 esperado \(\mathbb E_S[L_{\mathcal D}^{0-1}(A(S))]\). Além disso, para todo \(B > 0\), escolher \(\lambda = \sqrt{2\rho^2/(B^2m)}\) dá

\[ \mathop{\mathbb E}_{S\sim\mathcal D^m}\left[L_{\mathcal D}^{0-1}(A(S))\right] \le \mathop{\mathbb E}_{S\sim\mathcal D^m}\left[L_{\mathcal D}^{\text{hinge}}(A(S))\right] \le \min_{\mathbf w : \|\mathbf w\| \le B} L_{\mathcal D}^{\text{hinge}}(\mathbf w) + \sqrt{\frac{8\rho^2B^2}{m}}. \]
Tip: Na média, a taxa de erro é no máximo o risco hinge, que é no máximo o melhor risco hinge dentro do orçamento de comprimento mais um custo só, que encolhe quando entram mais rótulos.

*Prova.*

::: steps
**A desigualdade de oráculo.** O soft-SVM é minimização da perda regularizada com a perda hinge, que é convexa e \(\rho\)-Lipschitz em todo exemplo de \(\mathcal X \times \{\pm1\}\) (próximo bloco dobrado). A garantia da lição 13b se aplica palavra por palavra com \(L_{\mathcal D} = L_{\mathcal D}^{\text{hinge}}\), e é a primeira fórmula.
Why: essas são as duas únicas condições dela.

**Da hinge para a 0-1.** Escreva \(s = y\langle\mathbf w, \mathbf x\rangle\). Se \(s \le 0\), a perda 0-1 é no máximo 1 e a perda hinge é \(1 - s \ge 1\). Se \(s > 0\), a perda 0-1 é 0 e a perda hinge não é negativa. Então \(L_{\mathcal D}^{0-1}(\mathbf w) \le L_{\mathcal D}^{\text{hinge}}(\mathbf w)\) para todo \(\mathbf w\).
Why: uma desigualdade que vale em todo exemplo continua valendo depois da média, sobre \(\mathcal D\) e depois sobre \(S\).

**Escolha \(\lambda\).** Para \(\|\mathbf u\| \le B\), temos \(\lambda\|\mathbf u\|^2 \le \lambda B^2\). Com \(\lambda = \sqrt{2\rho^2/(B^2m)}\), tanto \(\lambda B^2\) quanto \(2\rho^2/(\lambda m)\) são iguais a \(\sqrt{2\rho^2B^2/m}\), então a soma é \(\sqrt{8\rho^2B^2/m}\). A cota vale para todo \(\mathbf u\) da bola, então vale para o melhor.
Why: \(c = \sqrt{c^2}\) para \(c\) positivo põe e tira os fatores das raízes. E, em \(a\lambda + c/\lambda\) com \(a, c > 0\), o ponto onde os dois termos se cruzam é o mínimo, então nenhum outro \(\lambda\) se sai melhor para esse \(B\). \(\blacksquare\)
:::

A desigualdade de Markov transforma uma média como essa numa frase com probabilidade \(1 - \delta\), mas uma frase grosseira: ela divide o teto inteiro por \(\delta\). E repare do que a cota é feita: de \(\rho\), do orçamento \(B\) (ele faz o papel de \(1/\gamma\), já que um separador de comprimento \(B\) no nível de score 1 tem margem \(1/B\)) e, quando as mensagens não são separáveis, do melhor risco hinge dentro desse comprimento.

O \(\lambda\) da fórmula, uma busca por força bruta em \(\lambda\) e a forma fechada concordam, com \(\rho = 5\), \(B = 2\) e um risco hinge de 0,04:

```python
import math

rho, B, hinge_u = 5, 2, 0.04
for m in (10_000, 50_000):
    lam = math.sqrt(2 * rho ** 2 / (B ** 2 * m))
    def bound(l):
        return hinge_u + l * B ** 2 + 2 * rho ** 2 / (l * m)
    grid = min(bound(k / 1e5) for k in range(1, 10 ** 4))
    closed = hinge_u + math.sqrt(8 * rho ** 2 * B ** 2 / m)
    print(m, round(lam, 4), round(bound(lam), 4),
          round(grid, 4), round(closed, 4))
```

Ele imprime `10000 0.0354 0.3228 0.3228 0.3228` e `50000 0.0158 0.1665 0.1665 0.1665`.
:::

::: fold A hinge é convexa e nunca é mais íngreme que o comprimento da mensagem
Uma função \(f\) é **convexa** quando o valor numa mistura é no máximo a mistura dos valores: \(f(t\mathbf w + (1-t)\mathbf u) \le t f(\mathbf w) + (1-t)f(\mathbf u)\) para todos \(\mathbf w, \mathbf u\) e \(t \in [0, 1]\). Ela é **\(\rho\)-Lipschitz** quando \(|f(\mathbf w) - f(\mathbf u)| \le \rho\|\mathbf w - \mathbf u\|\) (as duas da lição 12a).

**Convexa.** Para um exemplo fixo, \(\mathbf w \mapsto 1 - y\langle\mathbf w, \mathbf x\rangle\) (leia \(\mapsto\) como “leva \(\mathbf w\) em”) é uma função linear mais uma constante, e a hinge é o maior entre ela e a constante 0. O máximo de duas funções convexas é convexo: numa mistura, cada uma das duas é no máximo a mistura dos próprios valores, e cada uma dessas é no máximo a mistura dos máximos. A hinge de E, \(\max\{0, 1 + b\}\), com \(b\) o primeiro peso, vale 0,5 na solução do soft-SVM, 1 em \(\mathbf 0\) e 0,75 no meio do caminho: no trecho inclinado, a hinge é uma reta.

**Afirmação (a perda hinge é Lipschitz).** Para um exemplo fixo \((\mathbf x, y)\) com \(y \in \{\pm1\}\), a função \(f(\mathbf w) = \max\{0, 1 - y\langle\mathbf w, \mathbf x\rangle\}\) é \(\|\mathbf x\|\)-Lipschitz.

*Prova.* Primeiro, para todos os reais \(a\) e \(c\), \(|\max\{0,a\} - \max\{0,c\}| \le |a - c|\). Se os dois são no máximo 0, o lado esquerdo é 0. Se os dois são positivos, os dois lados são iguais. Se \(a > 0 \ge c\), o lado esquerdo é \(a\), e \(a \le a - c\) porque \(c \le 0\). O caso \(c > 0 \ge a\) é o mesmo com os papéis trocados. Agora pegue \(a = 1 - y\langle\mathbf w, \mathbf x\rangle\) e \(c = 1 - y\langle\mathbf u, \mathbf x\rangle\), de modo que \(a - c = y\langle\mathbf u - \mathbf w, \mathbf x\rangle\). Então

\[ |f(\mathbf w) - f(\mathbf u)| \le |y|\,|\langle\mathbf u - \mathbf w, \mathbf x\rangle| \le \|\mathbf u - \mathbf w\|\,\|\mathbf x\|, \]
Tip: A mudança na hinge é no máximo o tamanho de um produto interno, e por Cauchy e Schwarz ele é no máximo a distância entre os dois vetores de pesos vezes o comprimento da mensagem.

usando \(|y| = 1\) e a desigualdade de Cauchy–Schwarz da [lição 9a](../../09a-halfspaces-perceptron/3-page/3-page.html), \(|\langle\mathbf a, \mathbf b\rangle| \le \|\mathbf a\|\,\|\mathbf b\|\). \(\blacksquare\)

Cem mil tentativas ao acaso nos dois fatos. A primeira coisa impressa diz se alguma mistura custou mais do que o permitido. A segunda é a maior inclinação vista, como fração de \(\|\mathbf x\|\):

```python
import math, random

rng = random.Random(0)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
hinge = lambda w, x, y: max(0, 1 - y * dot(w, x))
worst, steepest = -1.0, 0.0
for _ in range(100_000):
    x, w, u = ([rng.uniform(-2, 2) for _ in "abc"] for _ in "xwu")
    y, t = rng.choice((1, -1)), rng.random()
    mix = [t * a + (1 - t) * c for a, c in zip(w, u)]
    ends = t * hinge(w, x, y) + (1 - t) * hinge(u, x, y)
    worst = max(worst, hinge(mix, x, y) - ends)
    gap = abs(hinge(w, x, y) - hinge(u, x, y))
    ratio = gap / (math.sqrt(dot(x, x)) * math.dist(w, u))
    steepest = max(steepest, ratio)
print(worst <= 1e-12, round(steepest, 4))
```

Ele imprime `True 0.9998`.
:::

## Margem ou dimensão?

::: talk
**Dimensão:** Cinquenta mil palavras. Eu sou a quantidade delas, e quem cobra os rótulos sou eu.

**Margem:** Cobra, mas nas piores mensagens que alguém conseguir montar. Mensagem curta, decidida por umas poucas dezenas de palavras, não é desse tipo.

**Dimensão:** A minha cota vale sem você precisar torcer para as mensagens serem desse jeito.

**Margem:** Não precisa. A minha pede pesos curtos com pouca perda, e não liga para quantas de vocês existem.

**Dimensão:** E se a verdade precisar de pesos muito compridos?

**Margem:** Aí você ganha. Preferir os curtos é uma aposta.
:::

Vamos pôr números nisso, com o nosso tipo de feature: um sim ou não por palavra do dicionário, o que se chama de **bag of words** (saco de palavras). Pegue mensagens compridas, que usam até 100 palavras diferentes, de modo que \(\rho^2 = 100\), e um filtro cujos pesos não precisem passar de comprimento 10, de modo que \(B^2 = 100\). Então \(\rho^2B^2 = 10{,}000\). Agora deixe o dicionário ter \(d = 100{,}000\) palavras.

O erro de estimação pelo caminho da VC encolhe como \(\sqrt{d/m}\), e o do caminho da margem, como \(\sqrt{\rho^2 B^2/m}\). O segundo é \(\sqrt{10}\) vezes menor em todo \(m\), então ele chega ao mesmo valor com um décimo dos rótulos. Isso compara como dois tetos escalam, tirando as constantes, e não quantos rótulos as mensagens pedem de verdade. Aumente o dicionário, e a diferença aumenta junto.

[[diagram:bounds]]

::: fold A mesma comparação como programa
```python
import math

d, rho2_B2 = 100_000, 10_000
for m in (10**5, 10**6, 10**7):
    print(m, round(math.sqrt(d / m), 3),
          round(math.sqrt(rho2_B2 / m), 3))
```

Ele imprime `100000 1.0 0.316`, `1000000 0.316 0.1` e `10000000 0.1 0.032`.
:::

A lição 5 avisou que nada vem de graça. Tem mensagens que só dá para separar com uma reta que passa raspando num monte delas, e aí o teto da margem é o pior dos dois. O gosto por pesos curtos é um **viés indutivo**: você aposta que a verdade tem uma reta com espaço. Quando não tem, o aprendiz estima bem uma coisa que não é boa o bastante. E a hinge pode cobrar muito mais que a taxa de erro, já que um erro com muita convicção custa mais que 1 para ela. (Por que não limitar a cobrança em 1? Boa ideia, mas tem um porém. Está mais abaixo.)

## Conserte o bug

Hora de pôr no ar. O filtro em produção acompanha um vocabulário de \(d = 50{,}000\) palavras, e cada palavra é uma feature de sim ou não, como na [lição 1](../../01-learning-needs-a-bias/3-page/3-page.html). Ele **não tem termo de viés**, então nada é colado: uma mensagem com no máximo 25 palavras diferentes do vocabulário tem comprimento de no máximo \(\rho = 5\). As mensagens são quase separáveis: umas poucas estão com o rótulo errado ou são iguaizinhas a outra coisa.

O pessoal de operações quer um certificado, uma garantia por escrito calculada antes do treino: risco verdadeiro 0-1 esperado de no máximo 0,18, com até 45.000 rótulos. O caminho da VC não ajuda: esse orçamento é menos de um rótulo por palavra, e a lição 6a diz que com muito menos que \(d/\varepsilon\) rótulos não dá para prometer erro \(\varepsilon\) em toda distribuição. A promessa do soft-SVM não tem \(d\), então ela serve.

O time mediu três comparadores num monte grande de mensagens rotuladas: um **largo** (\(B = \sqrt2\), risco hinge 0,12), um **médio** (\(B = 2\), risco hinge 0,04) e um **justo** (\(B = 4\), risco hinge 0,01). O certificado são as três partes da promessa, com \(B^2\) no lugar de \(\|\mathbf u\|^2\):

\[ \text{certificado} = L^{\text{hinge}}_{\mathcal D}(\mathbf u) + \lambda B^2 + \frac{2\rho^2}{\lambda m}. \]
Tip: O certificado: as violações do comparador, mais o preço dos pesos compridos, mais o preço dos poucos rótulos.

Você escolhe um comparador, o \(\lambda\) e a quantidade de rótulos \(m\), e o laboratório mostra as três partes enquanto você mexe. O certificado é tão bom quanto os riscos hinge medidos, e ele fala da média sobre as sequências de treino. Neste mês são três fluxos de mensagens, cada um com o próprio raio, meta, orçamento e comparadores, e a caixa de entrada é um deles. Quando você põe o filtro no ar, o laboratório também treina o soft-SVM com os seus ajustes num mundinho simulado. Essa execução é uma conferência de bom senso, e não faz parte do certificado, porque a sequência de treino de amanhã vai ser outra.

[[lab-act2]]

## Depois que o filtro vai para o ar

O job da noite não volta mais de mãos vazias, e o filtro sai com um número escrito antes de ele ver um único rótulo de treino.

::: recap
1. O **soft-SVM** deixa uma mensagem quebrar a margem e cobra o quanto falta. Isso é um preço sobre \(\|\mathbf w\|\) mais a perda hinge média, com \(\lambda\) definindo a taxa de câmbio.
2. O vetor de pesos é construído com umas poucas mensagens. No hard-SVM, elas são os **vetores de suporte**, na margem, e você pode apagar todas as mensagens fora da margem sem mexer a reta.
3. Como a hinge é convexa e Lipschitz, o soft-SVM com \(\lambda = \sqrt{2\rho^2/(B^2m)}\) tem erro esperado de no máximo o melhor risco hinge dentro do comprimento \(B\) mais \(\sqrt{8\rho^2B^2/m}\), para mensagens que não passam de \(\rho\). O número de palavras não aparece.
:::

Aí o time de dados traz uma coisa incômoda: um mês de phishing que o seu filtro novo deixa entrar na caixa de entrada sem piscar. Nenhuma palavra sozinha entrega o golpe. O pessoal de *facilities* anuncia o “winner” (vencedor) de um concurso de bolo, a equipe faz “claim” (pede o reembolso) de despesas, a TI pede para você fazer o “verify” do notebook, o suporte reseta a “password”. O que marca o spam é um par: “winner” junto com “claim”, ou “verify” junto com “password”. Enquanto isso, “winner” com “verify” é e-mail comum, e “claim” com “password” também.

Nenhum score com um peso por palavra consegue dizer isso. Os dois pares de spam e os dois pares inocentes usam as mesmas quatro palavras, uma vez cada, então os scores deles somam o mesmo total, e esse total teria que ser, ao mesmo tempo, maior que zero e menor ou igual a zero. O conserto óbvio é uma feature para cada par de palavras. Com 50.000 palavras, são cerca de 1,25 bilhão de pares. Uma mensagem sai barata de escrever (25 palavras fazem 300 pares), mas o vetor de pesos precisa de uma entrada para cada um desses 1,25 bilhão de pares. A promessa que você acabou de assinar não conta dimensões e, enquanto \(\rho\) e \(B\) continuarem modestos, ela ainda sairia em conta (os pares levam \(\rho^2\) de 25 para uns 325). **Mas será que um método linear consegue trabalhar nesse espaço sem nunca construir esse espaço?** Próxima lição.

## Ainda com fôlego?

### Uma perda que para em 1

::: fold A perda rampa, e por que ninguém treina com ela
A promessa mede o comparador com a hinge. Será que dava para ter o termo bonito \(\sqrt{\rho^2B^2/m}\) com a própria perda 0-1? Não. A perda 0-1 é **insensível à escala**: multiplique \(\mathbf w\) por qualquer número positivo, e nenhum rótulo muda, então o comprimento de \(\mathbf w\), e a margem, não querem dizer nada para ela. Uma cota baseada em norma precisa de uma perda que perceba a escala. A **perda rampa** percebe e fica perto da perda 0-1:

::: formula
\[ \part{ramp}{\ell^{\text{ramp}}(\mathbf w, (\mathbf x, y))} = \part{cap}{\min\{1, \part{hinge}{\max\{0, 1 - \part{signed}{y\langle\mathbf w, \mathbf x\rangle}\}}\}}. \]

```python
<<signed|signed = [-2, -0.5, 0, 0.5, 1, 2]>>
<<hinge|hinge = [max(0.0, 1.0 - s) for s in signed]>>
<<cap|ramp = [min(1.0, h) for h in hinge]>>
zero_one = [1 if s <= 0 else 0 for s in signed]
print(hinge)
<<ramp|print(ramp)>>
print(zero_one)
```

```text
[3.0, 1.5, 1.0, 0.5, 0.0, 0.0]
[1.0, 1.0, 1.0, 0.5, 0.0, 0.0]
[1, 1, 1, 0, 0, 0]
```

- signed: O score com sinal de uma mensagem.
  Here: seis deles, do muito errado ao certo com sobra.
- hinge: O quanto falta para chegar a 1.
  Here: chega a 3 no score com sinal \(-2\).
- cap: Fique com o menor entre isso e 1.
  Here: agora todo erro custa exatamente 1.
- ramp: A perda rampa.
  Here: J, na reta do soft-SVM, paga 1,5 de hinge, mas 1 de rampa.
- all: **A perda rampa é a perda hinge, sem nunca passar de 1.**
  Here: ela só difere da 0-1 nos scores com sinal entre 0 e 1.
:::

[[diagram:hinge]]

Num erro, a rampa cobra exatamente 1, como a perda 0-1. Num acerto com sobra (\(s \ge 1\)), as duas cobram 0. Elas só diferem nas mensagens que estão certas, mas por pouco, \(0 < s < 1\). As cotas para a perda rampa vêm mais para a frente.

Então por que o SVM usa a hinge? Por causa da computação. A hinge é convexa, então minimizar é eficiente: todo mínimo local é global. A rampa é plana, depois inclinada, depois plana de novo. Ela não é convexa, e minimizar a rampa é computacionalmente intratável.
:::

### Cinquenta mil palavras, milhões de mensagens

::: fold Treinar o soft-SVM uma mensagem de cada vez, com garantia
Os solvers para o programa inteiro funcionam, mas existe uma coisa bem mais simples, e você já tem: o gradiente descendente estocástico da [lição 14b](../../14b-sgd-variants/3-page/3-page.html) para minimização da perda regularizada. Aplique o SGD a

\[ \min_{\mathbf w}\Big(\frac\lambda2\|\mathbf w\|^2 + \frac1m\sum_{i=1}^m\max\{0, 1 - y_i\langle\mathbf w, \mathbf x_i\rangle\}\Big). \]
Tip: Metade de lambda vezes o comprimento ao quadrado, mais a perda hinge média: é por isto que o SGD vai descer.

Repare no \(\lambda/2\). Ele deixa a álgebra limpa, e quer dizer o seguinte: **para resolver o soft-SVM com o parâmetro \(\lambda\) do jeito que a gente definiu, rode isto com \(2\lambda\).**

O objetivo \(f(\mathbf w) = \tfrac\lambda2\|\mathbf w\|^2 + L_S(\mathbf w)\) é **\(\lambda\)-fortemente convexo** (lição 13b): ele se curva para cima pelo menos tanto quanto a tigela \(\tfrac\lambda2\|\mathbf w\|^2\), e é isso que deixa seguro um tamanho de passo que encolhe como \(1/t\). No passo \(t\), sorteie um exemplo uniformemente e um subgradiente \(\mathbf v_t\) da perda dele nos pesos atuais \(\mathbf w^{(t)}\) (o índice em cima conta os passos, não é uma potência). Então \(\lambda\mathbf w^{(t)} + \mathbf v_t\) é, na esperança, um subgradiente de \(f\). Comece em \(\mathbf w^{(1)} = \mathbf 0\) e dê um passo de tamanho \(1/(\lambda t)\):

::: formula
\[ \part{next}{\mathbf w^{(t+1)}} = \mathbf w^{(t)} - \part{size}{\frac1{\lambda t}} \part{dir}{(\part{bowl}{\lambda\mathbf w^{(t)}} + \part{one}{\mathbf v_t})} = \part{short}{\Big(1 - \frac1t\Big)\mathbf w^{(t)} - \frac1{\lambda t}\mathbf v_t}. \]

```python
lam, t = 0.2, 4
w, v = [1.0, -2.0], [-3.0, 0.5]
<<bowl|bowl = [lam * wi for wi in w]>>
<<one|one = v>>
<<dir|g = [a + b for a, b in zip(bowl, one)]>>
<<size|size = 1 / (lam * t)>>
<<next|new = [wi - size * gi for wi, gi in zip(w, g)]>>
<<short|short = [(1 - 1 / t) * wi - size * vi for wi, vi in zip(w, v)]>>
print([round(c, 4) for c in new], [round(c, 4) for c in short])
```

```text
[4.5, -2.125] [4.5, -2.125]
```

- bowl: A inclinação da tigela \(\tfrac\lambda2\|\mathbf w\|^2\).
  Here: \(0.2 \cdot (1, -2)\).
- one: A inclinação da perda de um exemplo.
  Here: \((-3, 0.5)\).
- dir: A soma das duas, a direção do passo.
  Here: uma inclinação barulhenta de \(f\).
- size: O tamanho do passo, que encolhe quando \(t\) cresce.
  Here: \(1/0.8 = 1.25\).
- next: Os pesos novos.
  Here: \((4.5, -2.125)\).
- short: A mesma coisa aberta: encolha por \(1 - 1/t\) e depois dê um passo contra \(\mathbf v_t\).
  Here: três quartos dos pesos antigos, menos \(1.25\,\mathbf v_t\).
- all: **Encolha os pesos atuais pelo fator \(1 - 1/t\) e depois dê um passo contra a inclinação de um exemplo.**
  Here: em \(t = 1\) o fator é 0, em \(t = 2\) ele corta pela metade.
:::

**A atualização em forma fechada.** A gente afirma que \(\mathbf w^{(t+1)} = -\frac1{\lambda t}\sum_{j=1}^t\mathbf v_j\) para todo \(t \ge 1\). Para \(t = 1\), o fator \(1 - 1/1 = 0\) mata \(\mathbf w^{(1)}\) e deixa \(-\mathbf v_1/\lambda\). Se vale para \(t - 1\), isto é, \(\mathbf w^{(t)} = -\frac1{\lambda(t-1)}\sum_{j<t}\mathbf v_j\), então

\[ \mathbf w^{(t+1)} = \frac{t-1}t\cdot\frac{-1}{\lambda(t-1)}\sum_{j<t}\mathbf v_j - \frac1{\lambda t}\mathbf v_t = -\frac1{\lambda t}\sum_{j\le t}\mathbf v_j. \]
Tip: O fator que encolhe transforma o divisor antigo no novo, então os subgradientes antigos e o novo acabam com o mesmo peso numa soma só.

Então, por indução, vale para todo \(t\): os pesos são só a soma acumulada dos subgradientes, reescalada, com antigos e novos pesando igual. Conferido contra cinquenta subgradientes ao acaso:

```python
import random

rng, lam = random.Random(0), 0.2
v = [[rng.uniform(-1, 1) for _ in range(3)] for _ in range(50)]
w = [0.0, 0.0, 0.0]
for t in range(1, 51):
    g = [lam * wi + vi for wi, vi in zip(w, v[t - 1])]
    w = [wi - gi / (lam * t) for wi, gi in zip(w, g)]
closed = [-sum(col) / (lam * 50) for col in zip(*v)]
print([round(c, 6) for c in w])
print([round(c, 6) for c in closed])
```

As duas linhas imprimem `[-0.685902, -0.263015, -0.231963]`.

**O subgradiente da hinge.** Como na [lição 14a](../../14a-gradient-descent/3-page/3-page.html): pegue \(\mathbf v = \mathbf 0\) se \(y\langle\mathbf w, \mathbf x\rangle \ge 1\) (o trecho plano) e \(\mathbf v = -y\mathbf x\) se não for (o trecho inclinado). Escreva \(\boldsymbol\theta^{(t)} = -\sum_{j<t}\mathbf v_j\) para a soma acumulada. Então \(\boldsymbol\theta\) só muda nos exemplos com score com sinal abaixo de 1, somando \(y_i\mathbf x_i\), e a forma fechada dá \(\mathbf w^{(t)} = \boldsymbol\theta^{(t)}/(\lambda(t-1))\) para \(t \ge 2\). A forma usual do algoritmo, logo abaixo, divide por \(\lambda t\): ela já está definida em \(t = 1\), e as duas diferem pelo fator \((t-1)/t\), que tende a 1. Em tamanhos de passo, dividir por \(\lambda t\) é usar \(1/(\lambda(t+1))\) no lugar de \(1/(\lambda t)\). O teto abaixo continua valendo para ela: esse deslocamento soma no máximo \(\lambda\|\mathbf w^\star\|^2/(2T)\), com \(\mathbf w^\star\) os melhores pesos e \(\|\mathbf w^\star\| \le \rho/\lambda\), e isso cabe dentro.

```
SGD-SoftSVM(S, λ, T):
  θ ← (0, ..., 0) em R^d
  total ← (0, ..., 0) em R^d
  for t = 1..T:
    w ← θ / (λ t)
    total ← total + w
    escolha i uniformemente ao acaso em {1, ..., m}
    if y_i ⟨w, x_i⟩ < 1:
      θ ← θ + y_i x_i
  return w̄ = total / T
```

A atualização \(\theta \leftarrow \theta + y_i\mathbf x_i\) é a do Perceptron, disparada em todo exemplo com score com sinal abaixo de 1, e não só nos erros: é **um Perceptron que exige uma margem** e vai encolhendo os pesos pelo caminho.

[[diagram:sgd]]

**O quanto \(\bar{\mathbf w}\) é bom?** A hinge é convexa e \(\rho\)-Lipschitz para todos os pesos em \(\mathbb R^d\) quando nenhuma mensagem passa de \(\rho\), então não há bola onde projetar de volta. A análise da lição 14b para esse objetivo dá então

::: formula
\[ \part{gap}{\mathbb E[f(\bar{\mathbf w})] - \min_{\mathbf w} f(\mathbf w)} \le \part{scale}{\frac{2\rho^2}{\lambda T}} \part{log}{(1 + \log T)}. \]

```python
import math

rho2, lam, T = 30, 0.2, 100_000
<<scale|scale = 2 * rho2 / (lam * T)>>
<<log|slow = 1 + math.log(T)>>
<<gap|print(round(scale * slow, 4))>>
```

```text
0.0375
```

- gap: O quanto, na média, os pesos médios estão longe do melhor valor do objetivo. \(\mathbb E\) tira a média sobre os sorteios.
  Here: é o que está sendo limitado.
- scale: O raio e o \(\lambda\) dão o tamanho, e o \(T\) no denominador encolhe.
  Here: \(60/20{,}000 = 0.003\), com \(\rho^2 = 30\), a mensagem mais comprida com o 1 colado, A.
- log: Um fator que cresce muito devagar.
  Here: \(1 + \log 100{,}000 \approx 12.5\).
- all: **Depois de \(T\) passos, os pesos médios ficam, na média, a cerca de \(\log T/T\) do melhor, na escala de \(2\rho^2/\lambda\).**
  Here: no máximo 0,0375.
:::

Rode nas dez, com \(\lambda = 0.2\), o que resolve o soft-SVM com parâmetro 0,1, em que o melhor é \((-\tfrac12, \tfrac12, -\tfrac12)\), com objetivo 0,475:

```python
import random

S10 = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
       ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1),
       ((1, 2), 1), ((3, 1), -1)]
X, Y = [(1,) + x for x, _ in S10], [y for _, y in S10]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
rng, lam, T = random.Random(0), 0.2, 100_000
theta, total = [0.0] * 3, [0.0] * 3
for t in range(1, T + 1):
    w = [c / (lam * t) for c in theta]
    total = [s + c for s, c in zip(total, w)]
    i = rng.randrange(len(X))
    if Y[i] * dot(w, X[i]) < 1:
        theta = [c + Y[i] * xi for c, xi in zip(theta, X[i])]
w_bar = [s / T for s in total]
hinge = sum(max(0, 1 - y * dot(w_bar, x)) for x, y in zip(X, Y))
print([round(c, 3) for c in w_bar])
print(round(lam / 2 * dot(w_bar, w_bar) + hinge / len(X), 4))
```

Ele imprime `[-0.518, 0.502, -0.484]` e `0.4752`: a menos de 0,0002 do ótimo, muito melhor que os 0,0375 que o pior caso prometia.

**Custo.** \(O(d)\) de trabalho por passo: um produto interno, no máximo uma soma de vetores e uma soma no total acumulado. São \(O(Td)\) de tempo e \(O(d)\) de memória além dos dados, para qualquer \(m\): o número de passos sai da acurácia que você quer, e não do número de mensagens.
:::

### SVMs em código

::: fold Os dois aprendizes lado a lado, e quanto custam
```
HardSVM(S):
  w0 ← argmin ||w||^2 sujeito a y_i ⟨w, x_i⟩ ≥ 1, todo i
  return h(x) = sign(⟨w0, x⟩)

SGD-SoftSVM(S, λ, T):
  como na seção do SGD
  return h(x) = sign(⟨w̄, x⟩)
```

As mensagens já vêm com o 1 colado, se você quiser um termo de viés, então elas ficam em \(\mathbb R^d\). O **HardSVM** passa o serviço para um solver de programas quadráticos, polinomial em \(m\) e \(d\). Pelo dual, uma passada de ascensão por coordenadas custa \(O(md)\) de tempo, com \(O(m + d)\) de memória além dos dados para \(\boldsymbol\alpha\) e \(\mathbf w\). Ele precisa de dados separáveis. O **SGD-SoftSVM** custa \(O(Td)\) de tempo e \(O(d)\) de memória e nunca precisa de separabilidade. Nos dois, dar o veredito de uma mensagem nova custa \(O(d)\).
:::

::: fold Mão na massa, com respostas para as perguntas 4 e 5
Usando só a biblioteca padrão do Python:

```python
import math
import random

S8 = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
      ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
S10 = S8 + [((1, 2), 1), ((3, 1), -1)]

def lift(x): ...
def hinge_risk(w, S): ...
def soft_svm_objective(w, S, lam): ...
def sgd_soft_svm(S, lam, T, rng): ...
def hard_svm(S, sweeps=5000): ...
def plane_margin(w, S): ...
def at_or_inside_margin(w, S, tol=1e-6): ...

if __name__ == "__main__":
    w, alpha = hard_svm(S8)
    assert all(abs(a - b) < 1e-3
               for a, b in zip(w, (-1, 2 / 3, -1 / 3)))
    assert at_or_inside_margin(w, S8) == [1, 4, 6]
    support = [i for i, a in enumerate(alpha) if a > 1e-6]
    assert support == [1, 4, 6]
    assert abs(plane_margin(w, S8) - 3 / math.sqrt(5)) < 1e-3
    gap = plane_margin((-3, 4, -1), S8) - 1 / math.sqrt(17)
    assert abs(gap) < 1e-9
    hinge = hinge_risk((-1, 2 / 3, -1 / 3), S10)
    assert abs(hinge - 11 / 30) < 1e-9
    w_soft = (-0.5, 0.5, -0.5)
    value = soft_svm_objective(w_soft, S10, 0.1)
    assert abs(value - 0.475) < 1e-9
    inside = at_or_inside_margin(w_soft, S10)
    assert inside == [0, 1, 2, 4, 5, 6, 8, 9]
    w = sgd_soft_svm(S10, 0.1, 200_000, random.Random(0))
    assert soft_svm_objective(w, S10, 0.1) < 0.48
```

1. `lift(x)` põe uma constante 1 na frente das contagens, e todo vetor de pesos é \((b, w_1, w_2)\). `hinge_risk` tira a média da perda hinge em `S`, e `soft_svm_objective` devolve \(\lambda\|\mathbf w\|^2\) mais ela, com o termo de viés dentro da norma.
2. `sgd_soft_svm(S, lam, T, rng)` tem que minimizar `soft_svm_objective` com o parâmetro `lam`, então roda o SGD com \(2\lambda\). Ela devolve \(\bar{\mathbf w}\) como uma lista.
3. `hard_svm` roda a ascensão dual por coordenadas nas mensagens com o 1 colado e devolve `(w, alpha)`. `plane_margin(w, S)` é a menor distância com sinal no plano das contagens, \(\min_i y_i\langle\mathbf w, (1, \mathbf x_i)\rangle / \|(w_1, w_2)\|\). `at_or_inside_margin` lista os índices com \(y_i\langle\mathbf w, (1, \mathbf x_i)\rangle \le 1\) (até `tol`).
4. Em `S10`, `at_or_inside_margin` devolve a mensagem A (índice 0), cujo score com sinal é exatamente 1, mas o coeficiente dual de A é 0. Por que “estar na margem” e “ter um coeficiente diferente de zero” não são a mesma coisa?
5. Rode `sgd_soft_svm` em `S10` com \(\lambda\) de 0,001 até 1 e desenhe, contra \(\lambda\), o gráfico da margem com o 1 colado \(1/\|\mathbf w\|\), do risco hinge e da margem no plano \(1/\|(w_1, w_2)\|\). Para que lado cada um vai, e por quê?
:::

::: fold Respostas das perguntas 4 e 5
**4.** Um coeficiente diferente de zero só pode ser de uma mensagem em cima ou dentro da margem. O contrário não está prometido: uma mensagem pode estar exatamente na margem porque as outras já puseram a reta ali, e aí a soma \(\sum\alpha_iy_i\mathbf x_i\) não precisa dela.

**5.** Com \(\lambda\) maior, a margem com o 1 colado nunca encolhe e o risco hinge nunca cai. Pegue \(\lambda_1 < \lambda_2\) com soluções exatas \(\mathbf w_1, \mathbf w_2\), riscos hinge \(h_1, h_2\) e comprimentos ao quadrado \(n_1, n_2\). Cada uma ganha no próprio preço: \(h_1 + \lambda_1n_1 \le h_2 + \lambda_1n_2\) e \(h_2 + \lambda_2n_2 \le h_1 + \lambda_2n_1\). Somando as duas: \((\lambda_2 - \lambda_1)(n_2 - n_1) \le 0\), então \(n_2 \le n_1\). Aí a primeira dá \(h_1 \le h_2 + \lambda_1(n_2 - n_1) \le h_2\). (As saídas do SGD ficam perto das exatas, mas não são iguais a elas.) A margem no plano vai para os dois lados: nas soluções exatas, ela é cerca de 3,19 em \(\lambda = 1\), 1,41 em 0,1, 1,48 em 0,05 e 1,34 em 0,02. O programa mantém pequeno o \(\|(b, w_1, w_2)\|\), e não o \(\|(w_1, w_2)\|\), então nada obriga o segundo a andar junto.
:::

### Três coisas em que o pessoal erra

**“A cota da margem ganha da cota VC.”** Ela escala melhor quando \(\rho^2B^2\) é bem menor que \(d\). Pode ser pior em mensagens que só uma margem estreita separa, e o termo hinge dela pode passar do erro 0-1. Preferir uma margem larga é um viés, com o preço de sempre.

**“Toda mensagem na margem puxa a reta.”** Só as mensagens em cima ou dentro da margem conseguem puxar, mas estar ali não obriga. A, em \(\lambda = 0.1\), está na margem com coeficiente 0.

**“Soft-SVM com um \(\lambda\) minúsculo é hard-SVM.”** Em algumas amostras é: nas oito, o soft-SVM (com o 1 na frente) devolve exatamente a reta do hard-SVM com \(\lambda = 0.05\) ou menos. Mas se um \(\lambda\) bem escolhido serve para toda amostra separável é o Problema 1, e a resposta pode surpreender você.

### Teste o que ficou

Escreva as suas respostas primeiro, com os motivos, e só depois abra as respostas.

**1.** Na prova dos vetores de suporte, \(\mathbf w_t = \mathbf w_0 - t\mathbf r\) tem que continuar viável. Por que \(t\) tem que ser pequeno, e onde exatamente a prova usa que os exemplos são em número finito? Por que \(t \le 1\), e não qualquer \(t\) positivo? E por que o conjunto dos vetores de suporte nunca pode ser vazio?

::: fold Resposta da pergunta 1
Uma mensagem fora do meio-fio só tem um tanto de espaço, \(y_i\langle\mathbf w_0, \mathbf x_i\rangle - 1\), e a raspada mexe no score dela em até \(t|\langle\mathbf r, \mathbf x_i\rangle|\), então \(t\) tem que ser no máximo a razão entre os dois (quando \(\langle\mathbf r, \mathbf x_i\rangle \ne 0\)). Com um número finito de mensagens, a menor razão é positiva. Com infinitas restrições, ela poderia ser 0. O comprimento cai quando \(2t - t^2 > 0\), ou seja, para \(0 < t < 2\), então \(t \le 1\) é só uma escolha confortável dentro disso. Em \(t = 2\) o comprimento não muda, e depois disso cresce. Se \(Q\) fosse vazio, \(V = \{\mathbf 0\}\), o argumento daria \(\mathbf w_0 = \mathbf 0\), e isso quebra todas as regras (havendo pelo menos uma mensagem).
:::

**2.** As mensagens têm raio \(\rho = 5\), e algum separador de comprimento \(B = 2\) tem risco hinge 0,04. Com \(m = 20{,}000\) rótulos, qual \(\lambda\) o teorema manda usar, e que risco verdadeiro 0-1 esperado ele certifica? Quantos rótulos certificam 0,15 por esse caminho?

::: fold Resposta da pergunta 2
\(\lambda = \sqrt{2\rho^2/(B^2m)} = \sqrt{50/80{,}000} = 0.025\). O teto é \(0.04 + \sqrt{8\cdot25\cdot4/20{,}000} = 0.04 + 0.2 = 0.24\), na média sobre as sequências de treino. Para 0,15, você precisa de \(\sqrt{800/m} \le 0.11\), então \(m \ge 800/0.0121 \approx 66{,}115.7\): 66.116 rótulos.
:::

### Problema 1: um preço só para todas as semanas

A sua colega tem um plano: escolher um \(\lambda\) bom uma vez, bem pequeno, e jogar o hard-SVM fora. Em quaisquer mensagens que o hard-SVM dê conta, o soft-SVM vai devolver exatamente os mesmos pesos. Existe um \(\lambda > 0\) que faça isso valer para toda amostra separável de pelo menos duas mensagens (sem termo de viés em nenhum dos dois)? Prove, ou monte a semana de mensagens que quebra o plano.

::: fold Uma dica: onde procurar
Tente o menor caso possível: uma dimensão, dois exemplos, \(x_1 = a\) com \(y_1 = +1\) e \(x_2 = -a\) com \(y_2 = -1\). Deixe \(a\) ser pequeno.
:::

::: fold Uma solução completa
É falso. Pegue qualquer \(\lambda > 0\) e os dois exemplos de cima com \(a > 0\) e \(a^2 < 2\lambda\). Eles são separáveis. O hard-SVM pede o menor \(w^2\) com \(wa \ge 1\): \(w = 1/a\). Os dois exemplos têm \(yx = a\), então o soft-SVM minimiza \(\lambda w^2 + \max\{0, 1 - aw\}\). Para \(w \le 1/a\), isso é \(\lambda w^2 + 1 - aw\), que é menor em \(w = a/(2\lambda)\), e esse ponto fica abaixo de \(1/a\) porque \(a^2 < 2\lambda\). A função inteira é convexa, então esse mínimo local é o global. Logo, o soft-SVM devolve \(a/(2\lambda) \ne 1/a\). Seja qual for o \(\lambda\) que você disser, um \(a\) pequeno o bastante quebra o plano.
:::

### Problema 2: por que jogar depois ajuda

Duas pessoas jogam escolhendo números. A primeira escolhe \(x \in \mathcal X\) e quer \(f(x, y)\) pequeno. A segunda escolhe \(y \in \mathcal Y\) e quer \(f(x, y)\) grande. Mostre que, seja qual for \(f\) (com os valores menores e maiores atingidos), se comprometer primeiro nunca ajuda:

\[ \min_{x\in\mathcal X}\max_{y\in\mathcal Y} f(x, y) \ge \max_{y\in\mathcal Y}\min_{x\in\mathcal X} f(x, y). \]
Tip: Na esquerda, x é escolhido primeiro e y pode responder. Na direita, y é escolhido primeiro e x pode responder. A esquerda nunca é menor.

::: fold Uma dica: por onde começar
Fixe um \(x'\) e um \(y'\) quaisquer. Compare \(f(x', y')\) com \(\min_x f(x, y')\) e com \(\max_y f(x', y)\).
:::

::: fold Uma solução completa
Para todo \(x'\) e \(y'\), \(\min_x f(x, y') \le f(x', y') \le \max_y f(x', y)\). A ponta esquerda só depende de \(y'\), e a direita só de \(x'\). Então tire o max em \(y'\) na esquerda: continua sendo no máximo \(\max_y f(x', y)\), para todo \(x'\). Agora tire o min em \(x'\) na direita. Se os extremos não são atingidos, as mesmas linhas funcionam com inf e sup.
:::
