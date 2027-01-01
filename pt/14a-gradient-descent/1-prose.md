# Do gradiente descendente ao SGD

## Uma mensagem de cada vez

Os logs de retreino não deixam muita esperança. O seu filtro hinge regularizado da lição 13b resolve o problema certo, mas para resolver exatamente ele lê o arquivo inteiro: dois milhões de mensagens rotuladas, mais outros milhares a cada dia. Um retreino leva cerca de seis horas. Os spammers mudam de campanha toda manhã, e o seu filtro fica sabendo de noite. Está sempre um dia atrasado.

Alguém da equipe puxa a cadeira do lado da sua. “Por que ele precisa ler tudo? Olhe **uma** mensagem. Dê um empurrãozinho nos pesos para aquela mensagem sair um pouco melhor. Próxima mensagem. Faça isso alguns milhares de vezes e coloque no ar.”

Parece preguiçoso demais para dar certo. Uma mensagem pode ser esquisita, uma mensagem pode estar com o rótulo errado. E, mesmo assim, a lição 12b já tinha prometido uma coisa para um aprendiz (o programa que aprende com os exemplos) bem desse jeito, que olha cada exemplo uma vez só: depois de \(m\) exemplos, o risco verdadeiro dele fica, na média, no máximo \(\rho B/\sqrt m\) acima do risco dos melhores pesos da bola. Ninguém provou essa promessa, e o prazo vence hoje.

**Será que um aprendiz que lê uma mensagem de cada vez consegue vir com garantia?**

## Seis mensagens e uma regra preguiçosa

Vamos encolher o mundo até dar para fazer tudo na mão. Só existem seis tipos de mensagem, e todos chegam com a mesma frequência. Uma mensagem são dois scores tirados das contagens de palavras: \(x_1\), o quanto ela fala em “free” (grátis), e \(x_2\), o quanto ela fala em “meeting” (reunião). O rótulo \(+1\) é spam e \(-1\) é ok, como na lição 9a.

| | \(x_1\) | \(x_2\) | \(y\) | do que se trata |
|---|---|---|---|---|
| A | 0,8 | 0,2 | \(+1\) | prêmio FREE, frete FREE |
| B | 0,6 | 0,6 | \(+1\) | teste free, marque uma meeting com vendas |
| C | 0,9 | 0,4 | \(+1\) | cripto free free |
| D | 0,1 | 0,9 | \(-1\) | notas da meeting |
| E | 0,4 | 0,8 | \(-1\) | café free na meeting |
| F | 0,7 | 0,3 | \(-1\) | a newsletter: webinar free nesta semana |

O filtro é um vetor de pesos \(\mathbf w = (w_1, w_2)\), sem termo de viés. O score dele numa mensagem é o produto interno \(\langle \mathbf w, \mathbf x \rangle = w_1 x_1 + w_2 x_2\), e positivo quer dizer spam. O **score com sinal** \(y\langle \mathbf w, \mathbf x \rangle\) é positivo quando o filtro acerta. E a perda é a que a produção usa, a perda hinge da lição 12a: \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\). Acertar não basta. Você tem que acertar com um score com sinal de pelo menos 1, e paga o que faltar para chegar lá.

Agora, a regra preguiçosa. Sorteie uma mensagem. **Se o score com sinal dela está abaixo de 1, mova os pesos um pouquinho na direção de \(y\mathbf x\): para perto da mensagem se ela é spam, para longe se é ok. Senão, não faça nada.** “Um pouquinho” é um número que você escolhe, o **tamanho do passo** \(\eta\) (eta). Vamos usar \(\eta = 0.5\).

Comece em \(\mathbf w = (0, 0)\), o filtro sem opinião. A primeira mensagem sorteada é a B, que é spam. O score com sinal dela é 0, abaixo de 1, então some metade dos scores da B: \(\mathbf w = (0.3, 0.3)\). O filtro acabou de aprender que “free” cheira a spam. Aprendeu também que “meeting” cheira a spam, o que é um absurdo.

O segundo sorteio é a E, o café. O filtro dá a ela \(0.3 \cdot 0.4 + 0.3 \cdot 0.8 = 0.36\), e ela é ok, então o score com sinal é \(-0.36\). Subtraia metade da E: \(\mathbf w = (0.1, -0.1)\). O absurdo já foi embora.

::: pencil
O terceiro sorteio é a A, o prêmio FREE, que é spam. Para onde vão os pesos?

:::: answer Confira
O score é \(0.1 \cdot 0.8 - 0.1 \cdot 0.2 = 0.06\), e \(y = +1\), então o score com sinal, 0,06, está abaixo de 1. Some metade da A: \((0.1, -0.1) + (0.4, 0.1) = (0.5, 0)\).
::::
:::

Uma mensagem ensinou uma lição errada, e a seguinte consertou. Isso ou é um aprendiz, ou é um cata-vento. Experimente e descubra qual dos dois.

[[lab]]

## Certo na média

Pare num ponto qualquer. Podem sair seis mensagens, então há seis movimentos que você pode vir a fazer, e eles têm uma média. O segredo está todo nessa média, então vamos escrever. Primeiro, um nome para o que você subtrai. Para uma mensagem sorteada, \(\mathbf v = -y\mathbf x\) se o score com sinal está abaixo de 1, e \(\mathbf v = \mathbf 0\) se não está. A regra preguiçosa vira uma linha só, \(\mathbf w \leftarrow \mathbf w - \eta \mathbf v\): a seta \(\leftarrow\) se lê “passa a ser”.

Qual mensagem vai sair é pura sorte, então \(\mathbf v\) é aleatório. O **valor esperado** dele, \(\mathbb E[\mathbf v]\), é a média nos seis sorteios possíveis, cada um com probabilidade \(\frac16\):

::: formula
\[ \part{avg}{\mathbb E[\mathbf v]} = \part{sum}{\frac16 \sum_{i=1}^6} \part{one}{\mathbf v_{\text{mensagem } i}}. \]

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]

def step(w, x, y):
    if y * dot(w, x) < 1:
        return (-y * x[0], -y * x[1])
    return (0, 0)

w = (0, 0)
<<avg|mean>> = [round(<<sum|sum(<<one|step(w, x, y)[j]>> for x, y in S) / 6>>, 4)
        for j in (0, 1)]
print(mean)
```

```text
[-0.1833, 0.1333]
```

- one: O \(\mathbf v\) que você teria se saísse a mensagem \(i\). Seis mensagens, seis flechas.
  Here: em \(\mathbf w = \mathbf 0\), a B dá \((-0.6, -0.6)\) e a E dá \((0.4, 0.8)\).
- sum: Some as seis e divida por seis.
  Here: as partes do “free” somam \(-1.1\), e as do “meeting”, \(0.8\).
- avg: A direção média da regra preguiçosa a partir de onde você está.
  Here: \((-0.1833, 0.1333)\). Subtrair isso aumenta o peso de “free” e diminui o de “meeting”.
:::

Ou seja, um sorteio sozinho pode empurrar “meeting” para o lado errado, e três dos seis empurram. Mas, na média, a regra empurra para o lado certo. **Um passo ruidoso está certo na média.**

Certo em comparação com o quê, afinal? Compare com o que interessa mesmo. O **risco verdadeiro** \(L_{\mathcal D}(\mathbf w)\) é a perda esperada na próxima mensagem que chegar, e aqui isso é a média simples de seis perdas hinge:

::: formula
\[ \part{risk}{L_{\mathcal D}(\mathbf w)} = \part{avg}{\frac16 \sum_{i=1}^6} \part{loss}{\max\{0,\; 1 - \part{signed}{y_i \langle \mathbf w, \mathbf x_i \rangle}\}}. \]

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
<<risk|L_D>> = lambda w: <<avg|sum(<<loss|max(0, 1 - <<signed|y * dot(w, x)>>)>>
                   for x, y in S) / 6>>
print(round(L_D((0, 0)), 3), round(L_D((0.5, 0)), 3))
```

```text
1.0 0.908
```

- signed: O score com sinal da mensagem \(i\), de \(i = 1\) (A) até 6 (F).
  Here: em \(\mathbf w = (0.5, 0)\), a A tem 0,4 e a F tem \(-0.35\).
- loss: O quanto falta para chegar a 1, e nunca menos que 0.
  Here: 0,6 para a A, 1,35 para a F.
- avg: Tire a média nos seis tipos, que chegam com a mesma frequência.
  Here: \(0.908\) em \((0.5, 0)\).
- risk: A altura do terreno em \(\mathbf w\). Quanto mais baixo, melhor.
  Here: o filtro sem opinião paga 1. Depois dos seus três empurrõezinhos, paga 0,908.
:::

Imagine \(L_{\mathcal D}\) como um terreno: cada vetor de pesos é um ponto do chão, e o risco é a altura ali. Você quer o ponto mais baixo, que fica em \(\mathbf w^\star = (15/7, -65/28)\), mais ou menos \((2.14, -2.32)\), com altura \(163/336 \approx 0.485\). Essa altura não tem como ser 0: a newsletter F, que é ok, pende para o “free” e fica entre duas mensagens de spam, A e C, então nenhum corte reto passando pela origem acerta as seis.

## Descendo a ladeira

Se você enxergasse o terreno inteiro, era só ir até o fundo, mas não dá. O que você consegue medir, de onde está, é a inclinação. Suba só \(w_1\) em 0,001 a partir de \(\mathbf 0\), e o risco cai 0,000183: uma taxa de \(-0.1833\) por unidade. Suba só \(w_2\), e ele sobe a uma taxa de \(0.1333\). Reconheceu? É a flecha média. Essas duas taxas, lado a lado, são o **gradiente**.

**Definição (gradiente).** O gradiente de uma função derivável \(f: \mathbb R^d \to \mathbb R\) em \(\mathbf w\) é o vetor das derivadas parciais dela, \(\nabla f(\mathbf w) = \left( \frac{\partial f(\mathbf w)}{\partial w_1}, \dots, \frac{\partial f(\mathbf w)}{\partial w_d} \right)\).

Leia \(\nabla f\) como “grad f”. Aqui \(f: \mathbb R^d \to \mathbb R\) recebe \(d\) pesos e devolve um número, e \(\partial f / \partial w_j\) é a taxa em que ele muda quando só \(w_j\) se mexe. O gradiente aponta para onde \(f\) sobe mais depressa, então vá para o outro lado.

O **gradiente descendente** começa em \(\mathbf w^{(1)} = \mathbf 0\) e repete uma atualização só:

::: formula
\[ \part{next}{\mathbf w^{(t+1)}} = \part{here}{\mathbf w^{(t)}} - \part{eta}{\eta} \, \part{grad}{\nabla f(\mathbf w^{(t)})}. \]

```python
w = (0.0, 0.0)
eta = 0.5
g = (-0.1833, 0.1333)
<<next|w_next>> = tuple(<<here|w[j]>> - <<eta|eta>> * <<grad|g[j]>> for j in (0, 1))
print([round(c, 3) for c in w_next])
```

```text
[0.092, -0.067]
```

- here: Onde você está antes do passo \(t\). O \((t)\) é um contador de passos, e não uma potência, e cada \(\mathbf w^{(t)}\) se chama um **iterado**.
  Here: \(\mathbf w^{(1)} = (0, 0)\).
- grad: A inclinação exatamente nesse lugar.
  Here: \((-0.1833, 0.1333)\).
- eta: O tamanho do passo, que tem gente que chama de taxa de aprendizado. Terreno íngreme dá um passo comprido, e terreno plano, um curto.
  Here: \(\eta = 0.5\).
- next: O iterado novo. O sinal de menos manda você morro abaixo.
  Here: \((0.092, -0.067)\).
:::

O gradiente descendente (a descida “exata”, que lê tudo) não devolve o lugar em que parou. Depois de \(T\) passos, ele devolve a **média** dos lugares em que esteve, \(\bar{\mathbf w} = \frac1T \sum_{t=1}^T \mathbf w^{(t)}\): some todos, coordenada por coordenada, e divida pela quantidade deles. Para os seus três primeiros, \((0, 0)\), \((0.3, 0.3)\) e \((0.1, -0.1)\), isso dá \((0.133, 0.067)\).

Por que não o último ponto? Numa caminhada só, o último ponto pode muito bem estar mais perto do fundo. No laboratório de cima, rode mil caminhadas e conte. Com \(\eta = 0.5\) e 100 sorteios, é mais ou menos meio a meio. Com 400 sorteios, a média ganha cerca de oito vezes em dez, porque o último ponto continua pulando para sempre enquanto a média sossega. E é da média que a garantia fala.

Aqui estão a descida exata e a sua regra preguiçosa lado a lado. A da esquerda lê as seis mensagens a cada passo, e a da direita lê uma.

[[diagram:sgd]]

::: fold Por que contra a inclinação? A visão do plano inclinado
Perto de \(\mathbf w^{(t)}\), uma \(f\) derivável é bem descrita pela aproximação de Taylor de primeira ordem, \(f(\mathbf w) \approx f(\mathbf w^{(t)}) + \langle \mathbf w - \mathbf w^{(t)}, \nabla f(\mathbf w^{(t)}) \rangle\): um plano inclinado, ou seja, a altura de agora mais cada taxa vezes o quanto você andou naquela direção. Minimizar só o plano não adianta nada, porque ele desce para sempre. Mas você só confia nele perto de \(\mathbf w^{(t)}\). Então minimize o plano mais uma cobrança por se afastar:

::: formula
\[ \part{next}{\mathbf w^{(t+1)}} = \part{arg}{\operatorname*{argmin}_{\mathbf w}} \; \part{stay}{\frac12 \|\mathbf w - \mathbf w^{(t)}\|^2} + \part{eta}{\eta} \part{plane}{\left( f(\mathbf w^{(t)}) + \langle \mathbf w - \mathbf w^{(t)}, \nabla f(\mathbf w^{(t)}) \rangle \right)}. \]

```python
import itertools

now, g, eta, height = (0, 0), (-0.1833, 0.1333), 0.5, 1.0

def objective(w):
    d = (w[0] - now[0], w[1] - now[1])
    plane = <<plane|height + d[0] * g[0] + d[1] * g[1]>>
    return <<stay|0.5 * (d[0] ** 2 + d[1] ** 2)>> + <<eta|eta>> * plane

grid = [k / 1000 for k in range(-200, 201)]
<<next|best>> = <<arg|min(itertools.product(grid, grid), key=objective)>>
print(best)
```

```text
(0.092, -0.067)
```

- plane: O plano inclinado: a altura aqui mais a mudança que a inclinação prevê.
  Here: altura 1, inclinação \((-0.1833, 0.1333)\).
- stay: Metade do quadrado da distância até onde você está. É a cobrança por passear.
  Here: as barras duplas são o comprimento, como na lição 9a.
- eta: Quanto o plano pesa contra a cobrança.
  Here: 0,5.
- arg: argmin quer dizer o **lugar** em que a coisa toda é menor, e não o menor valor.
  Here: uma busca em 160.801 pontos de uma grade.
- next: Esse lugar é o próximo iterado.
  Here: \((0.092, -0.067)\), o mesmo da regra de atualização.
:::

Para ver por que dá exatamente igual, tire o gradiente do objetivo inteiro em relação a \(\mathbf w\): ele é \((\mathbf w - \mathbf w^{(t)}) + \eta \nabla f(\mathbf w^{(t)})\). O objetivo é uma quadrática convexa, então o fundo dele é onde isso dá zero, em \(\mathbf w = \mathbf w^{(t)} - \eta \nabla f(\mathbf w^{(t)})\). O tamanho do passo é um ajuste entre “confie na inclinação” e “fique onde está”.
:::

::: fold A mesma caminhada numa perda suave, com números
O terreno da hinge tem vincos. Para uma caminhada com inclinação em todo lugar, coloque a perda logística da lição 9b nas mesmas seis mensagens:

\[ f(\mathbf w) = \frac16 \sum_{i=1}^6 \log\left(1 + e^{-y_i \langle \mathbf w, \mathbf x_i \rangle}\right). \]
Tip: O risco de w com a perda suave: pegue a perda logística de cada uma das seis mensagens e tire a média.

Aqui \(\log\) é o logaritmo natural. Em \(\mathbf w = \mathbf 0\), toda perda é \(\log 2\), então \(f(\mathbf 0) = 0.693\). O gradiente numa mensagem é \(-y \mathbf x / (1 + e^{y \langle \mathbf w, \mathbf x \rangle})\), que é a flecha \(-y\mathbf x\) encolhida por um fator entre 0 e 1, e \(\nabla f\) é a média das seis. Este programa imprime as seis perdas em \((1, -1)\), depois as duas alturas e depois as duas taxas medidas com um empurrãozinho:

```python
import math

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
loss = lambda w, x, y: math.log(1 + math.exp(-y * dot(w, x)))
f = lambda w: sum(loss(w, x, y) for x, y in S) / 6
w = (1.0, -1.0)
print([round(loss(w, x, y), 3) for x, y in S])
print(round(f((0.0, 0.0)), 3), round(f(w), 3))
h, w = 1e-6, (0.0, 0.0)
partials = [(f((w[0] + h, w[1])) - f(w)) / h,
            (f((w[0], w[1] + h)) - f(w)) / h]
print([round(p, 3) for p in partials])
```

Ele imprime `[0.437, 0.693, 0.474, 0.371, 0.513, 0.913]`, depois `0.693 0.567` e depois `[-0.092, 0.067]`. A newsletter F, uma mensagem ok cheia de “free”, é a que custa mais.

Gradiente descendente com \(\eta = 0.5\):

| \(t\) | \(\mathbf w^{(t)}\) | \(\nabla f(\mathbf w^{(t)})\) | \(f(\mathbf w^{(t)})\) |
|---|---|---|---|
| 1 | (0, 0) | (−0,092; 0,067) | 0,693 |
| 2 | (0,046; −0,033) | (−0,089; 0,067) | 0,687 |
| 3 | (0,090; −0,067) | (−0,087; 0,066) | 0,681 |
| 4 | (0,134; −0,100) | (−0,084; 0,066) | 0,675 |
| 5 | (0,176; −0,133) | (−0,082; 0,066) | 0,669 |
| 6 | (0,217; −0,166) | (−0,080; 0,066) | 0,664 |
| 7 | (0,257; −0,199) | (−0,078; 0,065) | 0,658 |

“free” vira indício de spam e “meeting”, indício de ok, sem ninguém ter dito isso. E a caminhada é tímida: neste chão quase plano, cada passo tem só cerca de 0,06 de comprimento.

[[diagram:descent]]

A média dos três primeiros iterados, a partir dos dois primeiros gradientes da tabela (os dois passos feitos pelo próprio Python):

```python
grads = [(-0.092, 0.067), (-0.089, 0.067)]
eta, ws = 0.5, [(0.0, 0.0)]
for g in grads:
    w = ws[-1]
    ws.append((w[0] - eta * g[0], w[1] - eta * g[1]))
w_bar = tuple(sum(w[j] for w in ws) / len(ws) for j in (0, 1))
print(ws)
print([round(c, 4) for c in w_bar])
```

Ele imprime `[(0.0, 0.0), (0.046, -0.0335), (0.0905, -0.067)]` e depois `[0.0455, -0.0335]` (a tabela arredonda o terceiro iterado para 0,090).

E para rodadas mais longas, com o tamanho de passo \(\eta = 5/\sqrt T\), que a garantia mais abaixo recomenda:

```python
import math

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in S) / len(S)
grad = lambda w: [sum(-y * x[j] / (1 + math.exp(y * dot(w, x)))
                      for x, y in S) / len(S) for j in (0, 1)]

def gd(eta, T):
    w, total = [0.0, 0.0], [0.0, 0.0]
    for _ in range(T):
        total = [a + b for a, b in zip(total, w)]
        w = [a - eta * b for a, b in zip(w, grad(w))]
    return [a / T for a in total], w

w_star = gd(1.0, 20000)[1]
f_star = f(w_star)
print([round(c, 3) for c in w_star], round(f_star, 3))
for T in (100, 400, 2500):
    w_bar = gd(5 / math.sqrt(T), T)[0]
    print(T, round(f(w_bar) - f_star, 3), 5 / math.sqrt(T))
```

Ele imprime `[3.102, -3.393] 0.474`, que é o fundo deste terreno suave e a altura dele, e depois `100 0.07 0.5`, `400 0.032 0.25` e `2500 0.007 0.1`. A coluna do meio é quanto a média fica acima do fundo. A última coluna é \(5/\sqrt T\), o teto que você já vai provar: toda mensagem aqui tem \(\|\mathbf x\| < 1\), então \(f\) é 1-Lipschitz, e o fundo tem comprimento de cerca de 4,6, então \(B = 5\) dá conta. Neste terreno manso, a promessa é cumprida com muita folga.

O Lipschitz, em números: as alturas 0,693 em \(\mathbf 0\) e 0,567 em \((1, -1)\) diferem em 0,126, bem menos que 1 vez a distância \(\sqrt 2 \approx 1.414\) entre os dois pontos. E a desigualdade da tangente da lição 12a, \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \nabla f(\mathbf w) \rangle\), diz que uma função convexa nunca passa para baixo dos planos tangentes dela: mais abaixo tem a conferência disso.
:::

## Um chão com vincos

O risco hinge não é suave. Onde o score com sinal de uma mensagem é exatamente 1, a perda dela faz uma quina, e numa quina não existe gradiente. A lição 12a disse que as quinas teriam a vez delas, e a vez chegou. O que quer dizer “morro abaixo” em cima de um vinco?

Pense: para que **servia** o gradiente? A prova que você vai ler usa uma coisa só: o plano tangente nunca passa acima de uma função convexa. Então, num vinco, será que existe outra coisa que encoste no gráfico e fique embaixo dele?

::: guess
Pegue \(f(x) = |x|\) em \(x = 0\), o V. Que retas passando pelo ponto de baixo nunca passam acima dele?

- Nenhuma, ali não existe tangente: Tangente não tem, é verdade. Mas “ficar embaixo” pede menos que “ser tangente”.
- Só a deitada, de inclinação 0: A reta deitada serve. Incline um pouquinho e confira de novo.
+ Qualquer inclinação de −1 a 1: Isso, um leque inteiro delas.
- Qualquer inclinação que seja: Teste a inclinação 3. Logo à direita do zero, a reta está acima do V.

---

Um leque inteiro. A inclinação 1,1 já não serve, logo à direita do zero.
:::

[[diagram:subgradient]]

**Definição (subgradiente).** Um vetor \(\mathbf v\) é um **subgradiente** de \(f: A \to \mathbb R\) em \(\mathbf w \in A\) quando \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \mathbf v \rangle\) para todo \(\mathbf u \in A\). O conjunto de todos eles é \(\partial f(\mathbf w)\).

Em palavras: um plano reto de inclinação \(\mathbf v\) que encosta no gráfico em \(\mathbf w\), e a função nunca passa para baixo dele. No V, em 0, \(\partial f(0)\) é todo número de \(-1\) a 1. Onde uma \(f\) convexa é derivável, nada muda: o gradiente é o único subgradiente. Num vinco você tem escolha, e qualquer um deles serve.

Então o que é “morro abaixo” num vinco? Um passo contra um subgradiente não tem garantia nenhuma de descer. O que ele tem é uma garantia melhor para o que você quer: se algum ponto \(\mathbf u\) é mais baixo que o lugar onde você está, a desigualdade diz que \(\langle \mathbf w - \mathbf u, \mathbf v \rangle \ge f(\mathbf w) - f(\mathbf u) > 0\), então o movimento \(-\mathbf v\) aponta em parte na direção dele. É só disso que a prova precisa.

::: /guess

Agora a perda hinge numa mensagem. Ela é a maior de duas peças retas, a constante 0 e \(1 - y\langle \mathbf w, \mathbf x \rangle\), e **o gradiente da peça que estiver por cima é um subgradiente.** Os gradientes são \(\mathbf 0\) e \(-y\mathbf x\), então

\[ \mathbf v = \begin{cases} \mathbf 0 & \text{se } y\langle \mathbf w, \mathbf x \rangle \ge 1, \\ -y\mathbf x & \text{se } y\langle \mathbf w, \mathbf x \rangle < 1. \end{cases} \]
Tip: Um subgradiente da perda hinge de uma mensagem: nada, se a mensagem já está resolvida com margem 1, e, senão, a própria mensagem, apontada contra o rótulo dela.

Repare no que saiu. **A regra preguiçosa sempre foi um passo contra um subgradiente.** É a atualização do Perceptron da lição 9a, só que mais exigente para considerar uma mensagem resolvida. É por isso também que a quina nunca atrapalhou você: ali ninguém precisa de gradiente, só de um plano que fique embaixo.

Falta um fato, e ele precisa do limite de velocidade da lição 12a: \(f\) é **\(\rho\)-Lipschitz** quando \(|f(\mathbf u) - f(\mathbf w)| \le \rho\|\mathbf u - \mathbf w\|\), ou seja, nunca é mais íngreme que \(\rho\). **Num conjunto convexo aberto, uma função convexa é \(\rho\)-Lipschitz exatamente quando nenhum subgradiente dela é mais comprido que \(\rho\).** (A prova está no bloco dobrado aqui embaixo.) Na sua hinge, \(\mathbf v\) é \(\mathbf 0\) ou \(-y\mathbf x\), e nenhuma mensagem aqui tem comprimento maior que 1, então \(\rho = 1\): nenhum passo da regra preguiçosa é mais comprido que \(\eta\).

Assim, a **descida por subgradiente** é a descida exata com um \(\mathbf v_t \in \partial f(\mathbf w^{(t)})\) qualquer no lugar em que ficava o gradiente.

::: fold Os fatos sobre subgradientes, com as provas
O conjunto \(\partial f(\mathbf w)\) também se chama conjunto diferencial ou subdiferencial. Aqui está o V conferido com seis inclinações.

::: formula
\[ \part{there}{f(\mathbf u)} \ge \part{here}{f(\mathbf w)} + \part{tilt}{\langle \mathbf u - \mathbf w, \mathbf v \rangle}. \]

```python
f = abs
w = 0
grid = [k / 100 for k in range(-300, 301)]
for v in (-1.0, -0.5, 0.0, 0.7, 1.0, 1.1):
    print(v, all(<<there|f(u)>> >= <<here|f(w)>> + <<tilt|v * (u - w)>> for u in grid))
```

```text
-1.0 True
-0.5 True
0.0 True
0.7 True
1.0 True
1.1 False
```

- tilt: Um plano reto (aqui uma reta) de inclinação \(\mathbf v\): quanto ele ganha no caminho de \(\mathbf w\) até \(\mathbf u\).
  Here: \(v \cdot u\), porque \(w = 0\).
- here: O plano sai do gráfico, na altura \(f(\mathbf w)\).
  Here: \(|0| = 0\).
- there: E a função tem que estar pelo menos na altura do plano, em todo lugar.
  Here: 601 pontos conferidos. As inclinações de \(-1\) a 1 passam, e 1,1 não passa.
- all: \(\mathbf v\) é um subgradiente quando o plano de apoio dele nunca fura a função por cima.
  Here: \(\partial f(0) = [-1, 1]\), todo número de \(-1\) a 1.
:::

Um conjunto **aberto** deixa em volta de cada ponto um espacinho ainda dentro do conjunto, como faz o plano inteiro \(\mathbb R^d\).

**Lema (planos de apoio).** Tome \(f: A \to \mathbb R\) num conjunto convexo aberto \(A\). Então \(f\) é convexa exatamente quando \(\partial f(\mathbf w)\) é não vazio em todo \(\mathbf w \in A\).

Ou seja, uma função é convexa exatamente quando por todo ponto do gráfico dela passa um plano que fica embaixo. Que uma função convexa tem um plano assim em todo lugar é um resultado clássico de análise convexa, usado aqui sem prova. A outra direção sai em três linhas: faça \(\mathbf w = \alpha \mathbf u_1 + (1 - \alpha)\mathbf u_2\) com \(\alpha \in [0, 1]\), escreva a desigualdade em \(\mathbf u_1\) e em \(\mathbf u_2\) e some as duas com pesos \(\alpha\) e \(1 - \alpha\). Os produtos internos se cancelam e sobra \(\alpha f(\mathbf u_1) + (1 - \alpha) f(\mathbf u_2) \ge f(\mathbf w)\).

**Afirmação (pontos suaves).** Se \(f\) é convexa e derivável em \(\mathbf w\), então \(\partial f(\mathbf w) = \{\nabla f(\mathbf w)\}\).

*Prova.* O gradiente é um subgradiente: é a desigualdade da tangente da lição 12a. Para a volta, seja \(\mathbf v \in \partial f(\mathbf w)\), escolha uma direção \(\mathbf e\) qualquer e use a desigualdade do subgradiente em \(\mathbf u = \mathbf w + s\mathbf e\) para \(s > 0\) pequeno: \(f(\mathbf w + s\mathbf e) - f(\mathbf w) \ge s \langle \mathbf e, \mathbf v \rangle\). Divida por \(s\) e faça \(s \to 0\). O lado esquerdo tende à derivada direcional \(\langle \mathbf e, \nabla f(\mathbf w) \rangle\), então \(\langle \mathbf e, \nabla f(\mathbf w) - \mathbf v \rangle \ge 0\). Isso vale para todo \(\mathbf e\), inclusive \(-\mathbf e\), então \(\langle \mathbf e, \nabla f(\mathbf w) - \mathbf v \rangle = 0\) para todo \(\mathbf e\). Tomando \(\mathbf e = \nabla f(\mathbf w) - \mathbf v\), sai \(\|\nabla f(\mathbf w) - \mathbf v\|^2 = 0\). \(\blacksquare\)

Para \(f(x) = |x|\), a afirmação resolve todos os pontos menos o vinco, e o leque resolve o vinco:

\[ \partial f(x) = \begin{cases} \{1\} & x > 0, \\ \{-1\} & x < 0, \\ [-1, 1] & x = 0. \end{cases} \]
Tip: Todas as inclinações que apoiam o V em x: só 1 à direita, só −1 à esquerda, e todos os números entre elas no fundo.

**Afirmação (subgradiente de um máximo).** Pegue várias peças convexas suaves \(g_1, \dots, g_r\), e seja \(g(\mathbf w) = \max_{i \in [r]} g_i(\mathbf w)\) a que estiver mais alta. Num \(\mathbf w\) qualquer, escolha uma peça \(g_j\) que esteja por cima ali. O gradiente dela, \(\nabla g_j(\mathbf w)\), é um subgradiente de \(g\).

Aqui \([r]\) é a lista \(\{1, \dots, r\}\), e “estar por cima” se escreve \(j \in \operatorname{argmax}_i g_i(\mathbf w)\): o índice de uma peça que atinge o máximo.

*Prova.* Como \(g_j\) é convexa e derivável, \(g_j(\mathbf u) \ge g_j(\mathbf w) + \langle \mathbf u - \mathbf w, \nabla g_j(\mathbf w) \rangle\) para todo \(\mathbf u\). Do lado esquerdo, \(g(\mathbf u) \ge g_j(\mathbf u)\) porque \(g\) é o máximo. Do lado direito, \(g_j(\mathbf w) = g(\mathbf w)\) porque \(j\) está por cima em \(\mathbf w\). Então \(g(\mathbf u) \ge g(\mathbf w) + \langle \mathbf u - \mathbf w, \nabla g_j(\mathbf w) \rangle\) para todo \(\mathbf u\). \(\blacksquare\)

Uma conferida na hinge: os subgradientes em alguns pontos, depois a média deles nas seis mensagens em \(\mathbf 0\), ao lado da inclinação medida do risco.

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L_D = lambda w: sum(max(0, 1 - y * dot(w, x)) for x, y in S) / 6

def v(w, x, y):
    if 1 - y * dot(w, x) <= 1e-9:  # rounding: an exact 1 counts
        return (0.0, 0.0)
    return (-y * x[0], -y * x[1])

w, h = (0.0, 0.0), 1e-6
print(v((5.0, 0.0), *S[0]), [v(w, x, y) for x, y in S[:2]])
mean = [round(sum(v(w, x, y)[j] for x, y in S) / 6, 4)
        for j in (0, 1)]
slope = [round((L_D((h, 0)) - L_D(w)) / h, 4),
         round((L_D((0, h)) - L_D(w)) / h, 4)]
print(mean, slope)
```

Ele imprime `(0.0, 0.0) [(-0.8, -0.2), (-0.6, -0.6)]` e depois `[-0.1833, 0.1333] [-0.1833, 0.1333]`.
:::

::: fold Por que o limite de velocidade segura todo subgradiente
**Lema (Lipschitz e subgradientes).** Tome uma \(f: A \to \mathbb R\) convexa num conjunto convexo aberto \(A\). O limite de velocidade \(\rho\) vale em todo o \(A\) exatamente quando nenhum subgradiente, em lugar nenhum de \(A\), é mais comprido que \(\rho\): \(f\) é \(\rho\)-Lipschitz em \(A\) se e somente se \(\|\mathbf v\| \le \rho\) para todo \(\mathbf v \in \partial f(\mathbf w)\), \(\mathbf w \in A\).

*Prova.* Primeiro, suponha que todo subgradiente tem norma no máximo \(\rho\). Tome \(\mathbf w, \mathbf u \in A\) e \(\mathbf v \in \partial f(\mathbf w)\) (existe um, pelo lema do plano de apoio). A desigualdade do subgradiente, rearrumada, diz que \(f(\mathbf w) - f(\mathbf u) \le \langle \mathbf v, \mathbf w - \mathbf u \rangle\). A desigualdade de Cauchy–Schwarz da lição 9a, \(\langle \mathbf a, \mathbf b \rangle \le \|\mathbf a\| \|\mathbf b\|\), limita isso por \(\|\mathbf v\| \|\mathbf w - \mathbf u\| \le \rho \|\mathbf w - \mathbf u\|\). O mesmo argumento com \(\mathbf w\) e \(\mathbf u\) trocados (usando um subgradiente em \(\mathbf u\)) dá \(f(\mathbf u) - f(\mathbf w) \le \rho \|\mathbf w - \mathbf u\|\). Juntando, \(|f(\mathbf w) - f(\mathbf u)| \le \rho\|\mathbf w - \mathbf u\|\).

Agora suponha que \(f\) é \(\rho\)-Lipschitz, e tome \(\mathbf w \in A\) e \(\mathbf v \in \partial f(\mathbf w)\) com \(\mathbf v \ne \mathbf 0\) (o vetor nulo tem norma \(0 \le \rho\) de qualquer jeito). Como \(A\) é aberto, existe um \(r > 0\) pequeno tal que \(\mathbf u = \mathbf w + r \mathbf v / \|\mathbf v\|\) ainda está em \(A\). Esse \(\mathbf u\) está à distância \(r\) de \(\mathbf w\), na direção de \(\mathbf v\), então \(\langle \mathbf u - \mathbf w, \mathbf v \rangle = r \|\mathbf v\|\). A desigualdade do subgradiente dá \(f(\mathbf u) - f(\mathbf w) \ge r \|\mathbf v\|\), e a condição de Lipschitz dá \(f(\mathbf u) - f(\mathbf w) \le \rho r\). Então \(r \|\mathbf v\| \le \rho r\), e, dividindo por \(r > 0\), \(\|\mathbf v\| \le \rho\). \(\blacksquare\)

Portanto, a perda hinge numa mensagem com \(\|\mathbf x\| \le \rho\) é \(\rho\)-Lipschitz em \(\mathbf w\). Os dois lados da história, conferidos em cem mil pares de pontos ao acaso para uma mensagem ok com \(\|\mathbf x\| = 1\):

```python
import math
import random

rng, x, y = random.Random(0), (0.6, 0.8), -1
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
loss = lambda w: max(0.0, 1 - y * dot(w, x))

def subgradient(w):
    if 1 - y * dot(w, x) <= 0:
        return (0.0, 0.0)
    return (-y * x[0], -y * x[1])

gaps, ratios = [], []
for _ in range(100000):
    w = (rng.uniform(-3, 3), rng.uniform(-3, 3))
    u = (rng.uniform(-3, 3), rng.uniform(-3, 3))
    d = (u[0] - w[0], u[1] - w[1])
    gaps.append(loss(u) - loss(w) - dot(d, subgradient(w)))
    ratios.append(abs(loss(u) - loss(w)) / math.hypot(*d))
print(min(gaps) > -1e-12, round(max(ratios), 4))
```

Ele imprime `True 1.0`: o plano de apoio nunca fura a perda por cima, e a inclinação mais forte encontrada é \(\|\mathbf x\| = 1\).
:::

## Uma mensagem por passo

Hora de dar à regra preguiçosa o nome de verdade e os termos exatos. Ela é o **gradiente descendente estocástico**, **SGD** para os íntimos, e minimiza uma função \(f\) dando passos em direções aleatórias:

```
SGD(f, η, T):
  w(1) ← 0
  for t = 1, 2, ..., T:
    escolha v_t ao acaso, de modo que
      E[v_t | v_1, ..., v_{t-1}]
        ∈ ∂f(w(t))
    w(t+1) ← w(t) − η v_t
  return w̄ = (1/T) Σ_{t=1..T} w(t)
```

Tudo depende da linha do \(\mathbb E\). A barra se lê “dado”: deixe fixas todas as escolhas anteriores, de modo que você sabe onde está, e tire a média só no sorteio deste passo. **Na média, dado o lugar onde você está, a flecha é um subgradiente ali.** Um sorteio sozinho pode apontar para qualquer lado.

::: fold A exigência, lida pedaço por pedaço, num segundo lugar
::: formula
\[ \part{mean}{\mathbb E[\, \part{v}{\mathbf v_t} \mid \part{past}{\mathbf v_1, \dots, \mathbf v_{t-1}} ]} \in \part{set}{\partial f(\mathbf w^{(t)})}. \]

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
<<past|w = (0.5, 0.0)>>
steps = []
for x, y in S:
    short = y * (w[0] * x[0] + w[1] * x[1]) < 1
    <<v|steps.append((-y * x[0], -y * x[1]) if short else (0, 0))>>
<<mean|mean = [round(sum(v[j] for v in steps) / 6, 4) for j in (0, 1)]>>
<<set|print(mean)>>
```

```text
[-0.1833, 0.1333]
```

- past: A barra se lê “dado”. Deixe fixas todas as escolhas anteriores. Aí \(\mathbf w^{(t)}\) também fica fixo.
  Here: depois dos seus três sorteios, você está em \((0.5, 0)\). Ali as seis mensagens ainda estão abaixo de 1, então a média é o mesmo par de \(\mathbf 0\).
- v: A direção aleatória deste passo. Um sorteio sozinho pode apontar para qualquer lado.
  Here: uma de seis flechas.
- mean: Tire a média só no acaso deste passo.
  Here: as seis mensagens ainda estão abaixo de 1.
- set: Essa média tem que ser um subgradiente de \(f\) no lugar onde você está.
  Here: \((-0.1833, 0.1333)\), um subgradiente do risco verdadeiro em \((0.5, 0)\).
- all: **Tirando a média no sorteio deste passo, com o passado fixo, a direção é um subgradiente no ponto atual.**
  Here: uma flecha sozinha pode estar muito errada. A média delas, não.
:::
:::

Os seus sorteios de e-mail cumprem isso: escolha uma das seis com chances iguais, pegue o subgradiente da perda hinge dela, e a média sobre a escolha é a média dos seis subgradientes, que é um subgradiente do risco verdadeiro.

A média dos iterados ainda cai perto do fundo? Rode a regra preguiçosa mil vezes para cada \(T\), com \(\eta = 5/\sqrt T\), e tire a média de quanto as saídas ficam acima de 0,485:

| passos \(T\) | tamanho do passo \(\eta\) | diferença média em 1.000 rodadas |
|---|---|---|
| 100 | 0,5 | 0,056 |
| 400 | 0,25 | 0,024 |
| 2.500 | 0,1 | 0,009 |

Ela encolhe. E cada passo leu uma mensagem só, nunca as seis.

::: fold As mil rodadas, como programa
```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L_D = lambda w: sum(max(0, 1 - y * dot(w, x)) for x, y in S) / 6

def sgd(T, rng, eta):
    w, ws = (0.0, 0.0), []
    for _ in range(T):
        ws.append(w)
        x, y = rng.choice(S)
        if y * dot(w, x) < 1 - 1e-9:  # an exact 1 is not short
            w = (w[0] + eta * y * x[0], w[1] + eta * y * x[1])
    return (sum(v[0] for v in ws) / T, sum(v[1] for v in ws) / T)

L_star, rng = L_D((15 / 7, -65 / 28)), random.Random(0)
for T in (100, 400, 2500):
    eta = 5 / math.sqrt(T)
    runs = [L_D(sgd(T, rng, eta)) for _ in range(1000)]
    print(T, round(sum(runs) / 1000 - L_star, 3), eta)
```

Ele imprime `100 0.056 0.5`, depois `400 0.024 0.25` e depois `2500 0.009 0.1`. O ponto mais baixo, \((15/7, -65/28)\), foi achado conferindo todos os pontos em que dois dos seis vincos se cruzam: o risco hinge é feito de faces planas, então o mínimo dele fica num canto desses.

Os oito primeiros sorteios de `random.Random(1)` são os da figura aí de cima: B, E, A, C, A, D, D, D. Eles levam os pesos por (0; 0), (0,3; 0,3), (0,1; −0,1), (0,5; 0), (0,95; 0,2), (1,35; 0,3), (1,3; −0,15), (1,25; −0,6) até (1,2; −1,05), com scores com sinal 0, −0,36, 0,06, 0,45, 0,8, −0,405, 0,005 e 0,415. O passo 5 é bonito: a A já estava do lado certo, com 0,8, mas abaixo de 1, então ainda puxou.
:::

## Por que o ruído não estraga tudo

Mil rodadas num mundo de brinquedo são um indício, não uma promessa. A promessa vale para qualquer \(f\) convexa e quaisquer flechas aleatórias que estejam certas na média e nunca sejam compridas demais, e a prova dela cabe no bolso: são três jogadas.

Chame o alvo de \(\mathbf w^\star\): os melhores pesos de comprimento no máximo \(B\). Todos os pesos de comprimento no máximo \(B\) formam a **bola**, \(\{\mathbf w : \|\mathbf w\| \le B\}\). E, para qualquer passo, faça uma pergunta bem simples: **quanto deste movimento aponta para o alvo?** Esse número, \(\langle \mathbf w - \mathbf w^\star, \mathbf v \rangle\), é o **avanço** do passo. Positivo quer dizer na direção dele, negativo quer dizer para longe.

### Jogada 1: a tigela joga a seu favor

Fique em \(\mathbf 0\) e olhe só a reta que vai até o alvo. O risco ao longo dessa reta é uma tigela, e a inclinação no lugar onde você está é a tangente dela.

[[diagram:bowl]]

Siga a inclinação até o alvo, e ela promete uma queda de 0,702. A tigela na verdade só cai 0,515: o risco na partida, 1, menos o risco no alvo, 0,485. Uma função convexa nunca passa para baixo dessa reta, então a promessa não tem como ser menor que a queda de verdade. O 0,702 é exatamente o avanço do passo exato dado daqui. Então, para um subgradiente \(\mathbf v\), usando o alvo como o \(\mathbf u\) da definição,

\[ f(\mathbf w) - f(\mathbf w^\star) \le \langle \mathbf w - \mathbf w^\star, \mathbf v \rangle. \]
Tip: A altura em que você está acima do alvo é no máximo o quanto do passo exato aponta para ele.

**A sua altura acima do alvo é no máximo o avanço do passo exato.**

### Jogada 2: uma flecha aleatória também joga a seu favor, na média

Só que você não dá o passo exato. Você sorteia uma mensagem.

::: guess
Você ainda está em \(\mathbf 0\), 0,515 acima do alvo. Dois dos seis sorteios, B e F, levam você para longe dele. Qual é o avanço médio nos seis sorteios?

- Menor que zero, dois sorteios ruins puxam a média para baixo: É verdade que B e F atrapalham. Conte quanto as outras quatro ganham.
- Positivo, mas menor que 0,515: A média das seis flechas é a flecha exata. O que a jogada 1 disse sobre ela?
+ Pelo menos 0,515: Isso, e sem precisar calcular nada. A tigela prometeu.

---

É 0,702. Partindo de \(\mathbf 0\), o avanço de um sorteio é o score com sinal que os melhores pesos dão àquela mensagem (B e F são as duas que eles erram).
:::

[[diagram:draws]]

::: /guess

Por que isso não é coincidência? O avanço é um produto interno com \(\mathbf v\), então a média dos seis avanços é o avanço da flecha média. E a flecha média é um subgradiente, que é justamente o caso da jogada 1. Agora com a condição e tudo: **na média, dado o lugar onde você está, o avanço de um passo é pelo menos a sua altura ali.**

Só que você nem sempre está no mesmo lugar. Onde você está no passo \(t\) depende dos sorteios anteriores. Mas a frase vale em qualquer lugar em que você esteja, então continua valendo quando você tira a média em todos os lugares onde poderia estar. Na caminhada inteira, na média dos sorteios: a altura média dos lugares por onde você passa não é maior que o avanço que você faz por passo.

### Jogada 3: não dá para avançar para sempre

Então, se você ficasse no alto, continuaria avançando, passo após passo. Dá? O avanço na direção do alvo é pago com a distância que falta até ele, e a distância de onde você partiu é limitada. O avanço de um passo é exatamente a queda do quadrado da distância até o alvo, dividida por \(2\eta\), mais \(\frac\eta2\|\mathbf v_t\|^2\). A queda pode ser negativa, como no seu primeiro sorteio, a B, cujo avanço foi \(-0.11\). Some todos os passos, e as quedas se cancelam em cadeia, sobrando a primeira distância menos a última:

[[diagram:telescope]]

Esse é o **lema do passo**: sejam quais forem as flechas, o avanço total na direção de um alvo qualquer é no máximo o quadrado da distância dele até a partida, dividido por \(2\eta\), mais \(\frac\eta2\) vezes o total dos quadrados dos comprimentos dos passos. Nos oito sorteios da figura lá de cima, o avanço total é 9,05, e o teto é 11,56.

### Juntando as jogadas

Na média dos sorteios, a altura média dos lugares por onde você passou é no máximo o seu avanço por passo (jogadas 1 e 2), e o avanço é limitado (jogada 3). Então, na média, você não andou por lugares altos. Um último uso da tigela: uma vareta reta entre dois pontos dela passa por cima dela, então o **lugar** médio não fica mais alto que a média das alturas dos lugares. É por isso que é ele que você devolve.

Para contar a alguém: a tigela faz a inclinação pender para o alvo, uma flecha aleatória pende para o mesmo lado na média, e não dá para continuar avançando numa distância que acaba.

Divida o que a jogada 3 permite pelo número de passos \(T\), com nenhuma flecha mais comprida que \(\rho\) e um alvo de comprimento no máximo \(B\), e está aí o seu teto. Tem dois jeitos de perder. Com passos pequenos demais, você nunca chega lá: esse é o termo da **timidez**. Com passos grandes demais, você fica chacoalhando em volta do alvo: esse é o termo do **ruído**. Isto é o máximo que você fica acima do alvo, na média dos sorteios:

::: formula
\[ \part{gap}{\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star)} \le \part{timid}{\frac{B^2}{2\eta T}} + \part{noise}{\frac{\eta \rho^2}{2}}. \]

```python
B, rho, T, eta = 5, 1, 100, 0.5
timid = <<timid|B**2 / (2 * eta * T)>>
noise = <<noise|eta * rho**2 / 2>>
print(timid, noise, <<gap|timid + noise>>)
```

```text
0.25 0.25 0.5
```

- timid: O preço dos passos pequenos. Com um \(\eta\) pequeno e poucos passos, não dá para cobrir a distância até \(\mathbf w^\star\), que é no máximo \(B\).
  Here: \(25/100 = 0.25\).
- noise: O preço dos passos atrevidos. Cada um joga você até \(\eta\rho\) longe, aponte para onde apontar.
  Here: \(0.5 \cdot 1/2 = 0.25\).
- gap: Quanto a saída fica acima do melhor ponto da bola, **na média de todos os sorteios de uma rodada**. É um teto.
  Here: no máximo 0,5. Nas mil rodadas, a medida foi 0,056.
:::

O teto não precisa de dados, só de \(B\), \(\rho\), \(\eta\) e \(T\). Nas palavras da lição 12a, ele não é um certificado sobre o lugar onde você parou. É uma promessa feita antes de começar a caminhada, então **você fixa o tamanho do passo antes de chegar a primeira mensagem**, para um \(T\) dado. E ela fala da média nos sorteios: uma rodada sozinha pode terminar mais alto.

::: fold O lema do passo, provado
**Lema (o lema do passo).** Sejam \(\mathbf v_1, \dots, \mathbf v_T\) vetores **quaisquer**, comece em \(\mathbf w^{(1)} = \mathbf 0\) e atualize \(\mathbf w^{(t+1)} = \mathbf w^{(t)} - \eta \mathbf v_t\). Então, para todo \(\mathbf w^\star\), \(\sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2\).

::: formula
\[ \part{progress}{\sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle} \le \part{start}{\frac{\|\mathbf w^\star\|^2}{2\eta}} + \part{bill}{\frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2}. \]

```python
eta, star = 0.5, (15 / 7, -65 / 28)
S = dict(A=(0.8, 0.2, 1), B=(0.6, 0.6, 1), C=(0.9, 0.4, 1),
         D=(0.1, 0.9, -1), E=(0.4, 0.8, -1), F=(0.7, 0.3, -1))
w, progress, lengths = (0, 0), 0, 0
for name in "BEACADDD":
    a, b, y = S[name]
    short = y * (w[0] * a + w[1] * b) < 1 - 1e-9
    v = (-y * a, -y * b) if short else (0, 0)
    <<progress|progress += (w[0] - star[0]) * v[0] + (w[1] - star[1]) * v[1]>>
    <<bill|lengths += v[0] ** 2 + v[1] ** 2>>
    w = (w[0] - eta * v[0], w[1] - eta * v[1])
bound = (<<start|(star[0] ** 2 + star[1] ** 2) / (2 * eta)>>
         + <<bill|eta / 2 * lengths>>)
print(round(progress, 2), round(bound, 2))
```

```text
9.05 11.56
```

- progress: Some o avanço de todos os passos.
  Here: os oito sorteios da figura dão 9,05, e o primeiro é negativo.
- start: Todo o avanço que você poderia juntar chegando mais perto: o quadrado da distância da partida até o alvo, dividido por \(2\eta\).
  Here: \(9.98 / 1 = 9.98\).
- bill: A cobrança pelo comprimento dos passos.
  Here: \(0.25 \cdot 6.31 = 1.58\).
- all: **O avanço total na direção de um alvo qualquer é no máximo o que a partida permite, mais a conta dos passos.**
  Here: \(9.05 \le 11.56\).
:::

O truque é completar um quadrado. Para quaisquer \(\mathbf a, \mathbf b\), abrir \(\|\mathbf a - \mathbf b\|^2 = \|\mathbf a\|^2 - 2\langle \mathbf a, \mathbf b \rangle + \|\mathbf b\|^2\) dá \(\langle \mathbf a, \mathbf b \rangle = \frac12 \left( \|\mathbf a\|^2 + \|\mathbf b\|^2 - \|\mathbf a - \mathbf b\|^2 \right)\): um produto interno escrito só com comprimentos.

*Prova.* Aplique isso com \(\mathbf a = \mathbf w^{(t)} - \mathbf w^\star\) e \(\mathbf b = \eta \mathbf v_t\), depois de pôr um fator \(1/\eta\) em evidência:

\[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle = \frac{1}{2\eta} \left( \|\mathbf w^{(t)} - \mathbf w^\star\|^2 + \eta^2 \|\mathbf v_t\|^2 - \|\mathbf w^{(t)} - \mathbf w^\star - \eta \mathbf v_t\|^2 \right). \]
Tip: O avanço de um passo, escrito com três quadrados de comprimento: do alvo até onde você está, o próprio passo, e do alvo até onde o passo cai.

Pela regra de atualização, \(\mathbf w^{(t)} - \eta \mathbf v_t = \mathbf w^{(t+1)}\), então

\[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle = \frac{1}{2\eta} \left( \|\mathbf w^{(t)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 \right) + \frac\eta2 \|\mathbf v_t\|^2. \]
Tip: O avanço de um passo é exatamente a queda do quadrado da distância até o alvo, dividida por 2η, mais uma cobrança pelo comprimento do passo.

Isso é uma igualdade, verdadeira para todo \(t\). Some em \(t = 1, \dots, T\). A primeira parte é uma **soma telescópica**: cada quadrado de distância aparece uma vez com mais e uma vez com menos, menos o primeiro e o último. Com quadrados de distância 9, 7, 6 e 4, as quedas \((9 - 7) + (7 - 6) + (6 - 4)\) somam \(9 - 4 = 5\). Daí

\[ \sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle = \frac{1}{2\eta} \left( \|\mathbf w^{(1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(T+1)} - \mathbf w^\star\|^2 \right) + \frac\eta2 \sum_{t=1}^T \|\mathbf v_t\|^2. \]
Tip: Somando todos os passos, o avanço é o primeiro quadrado de distância menos o último, dividido por 2η, mais todas as cobranças de comprimento.

Tirar o termo \(-\|\mathbf w^{(T+1)} - \mathbf w^\star\|^2\), que nunca é positivo, só pode aumentar o lado direito, e \(\mathbf w^{(1)} = \mathbf 0\) transforma a primeira distância em \(\|\mathbf w^\star\|^2\). Esse é o lema.

Em particular, com \(\|\mathbf w^\star\| \le B\), \(\|\mathbf v_t\| \le \rho\) e \(\eta = \sqrt{B^2/(\rho^2 T)} = B/(\rho\sqrt T)\), dividir por \(T\) dá \(\frac{B^2}{2\eta T} + \frac{\eta\rho^2}{2} = \frac{B\rho}{2\sqrt T} + \frac{B\rho}{2\sqrt T}\), então

\[ \frac1T \sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{B\rho}{\sqrt T}. \]
Tip: Com o melhor tamanho de passo, o avanço médio por passo é no máximo B vezes ρ, dividido pela raiz quadrada do número de passos.

\(\blacksquare\)

Aqui está ele com cinquenta vetores aleatórios em três dimensões: a igualdade antes de tirar a última distância, e a cota depois.

```python
import random

rng, eta, T, d = random.Random(0), 0.3, 50, 3
sq = lambda u: sum(c * c for c in u)
sub = lambda u, v: [a - b for a, b in zip(u, v)]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w_star = [rng.uniform(-2, 2) for _ in range(d)]
vs = [[rng.gauss(0, 1) for _ in range(d)] for _ in range(T)]
w, lhs = [0.0] * d, 0.0
for v in vs:
    lhs += dot(sub(w, w_star), v)
    w = [a - eta * b for a, b in zip(w, v)]
exact = ((sq(w_star) - sq(sub(w, w_star))) / (2 * eta)
         + eta / 2 * sum(sq(v) for v in vs))
bound = sq(w_star) / (2 * eta) + eta / 2 * sum(sq(v) for v in vs)
print(round(lhs, 6), round(exact, 6), round(bound, 3))
```

Ele imprime `26.350282 26.350282 30.413`.
:::

::: fold O teorema provado, com o acaso e tudo
**Teorema (a garantia do SGD).** Tome uma \(f: \mathbb R^d \to \mathbb R\) convexa e um ponto mais baixo \(\mathbf w^\star\) dela na bola de raio \(B > 0\), o que se escreve \(\mathbf w^\star \in \operatorname{argmin}_{\{\mathbf w : \|\mathbf w\| \le B\}} f(\mathbf w)\). Suponha que nenhuma direção que o SGD sorteia é mais comprida que \(\rho > 0\) (ou seja, \(\|\mathbf v_t\| \le \rho\) com probabilidade 1). Depois de \(T\) passos de tamanho \(\eta\),

\[ \mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star) \le \frac{B^2}{2\eta T} + \frac{\eta \rho^2}{2}. \]
Tip: Na média dos sorteios, a saída fica acima do melhor ponto da bola no máximo pelo termo da timidez mais o termo do ruído.

Com \(\eta = B/(\rho\sqrt T)\), o lado direito é \(B\rho/\sqrt T\), então \(T \ge B^2\rho^2/\varepsilon^2\) passos bastam para uma acurácia esperada \(\varepsilon\).

Lembre da lição 12a que \(f\) é convexa quando \(f(\alpha \mathbf u + (1-\alpha)\mathbf w) \le \alpha f(\mathbf u) + (1-\alpha) f(\mathbf w)\) para todos \(\mathbf u, \mathbf w\) e \(\alpha \in [0, 1]\). A esperança é sobre as escolhas aleatórias \(\mathbf v_1, \dots, \mathbf v_T\), e \(\mathbf v_{1:t}\) quer dizer as \(t\) primeiras.

*Prova.* **Passo 1, Jensen, dentro de uma esperança.** A convexidade se estende de dois pontos para \(T\): \(f\left(\frac1T \sum_t \mathbf w^{(t)}\right) \le \frac1T \sum_t f(\mathbf w^{(t)})\). Essa é a **desigualdade de Jensen** para médias finitas, por indução em \(T\): escreva a média de \(T\) pontos como \(\frac{T-1}{T}\) vezes a média dos \(T - 1\) primeiros mais \(\frac1T\) vezes o último, aplique a convexidade com \(\alpha = \frac{T-1}{T}\) e depois a hipótese de indução. Então, para todo resultado das escolhas aleatórias, \(f(\bar{\mathbf w}) - f(\mathbf w^\star) \le \frac1T \sum_t (f(\mathbf w^{(t)}) - f(\mathbf w^\star))\), e uma desigualdade que vale para todo resultado continua valendo quando se tiram as esperanças:

\[ \mathbb E_{\mathbf v_{1:T}}\left[ f(\bar{\mathbf w}) - f(\mathbf w^\star) \right] \le \mathbb E_{\mathbf v_{1:T}}\left[ \frac1T \sum_{t=1}^T \left( f(\mathbf w^{(t)}) - f(\mathbf w^\star) \right) \right]. \]
Tip: Na média dos sorteios, o ponto médio não está mais alto acima do alvo do que os iterados estão na média.

**Passo 2, o lema do passo, para todo resultado.** O lema vale para qualquer sequência de vetores, então vale para o que o SGD por acaso sorteou. Com \(\|\mathbf w^\star\| \le B\) e \(\|\mathbf v_t\| \le \rho\),

\[ \frac1T \sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{B^2}{2\eta T} + \frac{\eta\rho^2}{2} \quad \text{para todo resultado, e portanto também em esperança.} \]
Tip: Seja o que for que o SGD sorteou, o avanço médio por passo é no máximo o termo da timidez mais o termo do ruído.

**Passo 3, o elo que falta.** Resta mostrar que, para todo \(t\),

\[ \mathbb E_{\mathbf v_{1:T}}\left[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \right] \ge \mathbb E_{\mathbf v_{1:T}}\left[ f(\mathbf w^{(t)}) - f(\mathbf w^\star) \right]. \]
Tip: O que falta mostrar: na média dos sorteios, o avanço de um passo é pelo menos a altura do lugar de onde ele saiu.

Somar em \(t\), dividir por \(T\) e usar a linearidade da esperança aí encadeia os passos 1 a 3 no teorema.

O termo do instante \(t\) depende só de \(\mathbf v_{1:t}\) (porque \(\mathbf w^{(t)}\) é montado com \(\mathbf v_{1:t-1}\)), então a esperança dele sobre \(\mathbf v_{1:T}\) é igual à esperança sobre \(\mathbf v_{1:t}\). Agora use a **lei da esperança total**: para variáveis aleatórias \(\alpha, \beta\) e uma função \(g\), \(\mathbb E_\alpha[g(\alpha)] = \mathbb E_\beta\left[ \mathbb E_\alpha[g(\alpha) \mid \beta] \right]\). Tire a média primeiro em \(\mathbf v_t\), com o passado fixo, e depois no passado. Tome \(\alpha = \mathbf v_{1:t}\) e \(\beta = \mathbf v_{1:t-1}\):

\[ \mathbb E_{\mathbf v_{1:t}}\left[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \right] = \mathbb E_{\mathbf v_{1:t-1}}\left[ \mathbb E\left[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \mid \mathbf v_{1:t-1} \right] \right]. \]
Tip: Tirar a média nos t primeiros sorteios é o mesmo que tirar a média no sorteio t com o passado fixo e depois tirar a média no passado.

Uma vez fixado o passado \(\mathbf v_{1:t-1}\), \(\mathbf w^{(t)}\) também fica fixo. O produto interno é linear em \(\mathbf v_t\) e a esperança é linear, então o vetor fixo sai para fora:

\[ \mathbb E\left[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \mid \mathbf v_{1:t-1} \right] = \left\langle \mathbf w^{(t)} - \mathbf w^\star, \, \mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}] \right\rangle. \]
Tip: Com o passado fixo, você sabe onde está, então a média do avanço é o avanço da flecha média.

A exigência do SGD diz que \(\mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}] \in \partial f(\mathbf w^{(t)})\), então a desigualdade do subgradiente em \(\mathbf w^{(t)}\), com \(\mathbf u = \mathbf w^\star\), se aplica a essa média condicional:

\[ \left\langle \mathbf w^{(t)} - \mathbf w^\star, \, \mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}] \right\rangle \ge f(\mathbf w^{(t)}) - f(\mathbf w^\star). \]
Tip: A flecha média é um subgradiente, então, de onde você está, o avanço dela é pelo menos a sua altura acima do alvo.

Tire a esperança de fora, sobre \(\mathbf v_{1:t-1}\), dos dois lados. O lado esquerdo é \(\mathbb E_{\mathbf v_{1:t}}[\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle]\) pela esperança total, e o lado direito é \(\mathbb E_{\mathbf v_{1:t-1}}[f(\mathbf w^{(t)}) - f(\mathbf w^\star)]\), que é igual à esperança sobre \(\mathbf v_{1:T}\) porque só depende do passado. Esse é o passo 3.

Encadeando: a diferença esperada é no máximo a média esperada de \(f(\mathbf w^{(t)}) - f(\mathbf w^\star)\) (passo 1), que é no máximo a média esperada dos produtos internos (passo 3), que é no máximo \(B^2/(2\eta T) + \eta\rho^2/2\) (passo 2). \(\blacksquare\)

Tome \(t = 2\) no mundo das seis mensagens, com \(\eta = 0.5\). O primeiro sorteio dá um de seis iterados \(\mathbf w^{(2)}\), e o segundo, uma de seis mensagens: 36 pares igualmente prováveis. Tirar a média do avanço nos 36 de uma vez, ou primeiro no segundo sorteio e depois no primeiro, dá o mesmo número, e ele é pelo menos a diferença esperada em \(\mathbf w^{(2)}\):

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L_D = lambda w: sum(max(0, 1 - y * dot(w, x)) for x, y in S) / 6
eta, w_star = 0.5, (15 / 7, -65 / 28)

def v(w, x, y):
    return (-y * x[0], -y * x[1]) if y * dot(w, x) < 1 else (0, 0)

term = lambda w, g: dot((w[0] - w_star[0], w[1] - w_star[1]), g)
W2 = [(eta * y * x[0], eta * y * x[1]) for x, y in S]
flat = sum(term(w, v(w, *z)) for w in W2 for z in S) / 36
nested = sum(sum(term(w, v(w, *z)) for z in S) / 6
             for w in W2) / 6
gap = sum(L_D(w) - L_D(w_star) for w in W2) / 6
print(round(flat, 4), round(nested, 4), round(gap, 4))
```

Ele imprime `0.6767 0.6767 0.4892`. (O `W2` usa o fato de que, a partir de \(\mathbf 0\), toda mensagem está abaixo de 1, então o primeiro passo é \(\eta y\mathbf x\).)
:::

::: fold Sem ruído nenhum: a garantia da descida exata
Quando \(\mathbf v_t\) simplesmente **é** um subgradiente, as mesmas três jogadas dão à descida exata a garantia dela.

**Corolário (descida por gradiente e por subgradiente).** Seja \(f: \mathbb R^d \to \mathbb R\) convexa e \(\rho\)-Lipschitz, e seja \(\mathbf w^\star \in \operatorname{argmin}_{\{\mathbf w : \|\mathbf w\| \le B\}} f(\mathbf w)\). Se a descida por (sub)gradiente roda \(T\) passos com \(\eta = B/(\rho\sqrt T)\), então \(f(\bar{\mathbf w}) - f(\mathbf w^\star) \le B\rho/\sqrt T\). Logo, para todo \(\varepsilon > 0\), \(T \ge B^2\rho^2/\varepsilon^2\) passos bastam para uma diferença de no máximo \(\varepsilon\). Com \(B = 5\), \(\rho = 1\) e \(\varepsilon = 0.1\), são 2.500 passos.

E o SGD com o mesmo \(\eta\), no mesmo tipo de \(f\), com \(\|\mathbf v_t\| \le \rho\), ganha o mesmo teto para a diferença **esperada**: \(T \ge B^2\rho^2/\varepsilon^2\) passos bastam para uma acurácia esperada \(\varepsilon\). O ruído só custou uma palavra: “esperada”.

*Prova.* Jensen dá \(f(\bar{\mathbf w}) - f(\mathbf w^\star) \le \frac1T \sum_t (f(\mathbf w^{(t)}) - f(\mathbf w^\star))\). A desigualdade do subgradiente em \(\mathbf w^{(t)}\), com \(\mathbf u = \mathbf w^\star\), limita cada termo por \(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle\). O lema de Lipschitz dá \(\|\mathbf v_t\| \le \rho\), então o lema do passo limita a média desses por \(B\rho/\sqrt T\). E \(B\rho/\sqrt T \le \varepsilon\) é o mesmo que \(T \ge B^2\rho^2/\varepsilon^2\). \(\blacksquare\)

Na caminhada suave (logística) do bloco dobrado lá de cima, em \(\mathbf w = \mathbf 0\), com \(\mathbf w^\star \approx (3.102, -3.393)\): a diferença de altura é \(0.693 - 0.474 = 0.219\), e \(\langle -\mathbf w^\star, (-0.092, 0.067) \rangle = 0.513\). O lema do passo para esse passo só, com \(\eta = 0.5\): \(0.513 \le 21.14 + 0.25 \cdot 0.013\), verdade com muita folga. E a desigualdade da tangente e Jensen, conferidos:

```python
import math

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in S) / 6
w, g, u = (0.0, 0.0), (-0.092, 0.067), (1.0, -1.0)
plane = f(w) + dot((u[0] - w[0], u[1] - w[1]), g)
print(round(f(u), 3), ">=", round(plane, 3))
ws = [(0.0, 0.0), (0.046, -0.0335), (0.0905, -0.067)]
w_bar = tuple(sum(v[j] for v in ws) / 3 for j in (0, 1))
print(f"{f(w_bar):.5f} <= {sum(map(f, ws)) / 3:.5f}")
```

Ele imprime `0.567 >= 0.534` e depois `0.68680 <= 0.68684`.
:::

## Mensagens novas, direto no risco verdadeiro

Até aqui, \(f\) podia ser qualquer função convexa. Agora faça dela o risco verdadeiro \(L_{\mathcal D}\), a única coisa que interessa mesmo e que nunca dá para calcular. O SGD não precisa do gradiente dele. Precisa de uma flecha aleatória que esteja certa na média, e **toda mensagem nova dos seus usuários entrega uma**: um subgradiente da perda daquela mensagem, nos pesos que você tem na mão. Na média do sorteio, os planos de apoio das perdas de cada mensagem formam um plano de apoio do risco verdadeiro. É o que você fez com seis mensagens, e funciona para qualquer \(\mathcal D\).

Cada passo gasta uma mensagem nova, então passos são exemplos, \(T = m\), e o teto, com o melhor tamanho de passo, é \(\rho B/\sqrt m\). Para perdas que respeitam o limite de velocidade \(\rho\) em todos os pesos, como a hinge, essa é a promessa da lição 12b, cumprida: na média, o risco verdadeiro de \(\bar{\mathbf w}\) fica no máximo essa distância acima do melhor da classe. (E a taxa de erro é no máximo o risco hinge.) Se o limite só vale dentro da classe \(\mathcal H\), depois de cada passo leve os pesos de volta para o ponto mais próximo de \(\mathcal H\) (quando a classe é a bola inteira, isso quer dizer encolher os pesos de volta). Essa **projeção** não custa nada à garantia; a prova vem mais adiante.

Tem um aviso escondido na palavra **nova**. A prova precisa que a mensagem seja independente dos pesos que ela encontra. Passe pelo arquivo uma segunda vez, e cada mensagem já ajudou a moldar esses pesos: a flecha deixa de estar certa na média para \(L_{\mathcal D}\), e a garantia acabou.

::: fold Por que uma mensagem nova aponta para o lado certo: as duas provas
Uma estimativa é **não viesada** (*unbiased*, o que não tem a ver com o viés indutivo) quando a esperança condicional dela é a coisa que ela estima.

**Perdas deriváveis.** Sorteie \(z\) de \(\mathcal D\), independente de tudo até aqui, e faça \(\mathbf v_t = \nabla \ell(\mathbf w^{(t)}, z)\). Dado o passado, \(\mathbf w^{(t)}\) está fixo e só \(z\) é aleatório, então

\[ \mathbb E[\mathbf v_t \mid \mathbf w^{(t)}] = \mathbb E_{z \sim \mathcal D}\left[ \nabla \ell(\mathbf w^{(t)}, z) \right] = \nabla \mathbb E_{z \sim \mathcal D}\left[ \ell(\mathbf w^{(t)}, z) \right] = \nabla L_{\mathcal D}(\mathbf w^{(t)}). \]
Tip: Na média, o gradiente numa mensagem nova é o gradiente do risco verdadeiro nos pesos que você tem.

Aqui \(z \sim \mathcal D\) se lê “\(z\) sorteado de \(\mathcal D\)”. O passo do meio troca de lugar o gradiente e a esperança. É a linearidade do gradiente, exata quando \(\mathcal D\) tem um número finito de resultados; para uma \(\mathcal D\) geral, precisa de condições brandas de regularidade, que valem para as perdas deste curso. Aqui está isso com a perda logística em \(\mathbf w = (1, -0.5)\): o gradiente exato do risco, uma estimativa por diferenças finitas e a média de 200.000 gradientes de uma mensagem só.

```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
loss = lambda w, x, y: math.log(1 + math.exp(-y * dot(w, x)))
L_D = lambda w: sum(loss(w, x, y) for x, y in S) / 6
v = lambda w, x, y: [-y * c / (1 + math.exp(y * dot(w, x)))
                     for c in x]

w, h, rng = (1.0, -0.5), 1e-6, random.Random(0)
exact = [sum(v(w, x, y)[j] for x, y in S) / 6 for j in (0, 1)]
numeric = [(L_D((w[0] + h, w[1])) - L_D(w)) / h,
           (L_D((w[0], w[1] + h)) - L_D(w)) / h]
draws = [v(w, *rng.choice(S)) for _ in range(200000)]
mean = [sum(d[j] for d in draws) / len(draws) for j in (0, 1)]
for name, g in (("exact", exact), ("numeric", numeric),
                ("sampled", mean)):
    print(name, [round(c, 2) for c in g])
```

As três linhas imprimem `[-0.02, 0.08]`.

**Perdas não deriváveis, como a hinge.** Seja \(\mathbf v_t\) um subgradiente de \(\ell(\cdot, z)\) em \(\mathbf w^{(t)}\), escolhido por uma regra fixa (como a regra da hinge). Para todo \(\mathbf u\),

\[ \ell(\mathbf u, z) - \ell(\mathbf w^{(t)}, z) \ge \langle \mathbf u - \mathbf w^{(t)}, \mathbf v_t \rangle. \]
Tip: Na mensagem que você sorteou, o plano de inclinação vₜ fica abaixo da perda em qualquer outra escolha de pesos.

Tire a esperança dos dois lados sobre \(z \sim \mathcal D\), condicionada a \(\mathbf w^{(t)}\). A esperança conserva desigualdades, e do lado esquerdo ela transforma cada perda num risco:

\[ L_{\mathcal D}(\mathbf u) - L_{\mathcal D}(\mathbf w^{(t)}) \ge \mathbb E\left[ \langle \mathbf u - \mathbf w^{(t)}, \mathbf v_t \rangle \mid \mathbf w^{(t)} \right] = \langle \mathbf u - \mathbf w^{(t)}, \mathbb E[\mathbf v_t \mid \mathbf w^{(t)}] \rangle. \]
Tip: Na média do sorteio, o mesmo plano fica abaixo do risco verdadeiro, com a flecha média como inclinação.

O último passo tira o vetor fixo de dentro da esperança. Isso vale para todo \(\mathbf u\), então \(\mathbb E[\mathbf v_t \mid \mathbf w^{(t)}]\) é um subgradiente de \(L_{\mathcal D}\) em \(\mathbf w^{(t)}\). Não foi preciso gradiente de coisa nenhuma. E, como o \(z\) novo é independente do passado inteiro, condicionar a \(\mathbf w^{(t)}\) ou a \(\mathbf v_{1:t-1}\) dá a mesma resposta, então a exigência do SGD está cumprida.
:::

::: fold O enunciado exato para aprendizado, a prova e o trabalho que se economiza
Lembre da lição 12b: um problema **convexo-Lipschitz-limitado** tem uma classe convexa \(\mathcal H\) com \(\|\mathbf w\| \le B\) para todo \(\mathbf w \in \mathcal H\), e uma perda \(\ell(\cdot, z)\) que é convexa e \(\rho\)-Lipschitz para todo \(z\). O algoritmo, com um nome que você vai encontrar de novo:

```
SGD-Risk(η, T):
  w(1) ← 0
  for t = 1, 2, ..., T:
    receba um exemplo novo z_t ~ D
    escolha v_t ∈ ∂ℓ(w(t), z_t)
    w(t+1) ← w(t) − η v_t
  return w̄ = (1/T) Σ_{t=1..T} w(t)
```

**Corolário (o SGD aprende problemas convexo-Lipschitz-limitados).** Tome um problema convexo-Lipschitz-limitado com parâmetros \(\rho, B\), cuja perda é convexa e \(\rho\)-Lipschitz para todos os pesos \(\mathbf w \in \mathbb R^d\), como é o caso da hinge. Para todo \(\varepsilon > 0\), rode o SGD em \(T \ge B^2\rho^2/\varepsilon^2\) exemplos novos com \(\eta = B/(\rho\sqrt T)\). Então \(\mathbb E[L_{\mathcal D}(\bar{\mathbf w})] \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon\).

::: formula
\[ \part{mine}{\mathbb E[L_{\mathcal D}(\bar{\mathbf w})]} \le \part{best}{\min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w)} + \part{extra}{\frac{\rho B}{\sqrt T}}. \]

```python
import math

rho, B, T = 1, 5, 10000
best = 163 / 336
extra = <<extra|rho * B / math.sqrt(T)>>
<<mine|print(round(<<best|best>> + extra, 3))>>
```

```text
0.535
```

- best: O menor risco verdadeiro que algum peso da classe tem. Não há quantidade de dados que leve você abaixo dele.
  Here: \(163/336 \approx 0.485\) no mundo das seis mensagens.
- extra: O máximo que aprender com \(T\) exemplos pode custar por cima disso, na média.
  Here: \(5/100 = 0.05\).
- mine: O risco verdadeiro da saída do SGD, na média das sequências de treino.
  Here: no máximo 0,535.
:::

Com o limite de velocidade só dentro de \(\mathcal H\) e com projeção, escolha também subgradientes de comprimento no máximo \(\rho\): bem na beirada de \(\mathcal H\), alguns podem ser mais compridos.

*Prova.* \(L_{\mathcal D}\) é uma média de funções convexas, então é convexa. Cada \(\mathbf v_t\) é um subgradiente de uma função convexa e \(\rho\)-Lipschitz em \(\mathbb R^d\), então \(\|\mathbf v_t\| \le \rho\) pelo lema de Lipschitz. O sorteio novo dá \(\mathbb E[\mathbf v_t \mid \text{passado}] \in \partial L_{\mathcal D}(\mathbf w^{(t)})\). Todo \(\mathbf w \in \mathcal H\) está na bola \(\{\|\mathbf w\| \le B\}\), então o mínimo de \(L_{\mathcal D}\) na bola é no máximo o mínimo dele em \(\mathcal H\). Aplique a garantia do SGD com a bola: com \(\eta = B/(\rho\sqrt T)\), a diferença para o melhor da bola, e portanto para o melhor da classe, é no máximo \(B\rho/\sqrt T\), que é no máximo \(\varepsilon\). \(\blacksquare\)

Agora a conta, com dois milhões de mensagens no arquivo, cerca de 200 contagens de palavras diferentes de zero por mensagem, \(B = 5\), \(\rho = 1\) e \(\varepsilon = 0.05\):

```python
import math

B, rho, eps = 5, 1, 0.05
m, nonzero = 2_000_000, 200
T = math.ceil(B**2 * rho**2 / eps**2)
gd_work = T * m * nonzero
sgd_work = T * nonzero
print(T, f"{gd_work:.1e}", f"{sgd_work:.1e}", gd_work // sgd_work)
print(math.ceil(8 * rho**2 * B**2 / eps**2))
```

Ele imprime `10000 4.0e+12 2.0e+06 2000000` e depois `80000`. A descida exata por 10.000 passos gastaria \(4 \times 10^{12}\) operações, e ainda estaria só minimizando \(L_S\), e ainda faltaria um argumento de generalização. O SGD gasta \(2 \times 10^6\), dois milhões de vezes menos, e a garantia dele já é sobre o risco verdadeiro. A segunda linha é o que o teto da lição 13b para a minimização da perda regularizada pede, \(8\rho^2B^2/\varepsilon^2\): a mesma ordem de grandeza, oito vezes mais exemplos e ainda um problema de otimização por resolver.
:::

## Conserte o bug

De volta à sala de correio, com um plano: retreinar conforme o e-mail chega, com SGD na perda hinge, uma mensagem nova por passo. Só contam as mensagens que os usuários rotulam **depois** da última mudança dos spammers, e elas pingam num ritmo fixo, então as horas que você tem decidem o \(T\). As mensagens são reescaladas para terem comprimento no máximo 1, portanto \(\rho = 1\), e o teto que você acabou de montar é tudo de que precisa: \(B^2/(2\eta T) + \eta/2\).

Tem um porém. Toda manhã, três ondas de spam precisam de três filtros, e o deploy tem um arquivo de configuração com **um** tamanho de passo só, prometido antes do primeiro rótulo. Um filtro vai para o ar quando o teto dele é no máximo a meta \(\varepsilon\). E às vezes a resposta honesta é que nenhum teto leva você até lá. Isso diz respeito à promessa: os filtros podem até se sair bem, e mesmo assim você não poderia assinar por eles.

[[lab-act2]]

::: recap
1. Um passo contra o subgradiente de uma mensagem sorteada está **certo na média, dado o lugar onde você está**: a esperança dele é um subgradiente do risco verdadeiro ali.
2. O gradiente descendente, ou a descida por subgradiente quando há vincos, dá passos contra a inclinação e devolve a média dos iterados. Um subgradiente é a inclinação de um plano que fica abaixo da função.
3. O avanço total na direção de um alvo qualquer é no máximo \(\|\mathbf w^\star\|^2/(2\eta)\) mais \(\frac\eta2\sum\|\mathbf v_t\|^2\), sejam quais forem os vetores. Esse é o motor.
4. Então a diferença esperada do SGD é no máximo \(B^2/(2\eta T) + \eta\rho^2/2\), que vira \(B\rho/\sqrt T\) com o melhor tamanho de passo.
5. Com um exemplo **novo** por passo, isso é uma garantia sobre o risco verdadeiro, na média, com \(B^2\rho^2/\varepsilon^2\) exemplos, em tempo \(O(d)\) cada um.
:::

Aí a auditora da lição 13b entra com o certificado que ela assinou. “Este aqui é do filtro regularizado”, ela diz: os pesos que minimizam o objetivo com penalidade da lição 13a nas mensagens auditadas, os dois milhões que a equipe guarda em arquivo. “Esse eu consigo conferir no arquivo. O seu filtro de fluxo é outro aprendiz, e a garantia dele é sobre um fluxo que ninguém guardou.” Ela só assina um filtro se ele estiver comprovadamente perto do mínimo **daquele** objetivo, e o solver exato continua levando seis horas. **Será que uma mensagem por passo consegue resolver um objetivo fixo numa sequência de treino fixa, e dizer quão perto chegou?** Essa é a próxima lição.

## Ainda com fôlego?

::: fold Os dois termos desenhados, e a conta
[[diagram:tradeoff]]

Chame \(B^2/(2\eta T) + \eta\rho^2/2\) de **diferença certificada**. Para \(B = 5\), \(\rho = 1\), \(T = 10{,}000\):

```python
import math

B, rho, T = 5, 1, 10000
certificate = lambda eta: B**2 / (2 * eta * T) + eta * rho**2 / 2
for eta in (0.01, 0.025, 0.05, 0.1, 0.2):
    print(eta, round(certificate(eta), 4))
eta_best = B / (rho * math.sqrt(T))
print(eta_best, certificate(eta_best), B * rho / math.sqrt(T))
```

Ele imprime `0.01 0.13`, `0.025 0.0625`, `0.05 0.05`, `0.1 0.0625` e `0.2 0.1063`, e depois `0.05 0.05 0.05`. Cortar pela metade ou dobrar o melhor tamanho de passo custa o mesmo (os dois dão 0,0625, um quarto a mais), porque os dois termos trocam de lugar. Errar por um fator de quatro custa mais que o dobro da melhor diferença.

E a outra conta: um passo do SGD lê uma mensagem, e um passo da descida exata lê o arquivo.

[[diagram:stream]]
:::

### Teste o que ficou

::: pencil
1. Uma mensagem está bem em cima do vinco: \(y\langle \mathbf w, \mathbf x \rangle = 1\). Qual é o conjunto \(\partial \ell(\mathbf w, (\mathbf x, y))\) inteiro ali? Para a garantia, faz diferença qual deles o algoritmo escolhe?

:::: answer Confira
Ali as duas peças do máximo valem 0, e \(\partial\ell = \{-\alpha y\mathbf x : \alpha \in [0, 1]\}\), o segmento de \(\mathbf 0\) até \(-y\mathbf x\). Cada vetor desses serve: \(\ell(\mathbf u) \ge \alpha(1 - y\langle \mathbf u, \mathbf x \rangle) + (1 - \alpha) \cdot 0 = \langle \mathbf u - \mathbf w, -\alpha y\mathbf x \rangle\), usando \(1 - y\langle \mathbf w, \mathbf x \rangle = 0\). E nenhum outro serve: mover \(\mathbf u\) em ângulo reto com \(\mathbf x\) não muda a perda, então um subgradiente não tem parte nenhuma nessa direção, e ao longo de \(\mathbf x\) ele fica preso entre as duas inclinações laterais. A escolha não faz diferença: as provas usam só a desigualdade de apoio e \(\|\mathbf v\| \le \rho\). Ela deve ser uma regra fixa de \((\mathbf w, z)\), para que a média seja um subgradiente de \(L_{\mathcal D}\).
::::
:::

::: pencil
2. Antes, abra o bloco dobrado “O teorema provado, com o acaso e tudo”. Qual passo dela usa \(\mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}] \in \partial f(\mathbf w^{(t)})\)? E, se a equipe fizer uma segunda passada nas mesmas 10.000 mensagens, qual igualdade deixa de valer no bloco dobrado “Por que uma mensagem nova aponta para o lado certo” (abra essa antes)?

:::: answer Confira
O passo 3: com o passado fixo, a desigualdade do subgradiente é aplicada à média condicional de \(\mathbf v_t\). Numa segunda passada, \(z_t\) já ajudou a montar \(\mathbf w^{(t)}\), então, dado \(\mathbf w^{(t)}\), ele não tem a distribuição \(\mathcal D\). A primeira igualdade, \(\mathbb E[\mathbf v_t \mid \mathbf w^{(t)}] = \mathbb E_{z \sim \mathcal D}[\nabla \ell(\mathbf w^{(t)}, z)]\), deixa de valer, e a versão dela com subgradientes também. O motivo é a independência perdida, e não “dados ruidosos”.
::::
:::

::: pencil
3. Agora as mensagens têm normas até \(\rho = 2\), a classe tem \(B = 4\), e a meta é \(\varepsilon = 0.1\). De quantas mensagens novas a garantia precisa, e com que \(\eta\)? Um colega dobra o seu \(\eta\) e mantém o \(T\): que diferença fica certificada agora? Se só chegarem 5.000 mensagens novas, qual é o melhor \(\varepsilon\) que dá para certificar? E de volta à sala de correio: com \(\rho = 1\) e \(\varepsilon = 0.05\), \(B = 5\) precisa de 10.000 mensagens. Quanto precisa \(B = 10\)?

:::: answer Confira
\(T = B^2\rho^2/\varepsilon^2 = 16 \cdot 4/0.01 = 6{,}400\), e \(\eta = B/(\rho\sqrt T) = 4/(2 \cdot 80) = 0.025\). Com \(\eta = 0.05\): \(16/(2 \cdot 0.05 \cdot 6400) + 0.05 \cdot 4/2 = 0.025 + 0.1 = 0.125\). Com 5.000 mensagens, o melhor \(\varepsilon\) certificado é \(B\rho/\sqrt{5000} \approx 0.113\), em \(\eta \approx 0.028\). E \(B = 10\) precisa de \(100/0.0025 = 40{,}000\): o \(B\) entra ao quadrado.
::::
:::

### Onde o pessoal escorrega

**“O SGD é uma aproximação do gradiente descendente, então a garantia dele deve ser pior.”** Não: num problema de aprendizado é o contrário. O gradiente descendente em \(L_S\) otimiza o risco empírico e ainda fica devendo um argumento de generalização. O SGD em exemplos novos vai atrás do próprio \(L_{\mathcal D}\).

**“A garantia vale para toda rodada.”** Não: ela vale na média dos sorteios, e uma rodada sozinha pode se sair pior. Para uma afirmação com probabilidade, mantenha os pesos dentro da classe: aí o excesso de risco nunca é negativo, e a desigualdade de Markov (lição 4) diz que, se a esperança dele é no máximo \(\varepsilon\), ele passa de \(\varepsilon/\delta\) com probabilidade no máximo \(\delta\). É grosseiro, mas sai de graça.

**“Mais passadas no arquivo deixam o SGD melhor.”** Não para esta garantia. Sorteie ao acaso do mesmo arquivo várias e várias vezes, e a garantia que você ganha é sobre \(L_S\), e não sobre \(L_{\mathcal D}\). Passe por ele em ordem, e nada desta lição cobre você.

**“Num vinco não existe inclinação, então o método quebra.”** Não: qualquer subgradiente serve.

**“Um passo maior chega lá mais depressa.”** Só que o termo do ruído, \(\eta\rho^2/2\), cresce sem limite.

### O código

::: fold SGD para a perda hinge, com o custo
É o aprendiz que a sala de correio roda, com uma projeção opcional na bola: sempre que um passo leva os pesos para fora, encolha os pesos de volta para a beirada. Com \(B = 1\), os pesos \((3, 4)\), de comprimento 5, viram \((0.6, 0.8)\), e \((0.3, 0.4)\) fica onde está. Assim todos os iterados, e portanto a média, ficam na bola.

```
SGD-Hinge(fluxo, T, η, B):
  w ← 0 em R^d;  total ← 0 em R^d
  for t = 1..T:
    total ← total + w
    (x, y) ← próxima mensagem nova do fluxo
    if y ⟨w, x⟩ < 1:
      w ← w + η · y · x
    if B foi dado and ‖w‖ > B:
      w ← (B / ‖w‖) · w
  return w̄ = total / T
```

**Custo.** Cada passo lê uma mensagem e faz um produto interno e no máximo uma soma de vetores: tempo \(O(d)\), ou \(O(s)\) com mensagens esparsas de \(s\) contagens diferentes de zero (manter \(\|\mathbf w\|\) e o total acumulado atualizados de forma esparsa pede um pouco mais de conta). No total, tempo \(O(Td)\) e espaço \(O(d)\) para \(\mathbf w\) e o total acumulado, seja qual for o tamanho do arquivo. Um passo de gradiente exato em \(L_S\) custa \(O(md)\), então \(T\) deles custam \(O(Tmd)\), com espaço \(O(md)\) para guardar o arquivo. A garantia é cumprida com \(T = \lceil B^2\rho^2/\varepsilon^2 \rceil\) passos, sem \(m\) e sem \(d\) na conta.
:::

::: fold Mão na massa
Só com a biblioteca padrão:

```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]

def hinge(w, x, y): ...
def hinge_subgradient(w, x, y): ...
def risk(w, S): ...
def steps_needed(B, rho, eps): ...
def certificate(B, rho, T, eta): ...
def project(w, B): ...
def sgd(sample, T, eta, B=None): ...

if __name__ == "__main__":
    v = hinge_subgradient((0, 0), (0.6, 0.6), 1)
    assert v == (-0.6, -0.6)
    assert hinge_subgradient((5, 0), (0.8, 0.2), 1) == (0, 0)
    assert steps_needed(5, 1, 0.05) == 10000
    assert steps_needed(4, 2, 0.1) == 6400
    assert abs(certificate(5, 1, 10000, 0.05) - 0.05) < 1e-12
    assert [round(c, 9) for c in project((3, 4), 1)] == [0.6, 0.8]
    assert project((0.3, 0.4), 1) == (0.3, 0.4)
    rng = random.Random(1)
    w_bar, w_last = sgd(lambda: rng.choice(S), 8, 0.5)
    assert [round(c, 9) for c in w_last] == [1.2, -1.05]
    L_star, rng = risk((15 / 7, -65 / 28), S), random.Random(0)
    runs = [risk(sgd(lambda: rng.choice(S), 400, 0.25)[0], S)
            for _ in range(300)]
    excess = sum(runs) / 300 - L_star
    assert excess <= certificate(5, 1, 400, 0.25)
    w_bar, w_last = sgd(lambda: rng.choice(S), 400, 2.0, B=1)
    assert math.hypot(*w_last) <= 1 + 1e-12
```

1. Implemente as funções. `hinge_subgradient` devolve `(0, 0)` quando o score com sinal é pelo menos 1 e \(-y\mathbf x\) nos outros casos (em ponto flutuante, trate qualquer coisa de \(1 - 10^{-9}\) para cima como pelo menos 1, senão o arredondamento tira você do vinco). `steps_needed` é \(\lceil B^2\rho^2/\varepsilon^2 \rceil\) (arredonde a poeira do ponto flutuante antes do teto). `certificate` é a diferença certificada, \(B^2/(2\eta T) + \eta\rho^2/2\). `project` encolhe \(\mathbf w\) de volta para a bola quando ele está fora e, senão, deixa como está.
2. `sgd` recebe uma função `sample()` que devolve um `(x, y)` novo, chama essa função exatamente uma vez por passo e devolve `(w_bar, w_last)`: a média de \(\mathbf w^{(1)}, \dots, \mathbf w^{(T)}\) (some o iterado atual ao total **antes** do passo) e o iterado depois do último passo.
3. Com \(T = 2{,}500\), rode \(\eta = 0.01, 0.03, 0.1, 0.3, 1\), 300 vezes cada. Onde o excesso médio do risco hinge é menor, e onde a diferença certificada para \(B = 5\) é menor?
4. Agora trapaceie: sorteie 100 mensagens uma vez e rode 2.500 passos passando em ciclo por essas 100. Compare \(L_S\) e \(L_{\mathcal D}\) da saída com os de uma rodada honesta, de uma passada só. Qual risco a rodada trapaceira minimizou?
:::

::: fold Uma solução, e o que você deve ver
```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]

def hinge(w, x, y):
    return max(0.0, 1 - y * dot(w, x))

def hinge_subgradient(w, x, y):
    if y * dot(w, x) >= 1 - 1e-9:  # rounding: an exact 1 counts
        return (0, 0)
    return (-y * x[0], -y * x[1])

def risk(w, S):
    return sum(hinge(w, x, y) for x, y in S) / len(S)

def steps_needed(B, rho, eps):
    return math.ceil(round((B * rho / eps) ** 2, 6))

def certificate(B, rho, T, eta):
    return B * B / (2 * eta * T) + eta * rho * rho / 2

def project(w, B):
    n = math.hypot(*w)
    return tuple(w) if n <= B else (w[0] * B / n, w[1] * B / n)

def sgd(sample, T, eta, B=None):
    w, total = (0.0, 0.0), [0.0, 0.0]
    for _ in range(T):
        total[0] += w[0]
        total[1] += w[1]
        x, y = sample()
        v = hinge_subgradient(w, x, y)
        w = (w[0] - eta * v[0], w[1] - eta * v[1])
        if B is not None:
            w = project(w, B)
    return (total[0] / T, total[1] / T), w

L_star = risk((15 / 7, -65 / 28), S)
for eta in (0.01, 0.03, 0.1, 0.3, 1.0):
    rng = random.Random(0)
    runs = [risk(sgd(lambda: rng.choice(S), 2500, eta)[0], S)
            for _ in range(300)]
    print(eta, round(sum(runs) / 300 - L_star, 4),
          round(certificate(5, 1, 2500, eta), 4))

rng = random.Random(0)
few = [rng.choice(S) for _ in range(100)]
again = iter(few * 25)
cheat = sgd(lambda: next(again), 2500, 0.1)[0]
honest = sgd(lambda: rng.choice(S), 2500, 0.1)[0]
for name, w in (("cheat", cheat), ("honest", honest)):
    print(name, round(risk(w, few), 3), round(risk(w, S), 3))
```

Ele imprime `0.01 0.0905 0.505`, `0.03 0.0242 0.1817`, `0.1 0.0092 0.1`, `0.3 0.0179 0.1667`, `1.0 0.0342 0.505`, depois `cheat 0.369 0.491` e `honest 0.38 0.493`.

Tanto o excesso medido quanto a diferença certificada são menores em \(\eta = 0.1\), entre esses cinco, e o medido fica bem abaixo do teto. A rodada trapaceira (`cheat`) só viu as 100 mensagens dela, então o que ela empurrava para baixo era \(L_S\), o risco nelas, e ali ela termina mais baixo que a rodada honesta (`honest`). Em \(L_{\mathcal D}\), as duas quase empatam aqui, porque um mundo com só seis tipos de mensagem já fica bem descrito por 100 delas. Num mundo com milhões de tipos, não conte com isso.
:::

### Um problema para ir mastigando

**Problema 1 (o Perceptron, descendo a ladeira).** Você tem \(m\) mensagens rotuladas \((\mathbf x_i, y_i)\) com \(y_i \in \{\pm 1\}\), e a promessa de que algum vetor de pesos consegue um score com sinal de pelo menos 1 em todas elas. Entre todos os vetores assim, \(\mathbf w^\star\) é o mais curto. Nenhuma mensagem tem comprimento maior que \(R\). Agora dê nota a um filtro só pela pior mensagem dele: \(f(\mathbf w) = \max_{i \in [m]} \left(1 - y_i\langle \mathbf w, \mathbf x_i \rangle\right)\).

- (a) Por que o menor valor de \(f\) entre os vetores que não são mais compridos que \(\mathbf w^\star\) é exatamente 0? E por que \(f(\mathbf w) < 1\) quer dizer que \(\mathbf w\) não comete erro nenhum nessas mensagens?
- (b) Ache um subgradiente de \(f\) num \(\mathbf w\) qualquer.
- (c) Desça a ladeira em \(f\). O que um passo faz, quantos passos garantem um filtro sem erros, e como isso se compara com o Perceptron da lição 9a?

::: fold Três dicas, uma de cada vez
1. No (a): quanto vale \(f(\mathbf w^\star)\)? Depois suponha que um vetor não mais comprido que \(\mathbf w^\star\) tivesse \(f < 0\), e encolha esse vetor.
2. No (b): \(f\) é um máximo de funções afins. Qual afirmação fala de máximos?
3. No (c): você sabe um \(B\) e um \(\rho\). De que tamanho tem que ser \(T\) para sair \(f(\bar{\mathbf w}) < 1\)?
:::

::: fold Confira a sua solução do problema 1
**(a)** \(f(\mathbf w^\star) \le 0\), porque todo score com sinal de \(\mathbf w^\star\) é pelo menos 1. Se algum \(\mathbf w\) com \(\|\mathbf w\| \le \|\mathbf w^\star\|\) tivesse \(f(\mathbf w) < 0\), todos os scores com sinal dele passariam de 1. Multiplicar por \(c = 1/\min_i y_i\langle \mathbf w, \mathbf x_i \rangle < 1\) manteria todos pelo menos em 1, com uma norma menor que \(\|\mathbf w^\star\|\), contra a escolha de \(\mathbf w^\star\). Então o mínimo na bola é 0. E \(f(\mathbf w) < 1\) quer dizer que todo \(y_i\langle \mathbf w, \mathbf x_i \rangle > 0\).

**(b)** Escolha \(j\) com o menor score com sinal. Pela afirmação sobre máximos, \(-y_j\mathbf x_j\) é um subgradiente, e \(f\) é convexa e \(R\)-Lipschitz.

**(c)** O passo é \(\mathbf w \leftarrow \mathbf w + \eta y_j\mathbf x_j\) no pior exemplo. Com \(B = \|\mathbf w^\star\|\), \(\rho = R\) e \(\eta = B/(\rho\sqrt T)\), o corolário dá \(f(\bar{\mathbf w}) \le R\|\mathbf w^\star\|/\sqrt T < 1\) assim que \(T > R^2\|\mathbf w^\star\|^2\), então \(\bar{\mathbf w}\) separa \(S\). O Perceptron só atualiza quando erra e para depois de no máximo \((R\|\mathbf w^\star\|)^2\) atualizações. Aqui a atualização pega o pior exemplo, mesmo quando já não há nada errado, e a garantia é sobre a média. Partindo de \(\mathbf 0\), o \(\eta\) só muda a escala dos iterados, então não muda quais exemplos são escolhidos. \(\blacksquare\)
:::
