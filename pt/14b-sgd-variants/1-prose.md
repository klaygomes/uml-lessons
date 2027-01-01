# Variações do SGD e taxas mais rápidas

## O filtro que ela não assinou

A auditora põe duas folhas na sua mesa: o certificado que ela assinou na [lição 13b](../../13b-strong-convexity/3-page/3-page.html) e uma descrição do filtro novinho da [lição passada](../../14a-gradient-descent/3-page/3-page.html), o que aprende com as mensagens conforme elas chegam. “Esses dois”, diz ela, “não são o mesmo aprendiz.” (O aprendiz é o programa que aprende com os exemplos.)

::: talk
**Auditora:** Esse seu filtro das mensagens que vão chegando foi certificado com quais mensagens?

**Você:** Com mensagens que ainda não chegaram. Na média, o risco verdadeiro dele termina perto do melhor da classe.

**Auditora:** Com um fluxo que ninguém guardou. Eu não tenho como rodar isso de novo. O time tem dois milhões de mensagens rotuladas em arquivo, e o que eu assinei foi o ponto mais baixo de uma função **dessas** mensagens: o quanto o filtro erra no arquivo, mais um preço pelo comprimento dos pesos.

**Você:** O ponto mais baixo dessa função também não é o melhor filtro possível para as mensagens de amanhã.

**Auditora:** Não é. Mas é o que eu assinei. Me mostre o quanto você chega perto dele: um número que, na média, seja de 0,05 ou menos.

**Você:** Então é uma altura acima do fundo da sua tigela, e não um risco em mensagens novas.

**Auditora:** Isso mesmo.
:::

A função dela é o **objetivo regularizado** da [lição 13a](../../13a-stability/3-page/3-page.html), com o preço em \(\lambda = 0.01\). O solver exato leva seis horas. Ela aceita qualquer filtro que fique no máximo 0,05 acima do mínimo, na média sobre as escolhas ao acaso do seu programa.

Se você fica repassando o mesmo arquivo, a promessa da lição passada sobre o risco verdadeiro não vale mais. Só que aqui você quer outra coisa: o fundo de uma função fixa. **Uma caminhada que lê uma mensagem por passo consegue chegar ao fundo da tigela dela, e dá para pôr um teto na distância em que ela vai parar?**

Dá, e bem mais depressa do que o teto da lição passada dava a entender. Quem ajuda é o preço pelo comprimento dos pesos.

::: fold A caixa de ferramentas da lição passada, uma linha para cada
- **Mensagens e pesos.** Uma mensagem são dois scores \(\mathbf x = (x_1, x_2)\), de “free” e de “meeting”, e um rótulo \(y\): \(+1\) é spam, \(-1\) é ok. Um filtro é um vetor de pesos \(\mathbf w\). O **score com sinal** \(y\langle \mathbf w, \mathbf x \rangle\) é positivo quando o filtro acerta.
- **Perda hinge.** \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\). A média dela num arquivo \(S\) é a perda de treino \(L_S\), e o valor esperado dela na próxima mensagem é o risco verdadeiro \(L_{\mathcal D}\).
- **Limite de velocidade.** \(f\) é **\(\rho\)-Lipschitz** quando \(|f(\mathbf u) - f(\mathbf w)| \le \rho\|\mathbf u - \mathbf w\|\). Uma \(f\) convexa em todo o \(\mathbb R^d\) é \(\rho\)-Lipschitz exatamente quando nenhum subgradiente é mais comprido que \(\rho\). Toda mensagem aqui tem \(\|\mathbf x\| \le 1\), então a hinge tem \(\rho = 1\).
- **Subgradiente.** \(\mathbf v \in \partial f(\mathbf w)\) quando \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \mathbf v \rangle\) para todo \(\mathbf u\). Na hinge, ele é \(\mathbf 0\) se o score com sinal for pelo menos 1, e \(-y\mathbf x\) se não for.
- **SGD.** Comece em \(\mathbf w^{(1)} = \mathbf 0\), atualize \(\mathbf w^{(t+1)} = \mathbf w^{(t)} - \eta \mathbf v_t\) com um \(\mathbf v_t\) ao acaso que seja, na média dado o lugar onde você está, um subgradiente, e devolva a média dos iterados, \(\bar{\mathbf w}\). (Iterado é cada ponto por onde a caminhada passa.)
- **Jensen.** Para \(f\) convexa, \(f(\bar{\mathbf w}) \le \frac1T \sum_t f(\mathbf w^{(t)})\).
- **A garantia.** Se \(f\) é convexa, \(\|\mathbf v_t\| \le \rho\) e o alvo \(\mathbf w^\star\) é o melhor ponto com \(\|\mathbf w\| \le B\), então \(\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star) \le B^2/(2\eta T) + \eta\rho^2/2\), o termo da timidez mais o termo do ruído. Isso dá \(B\rho/\sqrt T\) com \(\eta = B/(\rho\sqrt T)\).
- **Mensagens novas.** Um problema convexo-Lipschitz-limitado ([lição 12b](../../12b-convex-learnability/3-page/3-page.html)) com perda convexa e \(\rho\)-Lipschitz para todos os pesos em \(\mathbb R^d\), como é o caso da hinge, dá para aprender, na média, ficando no máximo \(\varepsilon\) acima do melhor de \(\mathcal H\), com \(T \ge B^2\rho^2/\varepsilon^2\) exemplos novos e \(\eta = B/(\rho\sqrt T)\). Se o limite de velocidade só vale dentro de \(\mathcal H\), projete também cada passo no ponto mais próximo de \(\mathcal H\) (puxe de volta para dentro, como a gente vê daqui a pouco) e escolha subgradientes que não passem de \(\rho\).

E a garantia se apoia numa igualdade que esta lição vai usar de novo. O **avanço** de um passo, \(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle\), é o quanto do movimento aponta para o alvo:

\[ \begin{aligned} &\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \\ &\quad = \frac{1}{2\eta} \Big( \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \\ &\qquad\quad - \|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 \Big) \\ &\qquad + \frac\eta2 \|\mathbf v_t\|^2. \end{aligned} \]
Tip: O avanço de um passo é o quanto caiu a distância ao quadrado até o alvo, dividido pelo dobro do tamanho do passo, mais uma cobrança pelo comprimento da flecha.

Veja a identidade no primeiro passo barulhento da lição passada (a mensagem de spam B, \(\eta = 0.5\), com o ponto mais baixo do risco hinge como alvo). O código usa ponto no lugar da vírgula:

```python
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
sub = lambda u, v: (u[0] - v[0], u[1] - v[1])
sq = lambda u: dot(u, u)
eta, w_star = 0.5, (15 / 7, -65 / 28)
w1, v1 = (0.0, 0.0), (-0.6, -0.6)
w2 = sub(w1, (eta * v1[0], eta * v1[1]))
a1, a2 = sq(sub(w1, w_star)), sq(sub(w2, w_star))
progress = dot(sub(w1, w_star), v1)
print(round(a1, 4), round(a2, 4))
print(round(progress, 4),
      round((a1 - a2) / (2 * eta) + eta / 2 * sq(v1), 4))
```

Ele imprime `9.9809 10.268` e depois `-0.1071 -0.1071`. Esse passo se afastou do alvo, e a identidade vale do mesmo jeito.
:::

## A tigela dela, com seis mensagens

Encolha o arquivo dela para os seis tipos de mensagem que você já conhece e use \(\lambda = 0.1\), para os números ficarem camaradas. (O dela é 0,01, e os jobs que ela roda toda noite testam outros. O formato da função é o mesmo.)

| | \(x_1\) | \(x_2\) | \(y\) |
|---|---|---|---|
| A | 0,8 | 0,2 | spam |
| B | 0,6 | 0,6 | spam |
| C | 0,9 | 0,4 | spam |
| D | 0,1 | 0,9 | ok |
| E | 0,4 | 0,8 | ok |
| F | 0,7 | 0,3 | ok |

A função que interessa a ela tem duas partes: o ajuste ao arquivo e uma cobrança por pesos compridos. A lição 13a cobrava \(\lambda\|\mathbf w\|^2\). Aqui a gente cobra a metade disso, o que é só outro jeito de definir o \(\lambda\) e some um 2 das contas daqui para a frente.

::: formula
\[ \part{f}{f(\mathbf w)} = \part{price}{\frac\lambda2 \|\mathbf w\|^2} + \part{fit}{L_S(\mathbf w)}. \]

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
lam, w = 0.1, (1.0, -1.0)
<<fit|L_S = sum(max(0, 1 - y * dot(w, x)) for x, y in S) / 6>>
<<price|price = lam / 2 * dot(w, w)>>
<<f|print(round(price, 4), round(L_S, 4), round(price + L_S, 4))>>
```

```text
0.1 0.6833 0.7833
```

- fit: A perda de treino: a perda hinge média nas mensagens do arquivo.
  Here: 0,6833 em \(\mathbf w = (1, -1)\).
- price: Uma tigela com o fundo no zero. \(\lambda\) (lambda) diz o quanto ela é íngreme.
  Here: \(0.05 \cdot 2 = 0.1\).
- f: A altura do terreno dela em \(\mathbf w\). O que ela quer é o fundo dele.
  Here: \(0.7833\). O ponto mais baixo, \((11/7, -9/7)\), fica em cerca de \(0.7466\).
- all: **Acerte o arquivo, mas pague pelo comprimento dos seus pesos.**
:::

Agora, a flecha ao acaso. Uma mensagem sorteada dá a flecha \(\mathbf v\) da hinge, como da outra vez: \(\mathbf 0\) se o score com sinal for pelo menos 1, e \(-y\mathbf x\) se não for. A inclinação do preço, \(\lambda\mathbf w\), não precisa de sorteio. Então o passo inteiro segue \(\lambda\mathbf w + \mathbf v\).

**Na média, dado o lugar onde você está, \(\lambda\mathbf w + \mathbf v\) é um subgradiente da função dela.** É só disso que uma caminhada precisa para ser chamada de SGD.

::: fold Por que a flecha média é um subgradiente da função inteira
Sorteie \(z\) uniformemente de \(S = (z_1, \dots, z_m)\) e pegue \(\mathbf v_t \in \partial \ell(\mathbf w^{(t)}, z)\) por uma regra fixa, como a regra da hinge. Dado o passado, \(\mathbf w^{(t)}\) está fixo, e a média do passo é \(\lambda\mathbf w^{(t)} + \frac1m \sum_{i=1}^m \mathbf v^{(i)}\), em que \(\mathbf v^{(i)}\) é o subgradiente que a regra dá para o exemplo \(z_i\).

Para todo \(\mathbf u\), cada exemplo dá \(\ell(\mathbf u, z_i) \ge \ell(\mathbf w^{(t)}, z_i) + \langle \mathbf u - \mathbf w^{(t)}, \mathbf v^{(i)} \rangle\). Tirando a média em \(i\), sai a mesma coisa para \(L_S\), com o subgradiente médio. O preço é convexo e diferenciável, com gradiente \(\lambda\mathbf w\), então \(\frac\lambda2\|\mathbf u\|^2 \ge \frac\lambda2\|\mathbf w^{(t)}\|^2 + \langle \mathbf u - \mathbf w^{(t)}, \lambda\mathbf w^{(t)} \rangle\). Some as duas desigualdades: a soma dos subgradientes é um subgradiente da soma. \(\blacksquare\)
:::

## Passos grandes primeiro

A lição passada usava um só tamanho de passo, fixado antes da primeira mensagem. Esta caminhada usa um diferente a cada passo:

\[ \eta_t = \frac{1}{\lambda t}. \]
Tip: O tamanho do passo t: grande no começo, depois a metade disso, um terço, e assim por diante. O preço λ dá a escala.

A sequência dos tamanhos de passo se chama **agenda** (*schedule*). Com \(\lambda = 0.1\), esta vai de 10 para 5, depois 3,33, depois 2,5, e no passo 1.000 já caiu para 0,01. Você começa em \(\mathbf w^{(1)} = \mathbf 0\), e o primeiro sorteio é a mensagem de spam B.

::: guess
B tem score com sinal 0 no começo, então \(\mathbf v_1 = (-0.6, -0.6)\), e o preço não tem inclinação em \(\mathbf 0\). Com \(\eta_1 = 10\), onde o primeiro passo deixa você?

- Em \((0.3, 0.3)\), como na lição passada: Aquele era um passo de tamanho 0,5. Este é vinte vezes maior.
+ Em \((6, 6)\): Isso. Dez vezes \((0.6, 0.6)\).
- Em \((0.06, 0.06)\): Você multiplicou por \(\lambda\). O tamanho do passo é \(1/(\lambda t)\), com o \(\lambda\) embaixo.

---

Você vai parar em \((6, 6)\). A função dela ali vale **7,3**, e no começo valia 1. Com uma mensagem só, você ficou sete vezes pior que um filtro que não faz nada.

:::

Você poria isso no ar? Eu também não. Mas aguente esse filtro mais um passo.

::: pencil
O segundo sorteio é E, o café na reunião: \((0.4, 0.8)\), ok. O tamanho do passo agora é 5. Saindo de \((6, 6)\), para onde você vai? Não esqueça a inclinação do próprio preço, \(\lambda\mathbf w\).

:::: answer Confira a sua resposta
O score de E é 7,2, e essa mensagem é ok, então \(\mathbf v_2 = (0.4, 0.8)\). O preço soma \(0.1 \cdot (6, 6) = (0.6, 0.6)\). A flecha inteira é \((1.0, 1.4)\), e \((6, 6) - 5 \cdot (1.0, 1.4) = (1, -1)\).

É o ponto da seção anterior, onde a função dela vale 0,783. Duas mensagens, e você está 0,037 acima do fundo.
::::
:::

O terceiro sorteio é A, o prêmio FREE, e leva você para \((10/3, 0)\), que a figura escreve como \((3.3, 0)\). Você se afasta um pouco de novo: a caminhada ainda quica, só que menos.

[[diagram:walk]]

Por que não é preciso desfazer o salto maluco? Ponha \(\eta_t = 1/(\lambda t)\) numa atualização e arrume:

\[ \begin{aligned} \mathbf w^{(t+1)} &= \mathbf w^{(t)} - \frac{1}{\lambda t}\left( \lambda \mathbf w^{(t)} + \mathbf v_t \right) \\ &= \frac{t-1}{t}\,\mathbf w^{(t)} - \frac{1}{\lambda t}\,\mathbf v_t. \end{aligned} \]
Tip: A inclinação do preço encolhe os pesos antigos para uma fração (t−1)/t do que eram, e aí a flecha da mensagem nova entra com peso 1 sobre λt.

**Guarde quase toda a média antiga e misture um eleitor novo.** O primeiro passo não guarda nada, o segundo guarda a metade, o centésimo guarda 99 partes em 100. Começando em \(\mathbf 0\), depois de \(t\) passos isso dá:

::: formula
\[ \part{next}{\mathbf w^{(t+1)}} = -\part{scale}{\frac{1}{\lambda t}} \part{sum}{\sum_{i=1}^{t} \mathbf v_i}. \]

```python
lam = 0.1
arrows = [(-0.6, -0.6), (0.4, 0.8), (-0.8, -0.2)]  # B, E, A
t = len(arrows)
<<sum|total = [sum(v[j] for v in arrows) for j in (0, 1)]>>
<<next|w = [-<<scale|1 / (lam * t)>> * total[j] for j in (0, 1)]>>
print([round(c, 3) for c in w])
```

```text
[3.333, -0.0]
```

- sum: Some todas as flechas de mensagem sorteadas até aqui. A inclinação do preço não entra.
  Here: B, E e A somam \((-1, 0)\).
- scale: Um sobre \(\lambda t\).
  Here: \(1/0.3\).
- next: Onde você está depois de \(t\) passos.
  Here: \((10/3, 0)\), o terceiro passo de novo. (O Python escreve o zero com um menos.)
- all: **Você está em menos a flecha média das mensagens, dividida por \(\lambda\).** Toda flecha já sorteada tem o mesmo voto.
:::

Então o \((6, 6)\) foi o primeiro voto, e depois ele teve que dividir o espaço.

E a caminhada também não tem como ir parar longe. O limite de velocidade \(\rho\) da perda é 1, porque as mensagens são escaladas para terem comprimento 1 no máximo, então nenhuma flecha de mensagem passa de 1. A média das flechas também não passa, e por isso \(\lambda\mathbf w^{(t)}\) nunca é mais comprido que \(\rho\). Some uma flecha nova e **nenhum passo inteiro passa de \(2\rho\)**, o dobro do limite da perda. Guarde essa informação.

::: fold O desenrolar, linha por linha, e uma conferência
Pegue a atualização de uma linha, lá de cima, e faça o mesmo com o \(\mathbf w^{(t)}\) que está dentro dela:

\[ \mathbf w^{(t+1)} = \frac{t-1}{t}\left( \frac{t-2}{t-1}\mathbf w^{(t-1)} - \frac{1}{\lambda(t-1)}\mathbf v_{t-1} \right) - \frac{1}{\lambda t}\mathbf v_t. \]
Tip: A mesma atualização, escrita um passo mais para trás.

O fator \(\frac{t-1}{t}\) transforma \(\frac{1}{\lambda(t-1)}\) em \(\frac{1}{\lambda t}\). Cada novo desenrolar faz o mesmo, então toda flecha do passado acaba com o peso \(\frac{1}{\lambda t}\), e a coisa para em \(\frac01 \mathbf w^{(1)} = \mathbf 0\):

\[ \mathbf w^{(t+1)} = -\frac{1}{\lambda t}\sum_{i=1}^t \mathbf v_i. \]
Tip: Todas as flechas até aqui, somadas com pesos iguais e viradas ao contrário.

**O comprimento de um passo.** Se a perda é \(\rho\)-Lipschitz, todo \(\|\mathbf v_i\| \le \rho\). Então, para \(t \ge 2\), \(\|\lambda\mathbf w^{(t)}\| \le \frac1{t-1}\sum_{i<t} \|\mathbf v_i\| \le \rho\), e \(\mathbf w^{(1)} = \mathbf 0\) também não é problema. Portanto

\[ \|\lambda\mathbf w^{(t)} + \mathbf v_t\| \le 2\rho. \]
Tip: Um vetor de passo inteiro tem no máximo o dobro do comprimento do limite de velocidade da perda.

Aqui está a forma fechada conferida contra 1.000 passos dados um a um, nas seis mensagens:

```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
lam, rho, T, rng = 0.1, 1.0, 1000, random.Random(0)
w, vs, biggest = (0.0, 0.0), [], 0.0
for t in range(1, T + 1):
    x, y = rng.choice(S)
    v = (-y * x[0], -y * x[1]) if y * dot(w, x) < 1 else (0, 0)
    vs.append(v)
    w = tuple(c - (lam * c + g) / (lam * t) for c, g in zip(w, v))
    biggest = max(biggest, lam * math.hypot(*w))
closed = [-sum(u[j] for u in vs) / (lam * T) for j in (0, 1)]
print([round(c, 6) for c in w], [round(c, 6) for c in closed])
print(round(biggest, 3), "<=", rho)
```

Ele imprime `[1.517, -1.25] [1.517, -1.25]` e depois `0.906 <= 1.0`.
:::

Três passos não provam nada. Qual caminhada termina mais perto do fundo, esta ou a de passo constante da lição passada? Aposte primeiro e depois arraste.

[[lab]]

## E se a gente só cercasse a caminhada?

O salto até \((6, 6)\) deixa o pessoal nervoso. Então cerque a caminhada dentro de uma classe \(\mathcal H\): se um passo cair fora, **volte para o ponto mais próximo da classe.** Isso é a **projeção**. Parece trapaça, mas a garantia continua igualzinha, porque **puxar de volta para um conjunto convexo nunca afasta você de nenhum ponto de dentro dele**, e isso inclui o seu alvo. O problema dela não precisa de cerca, mas a caminhada da lição passada pode usar uma.

::: fold O lema da projeção, a figura e a prova dele, e o que a cerca faz com a caminhada
**Lema (projeção).** Seja \(\mathcal H\) um conjunto convexo fechado e \(\mathbf v\) o ponto de \(\mathcal H\) mais próximo de \(\mathbf w\). Então \(\|\mathbf v - \mathbf u\| \le \|\mathbf w - \mathbf u\|\) para todo \(\mathbf u \in \mathcal H\).

[[diagram:projection]]

Na bola de raio \(B\), projetar é reescalar \(\mathbf w \mapsto \mathbf w \cdot \min(1, B/\|\mathbf w\|)\), em que \(\mapsto\) se lê “é levado em” (e o \(\mathbf 0\) fica onde está). Com \(B = 1\), o ponto \((3, 4)\) vai para \((0.6, 0.8)\). Se a classe é a sua aposta sobre quais filtros fazem sentido, você quer que a saída esteja dentro dela.

*Prova.* Aqui \(\mathbf v = \operatorname{argmin}_{\mathbf x \in \mathcal H} \|\mathbf x - \mathbf w\|^2\), em que argmin quer dizer o lugar onde isso fica menor. Fixe \(\mathbf u \in \mathcal H\). Para todo \(\alpha \in (0, 1)\), o ponto \(\mathbf v + \alpha(\mathbf u - \mathbf v)\) está no segmento entre dois pontos de \(\mathcal H\), então ele está em \(\mathcal H\), pela convexidade. Como \(\mathbf v\) é o ponto de \(\mathcal H\) mais próximo de \(\mathbf w\), e abrindo o quadrado de uma soma,

\[ \begin{aligned} &\|\mathbf v - \mathbf w\|^2 \\ &\quad \le \|\mathbf v + \alpha(\mathbf u - \mathbf v) - \mathbf w\|^2 \\ &\quad = \|\mathbf v - \mathbf w\|^2 \\ &\qquad + 2\alpha \langle \mathbf v - \mathbf w, \mathbf u - \mathbf v \rangle \\ &\qquad + \alpha^2 \|\mathbf u - \mathbf v\|^2. \end{aligned} \]
Tip: Sair do ponto mais próximo na direção de u não tem como deixar você mais perto de w.

Cancele \(\|\mathbf v - \mathbf w\|^2\) e divida por \(\alpha > 0\): \(2\langle \mathbf v - \mathbf w, \mathbf u - \mathbf v \rangle \ge -\alpha \|\mathbf u - \mathbf v\|^2\). Faça \(\alpha \to 0\): \(\langle \mathbf v - \mathbf w, \mathbf u - \mathbf v \rangle \ge 0\). O ângulo em \(\mathbf v\), entre o caminho de volta para \(\mathbf w\) e o caminho até \(\mathbf u\), é pelo menos um ângulo reto. Agora escreva \(\mathbf w - \mathbf u = (\mathbf w - \mathbf v) + (\mathbf v - \mathbf u)\) e abra:

\[ \begin{aligned} \|\mathbf w - \mathbf u\|^2 &= \|\mathbf w - \mathbf v\|^2 \\ &\quad + \|\mathbf v - \mathbf u\|^2 \\ &\quad + 2\langle \mathbf v - \mathbf w, \mathbf u - \mathbf v \rangle. \end{aligned} \]
Tip: A distância ao quadrado de w até u se divide nos dois trechos que passam por v e num termo cruzado.

O primeiro e o último termo nunca são negativos, então \(\|\mathbf w - \mathbf u\|^2 \ge \|\mathbf v - \mathbf u\|^2\). \(\blacksquare\)

Uma conferência com cem mil pontos ao acaso e a bola de raio 1:

```python
import math
import random

rng, B = random.Random(0), 1.0
norm = lambda u: math.hypot(*u)
dist2 = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
project = lambda w: tuple(c * min(1, B / norm(w)) for c in w)
gaps = []
for _ in range(100000):
    w = (rng.uniform(-4, 4), rng.uniform(-4, 4))
    r = B * math.sqrt(rng.random())
    a = rng.uniform(0, 2 * math.pi)
    u = (r * math.cos(a), r * math.sin(a))
    gaps.append(dist2(w, u) - dist2(project(w), u))
print(min(gaps) >= 0)
```

Ele imprime `True`.

**Na caminhada.** A atualização vira dois meios movimentos: \(\mathbf w^{(t+\frac12)} = \mathbf w^{(t)} - \eta \mathbf v_t\) e depois \(\mathbf w^{(t+1)} = \operatorname{argmin}_{\mathbf w \in \mathcal H} \|\mathbf w - \mathbf w^{(t+\frac12)}\|\). O \(t + \frac12\) marca um ponto no meio do caminho, antes de qualquer correção. Peça que \(\mathcal H\) contenha o \(\mathbf 0\), onde a caminhada começa. Aí todo iterado está em \(\mathcal H\) e, como \(\mathcal H\) é convexo, a média deles também está.

O lema do passo só usava a regra de atualização através da identidade dele, que agora vale para o meio passo. Com \(\mathbf w^\star \in \mathcal H\), o lema da projeção diz que \(\|\mathbf w^{(t+1)} - \mathbf w^\star\| \le \|\mathbf w^{(t+\frac12)} - \mathbf w^\star\|\), então colocar \(\mathbf w^{(t+1)}\) no lugar do meio passo só pode aumentar o lado direito:

\[ \begin{aligned} &\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \\ &\quad \le \frac{1}{2\eta} \Big( \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \\ &\qquad\quad - \|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 \Big) \\ &\qquad + \frac\eta2 \|\mathbf v_t\|^2. \end{aligned} \]
Tip: Com cerca, o avanço de um passo é no máximo a queda da distância ao quadrado sobre duas vezes o tamanho do passo, mais a cobrança pelo comprimento dele.

Uma igualdade virou uma desigualdade no sentido certo. As quedas ainda se cancelam em cadeia, então o lema do passo, a garantia do SGD e o corolário de aprendizado continuam valendo com a projeção.
:::

## Por que a tigela compra velocidade

A caminhada dela se sai muito melhor que o \(1/\sqrt T\) da lição passada, por um motivo que vem em três jogadas. A terceira é a chatinha.

Antes, duas palavras que você viu na lição passada. O alvo \(\mathbf w^\star\) agora é o ponto mais baixo da função dela. A sua **altura** é \(f(\mathbf w) - f(\mathbf w^\star)\), o quanto você está acima do fundo. O **avanço** de um passo é \(\langle \mathbf w - \mathbf w^\star, \mathbf v \rangle\): o movimento vai na direção de \(-\mathbf v\), e o avanço diz quanto dele é na direção do alvo.

### Jogada 1: uma tigela faz a inclinação prometer a mais

A [lição 13b](../../13b-strong-convexity/3-page/3-page.html) chamou de **fortemente convexa** uma função que se curva pelo menos tanto quanto uma tigela. O preço dela é \(\lambda\)-fortemente convexo, somar o \(L_S\) convexo mantém isso, e uma função assim (sendo contínua) tem exatamente um ponto mais baixo. (A lição 13b escrevia essa força como \(\sigma\).)

Em qualquer função convexa, a sua altura é no máximo o avanço do passo exato. Numa tigela, vale mais que isso.

[[diagram:bowl]]

Em \(\mathbf 0\), a inclinação promete uma queda de 0,4595 no caminho até o alvo, mas a função só cai 0,2534 de verdade. O que falta, 0,2061, é \(\frac\lambda2\) vezes a distância ao quadrado até o alvo (aqui exatamente, porque nenhuma mensagem passa pelo vinco da hinge no caminho). O motivo: **uma tigela fica acima da reta da inclinação por pelo menos \(\frac\lambda2\) vezes a distância ao quadrado.** Escreva isso para a reta que sai de \(\mathbf w\) e chega em \(\mathbf u\), troque os sinais, e sai a afirmação.

**Afirmação (convexidade forte e subgradientes).** Pegue uma função \(f\) que seja \(\lambda\)-fortemente convexa, dois pontos quaisquer \(\mathbf w\) e \(\mathbf u\), e qualquer \(\mathbf v \in \partial f(\mathbf w)\). Então o avanço de \(\mathbf w\) rumo a \(\mathbf u\) tem este piso,

::: formula
\[ \part{left}{\langle \mathbf w - \mathbf u, \mathbf v \rangle} \ge \part{height}{f(\mathbf w) - f(\mathbf u)} + \part{bonus}{\frac\lambda2 \|\mathbf w - \mathbf u\|^2}. \]

```python
lam = 0.1
f = lambda w: lam / 2 * w * w      # a tigela pura, um peso só
w, u, v = 1.0, -1.0, 0.1           # v é a inclinação em w
<<left|left = (w - u) * v>>
<<height|height = f(w) - f(u)>>
<<bonus|bonus = lam / 2 * (w - u) ** 2>>
print(round(left, 3), round(height + bonus, 3))
```

```text
0.2 0.2
```

- left: O avanço: o que a inclinação em \(\mathbf w\) diz que você ganharia indo até \(\mathbf u\).
  Here: \(2 \cdot 0.1 = 0.2\).
- height: O que você ganha de verdade.
  Here: 0. Os dois lados da tigela têm a mesma altura.
- bonus: O extra que a tigela garante. Ele cresce com a distância ao quadrado.
  Here: \(0.05 \cdot 4 = 0.2\).
- all: **Numa tigela, o avanço cobre a sua altura acima do alvo, mais um bônus por estar longe dele.**
:::

::: fold A definição com o λ dentro, e uma conferência ao acaso
Uma função é **\(\lambda\)-fortemente convexa** quando o gráfico dela fica abaixo de toda corda por pelo menos uma certa folga:

::: formula
\[ \begin{aligned} \part{left}{f(\alpha\mathbf w + (1-\alpha)\mathbf u)} &\le \part{chord}{\alpha f(\mathbf w) + (1-\alpha) f(\mathbf u)} \\ &\quad - \part{sag}{\frac\lambda2 \alpha(1-\alpha)\|\mathbf w - \mathbf u\|^2}. \end{aligned} \]

```python
lam = 0.1
f = lambda w: lam / 2 * w * w
w, u, a = 1.0, -1.0, 0.5
<<left|left = f(a * w + (1 - a) * u)>>
<<chord|chord = a * f(w) + (1 - a) * f(u)>>
<<sag|sag = lam / 2 * a * (1 - a) * (w - u) ** 2>>
print(round(left, 3), round(chord - sag, 3))
```

```text
0.0 0.0
```

- left: A função num ponto que está a uma fração \(\alpha\) do caminho, com \(\alpha\) entre 0 e 1.
  Here: o meio, \(w = 0\), altura 0.
- chord: A reta entre as duas pontas, no mesmo lugar.
  Here: 0,05.
- sag: A barriga que você exige. Ela é máxima no meio e some nas pontas.
  Here: \(0.05 \cdot 0.25 \cdot 4 = 0.05\).
- all: **O gráfico fica abaixo de cada corda pelo menos tanto quanto a tigela \(\frac\lambda2\|\mathbf w\|^2\) fica.** A tigela pura passa raspando.
:::

A afirmação do texto, rearrumada, diz \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \mathbf v \rangle + \frac\lambda2\|\mathbf w - \mathbf u\|^2\): a função sobe acima de cada plano de apoio pelo menos \(\frac\lambda2\) vezes a distância ao quadrado. A prova é o Problema 1, mais abaixo, com dicas. Aqui estão as duas desigualdades conferidas ao acaso numa tigela com um vinco, \(0.05w^2 + |w|\):

```python
import random

rng, lam = random.Random(0), 0.1
f = lambda w: lam / 2 * w * w + abs(w)
sub = lambda w: lam * w + (1 if w > 0 else -1 if w < 0 else 0)
chord, plane = [], []
for _ in range(100000):
    w, u, a = rng.uniform(-3, 3), rng.uniform(-3, 3), rng.random()
    sag = lam / 2 * a * (1 - a) * (w - u) ** 2
    mid = f(a * w + (1 - a) * u)
    chord.append(a * f(w) + (1 - a) * f(u) - sag - mid)
    plane.append((w - u) * sub(w) - (f(w) - f(u))
                 - lam / 2 * (w - u) ** 2)
print(min(chord) > -1e-12, min(plane) > -1e-12)
```

Ele imprime `True True`.
:::

### Jogada 2: na média, a flecha sorteada ajuda você

O avanço é um produto interno com a flecha, então a média dele sobre os sorteios é o avanço da flecha média, e essa flecha é um subgradiente. Escreva \(a_t\) para a sua distância ao quadrado até o alvo antes do passo \(t\). **Na média, dado o lugar onde você está, o avanço de um passo é pelo menos a sua altura mais \(\frac\lambda2 a_t\).** Isso vale em qualquer lugar onde você esteja, então vale também na média sobre todos os lugares onde você poderia estar.

### Jogada 3: o bônus paga os passos que encolhem

Então o avanço tem um piso. Ele também tem uma conta exata, que é a identidade da lição passada: a queda da distância ao quadrado, \(a_t - a_{t+1}\), sobre \(2\eta_t\), mais \(\frac{\eta_t}{2}\) vezes o comprimento do passo ao quadrado. Com \(\eta_t = 1/(\lambda t)\), a conta fica assim:

\[ \text{avanço} = \frac{\lambda t}{2}\,(a_t - a_{t+1}) + \text{cobrança}. \]
Tip: O que um passo ganha é a queda da distância ao quadrado, multiplicada por λt/2, mais uma cobrança pelo comprimento do passo. A cobrança é o comprimento ao quadrado sobre 2λt.

A jogada 2 é o piso desse mesmo avanço, na média:

\[ \text{avanço} \ge \text{altura} + \frac\lambda2\, a_t. \]
Tip: O piso da tigela: a sua altura, mais λ/2 vezes a sua distância ao quadrado.

Ponha o piso embaixo dessa conta e passe o bônus \(\frac\lambda2 a_t\) para o outro lado:

\[ \begin{aligned} \text{altura} &\le \frac{\lambda t}{2}(a_t - a_{t+1}) - \frac\lambda2 a_t + \text{cobrança} \\ &= \frac\lambda2 \Big( (t-1)\,a_t - t\,a_{t+1} \Big) + \text{cobrança}. \end{aligned} \]
Tip: O bônus tira uma unidade da distância antiga, então t unidades viram t−1. Tudo isso vale na média sobre os sorteios.

Esse \(t - 1\) é a sacada toda. Sem o bônus, o passo \(t\) entregaria \(t\,a_{t+1}\) e o passo seguinte cobraria \((t+1)\,a_{t+1}\), e nada se cancelaria. Com o bônus, os dois termos ficam iguais e se cancelam. Experimente três rodadas com distâncias inventadas, \(a_1 = 4\), \(a_2 = 9\), \(a_3 = 1\), \(a_4 = 2\):

| \(t\) | \((t-1)\,a_t\) | \(-\,t\,a_{t+1}\) |
|---|---|---|
| 1 | \(0 \cdot 4\) | \(-1 \cdot 9\) |
| 2 | \(1 \cdot 9\) | \(-2 \cdot 1\) |
| 3 | \(2 \cdot 1\) | \(-3 \cdot 2\) |

O 1 vezes 9 sai e volta, o 2 vezes 1 também, e o total é \(-3 \cdot 2\). Aqui está a mesma coisa nos seus três passos feitos à mão, com o salto maluco e tudo:

[[diagram:ledger]]

O enorme 72,69, que veio de \((6, 6)\), volta logo na linha seguinte. De \(T\) passos, só sobra \(-\frac{\lambda T}{2} a_{T+1}\), que nunca é positivo, então dá para jogar esse termo fora. Ficam só as cobranças.

Digamos por enquanto que nenhum passo inteiro passe de \(G\). Então cada cobrança é no máximo \(\frac{G^2}{2\lambda t}\), e na hora de somar aparece \(1 + \frac12 + \frac13 + \dots + \frac1T\), que nunca passa de \(1 + \log T\). Divida por \(T\) e use a tigela mais uma vez (a altura no **lugar** médio não passa da média das alturas):

::: formula
\[ \part{gap}{\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star)} \le \part{scale}{\frac{G^2}{2\lambda T}} \part{log}{(1 + \log T)}. \]

```python
import math

G, lam, T = 1, 0.1, 1000
scale = <<scale|G**2 / (2 * lam * T)>>
log = <<log|1 + math.log(T)>>
<<gap|print(round(scale, 4), round(log, 3), round(scale * log, 4))>>
```

```text
0.005 7.908 0.0395
```

- scale: A cobrança do último passo de todos. Mais passos ou um preço mais íngreme deixam essa cobrança menor. \(G\) limita o comprimento de um passo inteiro.
  Here: \(1/200 = 0.005\).
- log: Quanto os primeiros passos, que são os caros, aumentam isso. \(\log\) é o logaritmo natural.
  Here: \(\log 1000 \approx 6.9\), então cerca de 7,9.
- gap: O quanto \(\bar{\mathbf w}\) está acima do fundo, na média sobre os sorteios.
  Here: no máximo 0,0395, para passos inteiros que não passem de 1. Os dela podem ter comprimento 2, o que dá quatro vezes isso, 0,158.
- all: **Com passos de tamanho \(1/(\lambda t)\), a diferença esperada até o mínimo encolhe como \(\log T\) sobre \(T\).**
:::

Conte para um amigo assim: a tigela soma um bônus ao avanço de cada passo, o bônus transforma \(t\) em \(t - 1\) para as distâncias voltarem a se cancelar, e só sobram as cobranças pequenas.

::: fold O algoritmo e o teorema, provado por inteiro
```
SGD-StronglyConvex(f, λ, T, H):   (H contém 0)
  w(1) ← 0
  for t = 1..T:
    escolha v_t ao acaso de modo que
      E[v_t | v_1, ..., v_{t-1}] ∈ ∂f(w(t))
    η_t ← 1 / (λ t)
    w(t+½) ← w(t) − η_t v_t
    w(t+1) ← argmin_{w ∈ H} ‖w − w(t+½)‖²
  return w̄ = (1/T) Σ_{t=1..T} w(t)
```

Aqui \(\mathbf v_t\) é o vetor do passo inteiro (no problema dela, \(\lambda\mathbf w^{(t)}\) mais a flecha da mensagem), e \(\mathcal H\) é um conjunto convexo fechado que contém o \(\mathbf 0\). No problema dela, \(\mathcal H = \mathbb R^d\), e a linha da projeção não faz nada.

**Teorema (SGD para funções fortemente convexas).** Suponha que os passos tenham comprimento ao quadrado médio \(\mathbb E[\|\mathbf v_t\|^2] \le G^2\) em todo \(t\), e que \(f\) seja \(\lambda\)-fortemente convexa. Então, contra um melhor ponto \(\mathbf w^\star \in \operatorname{argmin}_{\mathbf w \in \mathcal H} f(\mathbf w)\), a saída da caminhada tem \(\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star) \le \frac{G^2}{2\lambda T}(1 + \log T)\).

Repare que \(G\) limita a média do comprimento ao quadrado do vetor do passo, e não cada um deles.

*Prova.* Seja \(a_t = \|\mathbf w^{(t)} - \mathbf w^\star\|^2\), e seja \(\nabla^{(t)} = \mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}]\), que é um subgradiente de \(f\) em \(\mathbf w^{(t)}\) por exigência do algoritmo. Aqui \(\mathbf v_{1:t-1}\) são as escolhas anteriores, e as esperanças sem a barra são sobre a execução inteira.

::: steps
A afirmação, em \(\mathbf w^{(t)}\), com \(\mathbf u = \mathbf w^\star\) e o subgradiente \(\nabla^{(t)}\), vale em qualquer resultado dos sorteios:

\[ \langle \mathbf w^{(t)} - \mathbf w^\star, \nabla^{(t)} \rangle \ge f(\mathbf w^{(t)}) - f(\mathbf w^\star) + \frac\lambda2 a_t. \]
Tip: O avanço do passo exato cobre a sua altura mais o bônus.

Why: \(f\) é \(\lambda\)-fortemente convexa.

Abrindo o meio passo, \(\|\mathbf w^{(t+\frac12)} - \mathbf w^\star\|^2 = a_t - 2\eta_t\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle + \eta_t^2 \|\mathbf v_t\|^2\), e \(a_{t+1}\) é no máximo isso. Então

\[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{a_t - a_{t+1}}{2\eta_t} + \frac{\eta_t}{2}\|\mathbf v_t\|^2. \]
Tip: O avanço de um passo é pago pela queda da distância ao quadrado e pelo comprimento do passo.

Why: o lema da projeção, com \(\mathbf w^\star \in \mathcal H\).

Tire as esperanças. Fixe o passado, para que \(\mathbf w^{(t)} - \mathbf w^\star\) seja um vetor fixo que dá para puxar para fora do produto interno, e depois tire a média sobre o passado. Isso dá \(\mathbb E\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle = \mathbb E\langle \mathbf w^{(t)} - \mathbf w^\star, \nabla^{(t)} \rangle\), e então

\[ \mathbb E\langle \mathbf w^{(t)} - \mathbf w^\star, \nabla^{(t)} \rangle \le \frac{\mathbb E[a_t - a_{t+1}]}{2\eta_t} + \frac{\eta_t}{2}G^2. \]
Tip: A mesma conta para a direção exata, na média sobre a execução.

Why: a lei da esperança total, como na lição passada, e \(\mathbb E\|\mathbf v_t\|^2 \le G^2\).

Encadeie isso com o primeiro passo:

\[ \begin{aligned} &\mathbb E[f(\mathbf w^{(t)})] - f(\mathbf w^\star) \\ &\quad \le \mathbb E\left[ \frac{a_t - a_{t+1}}{2\eta_t} - \frac\lambda2 a_t \right] \\ &\qquad + \frac{\eta_t}{2}G^2. \end{aligned} \]
Tip: A sua altura média é no máximo o que as distâncias permitem depois do bônus, mais a cobrança.

Why: um piso e um teto para o mesmo avanço.

Como \(\frac{1}{2\eta_t} = \frac{\lambda t}{2}\), o colchete é \(\frac\lambda2( t a_t - t a_{t+1} - a_t ) = \frac\lambda2\big( (t-1)a_t - t\,a_{t+1} \big)\). Somando em \(t = 1, \dots, T\), o \(-t\,a_{t+1}\) do passo \(t\) cancela o \(+t\,a_{t+1}\) do passo \(t + 1\), o primeiro termo de todos é \(0 \cdot a_1\), e o que resta é \(-\frac{\lambda T}{2} a_{T+1} \le 0\). Então

\[ \begin{aligned} &\sum_{t=1}^T \big( \mathbb E[f(\mathbf w^{(t)})] - f(\mathbf w^\star) \big) \\ &\quad \le \frac{G^2}{2} \sum_{t=1}^T \eta_t = \frac{G^2}{2\lambda} \sum_{t=1}^T \frac1t. \end{aligned} \]
Tip: Todas as alturas juntas são no máximo a soma de todas as cobranças.

Why: a soma é telescópica.

Por fim, \(\sum_{t=1}^T 1/t \le 1 + \int_1^T ds/s = 1 + \log T\), porque cada \(1/t\) com \(t \ge 2\) é no máximo a integral de \(1/s\) em \([t-1, t]\). Divida por \(T\) e aplique Jensen, \(f(\bar{\mathbf w}) \le \frac1T\sum_t f(\mathbf w^{(t)})\), dentro da esperança.

Why: \(f\) é convexa.
:::

\(\blacksquare\)
:::

Para cortar pela metade um teto de \(1/\sqrt T\), você precisa de quatro vezes mais passos. Para cortar este pela metade, cerca de duas vezes.

[[diagram:rates]]

Esse \(\log T\) vem dos primeiros passos, os caros. Se você esquecer a juventude maluca e tirar a média só dos últimos \(T/2\) iterados, análises mais finas fazem o \(\log T\) sumir. Há cotas até para o último iterado \(\mathbf w^{(T)}\) sozinho. A gente não vai provar essas aqui.

## O filtro dela, assinado

Hora de colocar os números dela na fórmula. As mensagens dela são escaladas para terem comprimento 1 no máximo, como na lição 14a, então o limite da perda é \(\rho = 1\). O passo inteiro é a inclinação do preço mais uma flecha de mensagem, e nunca passa de \(2\rho\). Então o teorema se aplica com \(G = 2\rho\):

::: formula
\[ \part{gap}{\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star)} \le \part{scale}{\frac{2\rho^2}{\lambda T}} \part{log}{(1 + \log T)}. \]

```python
import math

rho, lam, T = 1, 0.01, 10000
scale = <<scale|2 * rho**2 / (lam * T)>>
log = <<log|1 + math.log(T)>>
<<gap|print(scale, round(log, 2), round(scale * log, 4))>>
```

```text
0.02 10.21 0.2042
```

- scale: \(G^2 = 4\rho^2\), sobre \(2\lambda T\). Aqui \(\rho\) é o limite de velocidade da perda na mensagem, 1.
  Here: com o \(\lambda = 0.01\) dela, \(2/100 = 0.02\).
- log: O preço dos primeiros passos.
  Here: \(1 + \log 10{,}000 \approx 10.21\).
- gap: O número dela: o quanto o objetivo regularizado está acima do mínimo, na média sobre os sorteios.
  Here: no máximo 0,2042, ainda acima do 0,05 dela.
- all: **Depois de \(T\) passos de uma mensagem cada, o objetivo nos pesos médios fica, na média, a no máximo \(2\rho^2(1 + \log T)/(\lambda T)\) do mínimo.**
:::

O número de mensagens no arquivo não aparece em lugar nenhum: com dois milhões ou com seis, escaladas desse jeito, o teto é o mesmo.

Agora assine alguma coisa. O job de cada noite ganha uma janela de tempo em que cabe um número fixo de passos, e você precisa de um teto que não passe da tolerância \(\varepsilon\) da auditora. Você tem dois tetos para escolher: este novo e o \(BG/\sqrt T\) da lição passada, com passo constante, que também vale para a função dela. (A lição passada escrevia \(\rho\) para o limite de um passo inteiro, que é o nosso \(G\).) Ali o alvo não passa de \(B = \sqrt{2/\lambda}\) e \(G = 2\), então o teto fica \(2\sqrt{2/(\lambda T)}\).

::: fold Por que o teto da lição passada também vale para a função dela
Ele precisa de um raio para o alvo e de um limite para os vetores de passo.

- **O raio.** A função dela em \(\mathbf 0\) vale 1, porque ali toda perda hinge é 1 e o preço é 0. O ponto mais baixo não fica acima disso, e a perda de treino nunca é negativa, então \(\frac\lambda2\|\mathbf w^\star\|^2 \le 1\). Pegue \(B = \sqrt{2/\lambda}\).
- **Os passos.** Com um \(\eta \le 1/\lambda\) fixo, a atualização é \(\mathbf w \leftarrow (1 - \eta\lambda)\mathbf w - \eta\mathbf v\), e ela mantém \(\|\lambda\mathbf w\| \le \rho\) se isso valia antes. Em \(\mathbf 0\), vale. Então todo vetor de passo tem comprimento \(2\rho\) no máximo.

Aqui \(\rho = 1\), então o teto da lição passada, no melhor passo fixo dele, \(\eta = B/(2\rho\sqrt T)\), é \(B \cdot 2\rho/\sqrt T = 2\sqrt{2/(\lambda T)}\). (Em todos os jobs daqui, esse passo fica bem abaixo de \(1/\lambda\).)
:::

[[lab-act2]]

O job que ela pediu de verdade era o último: \(\lambda = 0.01\), tolerância 0,05. Este programa acha o menor \(T\) que o teto novo aceita e conta o trabalho com cerca de 200 contagens de palavras diferentes de zero por mensagem:

```python
import math

lam, rho, eps = 0.01, 1.0, 0.05
cert = lambda T: 2 * rho**2 * (1 + math.log(T)) / (lam * T)
T = 1
while cert(T) > eps:
    T += 1
print(T, f"{cert(T - 1):.7f} {cert(T):.7f}")
print(f"{T * 200:.1e}")
```

Ele imprime `47035 0.0500005 0.0499996` e depois `9.4e+06`: uma fração de segundo, contra seis horas. E o passo de “voltar para dentro da classe”, da lição passada, agora tem prova.

::: recap
1. Uma mensagem sorteada dá o passo \(\lambda\mathbf w + \mathbf v\), que, na média, dado o lugar onde você está, é um subgradiente.
2. Com \(\eta_t = 1/(\lambda t)\), você está em menos a flecha média das mensagens sobre \(\lambda\): passos grandes primeiro, e toda mensagem tem o mesmo voto.
3. Uma tigela com uma curvatura mínima faz o avanço cobrir a sua altura **mais** \(\frac\lambda2\) vezes a distância ao quadrado. Esse bônus deixa as distâncias se cancelarem de novo e, com passos inteiros que não passem de \(G\), a diferença esperada até o mínimo é no máximo \(G^2(1 + \log T)/(2\lambda T)\).
4. Os passos inteiros dela têm comprimento \(2\rho\) no máximo, então isso é \(2\rho^2(1 + \log T)/(\lambda T)\). Não aparece \(m\) nenhum.
5. A cerca sai de graça: projetar num conjunto convexo fechado nunca afasta você de nenhum ponto dele.
:::

Com os jobs assinados, o filtro auditado é treinado de novo em segundos. Aí a sua colega olha os pesos que o filtro tinha no ar numa semana tranquila, em que uma reta conseguia separar perfeitamente as mensagens de spam das mensagens ok. “Tá, esses pesos não erram nada nas mensagens rotuladas. Só que milhares de outros vetores de pesos também não erram. E o seu separador passa tão perto de algumas mensagens que, se você puser uma palavra a mais numa delas, o rótulo dela muda.” Quando as mensagens são separáveis, muitos vetores de pesos não erram nada no treino. **Qual separador a gente deve escolher, e por que essa escolha generalizaria melhor?** É a próxima lição.

## Ainda com fôlego?

### Perguntas que fazem sentido

::: questions
**A caminhada para de seguir as próprias flechas. Projetar não quebra a garantia?** Não. Projetar num conjunto convexo fechado nunca afasta um ponto de nada que esteja dentro do conjunto, o alvo inclusive. Uma igualdade vira uma desigualdade no sentido que ajuda.

**Qualquer tamanho de passo que encolhe dá a taxa \(\log(T)/T\)?** Não. Esta prova precisa das duas coisas: uma função fortemente convexa **e** a agenda \(\eta_t = 1/(\lambda t)\) casada com a curvatura dela. Se você declarar mais curvatura do que a função tem, com um \(\lambda\) maior que o verdadeiro, o bônus que você ganha de fato é pequeno demais para pagar a agenda: sobram termos positivos, e a prova não fecha mais.

**Então agora o SGD precisa de menos mensagens novas?** Não. A taxa rápida é sobre chegar ao mínimo de uma função fortemente convexa, como a dela num arquivo fixo. O quanto esse mínimo é bom como filtro é a pergunta da lição 13b, e ali o preço entra com uma conta própria. Para o risco verdadeiro de um problema convexo-Lipschitz-limitado, o que você tem continua sendo a contagem da lição passada, \(B^2\rho^2/\varepsilon^2\) mensagens novas.

**A altura medida fica bem abaixo do teto. Por que não dar menos passos?** A medição é um mundinho e 100 execuções. O teto vale para qualquer arquivo que ela puder entregar a você, e ela assina o que você consegue provar.

**Por que alguém ia querer o objetivo dela, se o filtro das mensagens que vão chegando aprende com a mesma quantidade de exemplos?** Porque alguém precisa exatamente daquela função, como uma auditora com um arquivo. E a resposta dela pode ser o melhor filtro em alguns tipos de mensagem, mesmo que as contagens de pior caso favoreçam o filtro das mensagens que vão chegando.
:::

### O solver, em código que você rodaria

Pela forma fechada, o solver só precisa manter uma soma acumulada de flechas, e os pesos são essa soma, virada ao contrário e dividida por \(\lambda t\).

```
SGD-RLM(S, λ, T):
  w ← 0 em R^d;  soma ← 0 em R^d;  total ← 0 em R^d
  for t = 1..T:
    total ← total + w
    (x, y) ← uma mensagem sorteada uniformemente de S
    if y ⟨w, x⟩ < 1:
      soma ← soma − y · x
    w ← −soma / (λ t)
  return w̄ = total / T
```

**Custo.** Cada passo lê uma mensagem, faz um produto interno, talvez some um vetor, e reescala: tempo \(O(d)\), ou \(O(s)\) com mensagens esparsas, de \(s\) contagens diferentes de zero, se o \(\mathbf w\) for guardado como a soma junto com o número \(-1/(\lambda t)\). (O `total` acumulado precisa do mesmo cuidado para continuar esparso.) No total são \(O(Td)\) de tempo e \(O(d)\) de memória de trabalho, além dos \(O(md)\) para guardar o arquivo. O \(T\) sai do teto, e nele não aparece \(m\).

Veja como a cota, com a agenda do laboratório, muda quando \(T\) cresce, com a soma harmônica ao lado do \(1 + \log T\) que a cobre:

```python
import math

lam, rho = 0.1, 1.0
for T in (10, 100, 1000, 10000):
    harmonic = sum(1 / t for t in range(1, T + 1))
    bound = (2 * rho) ** 2 / (2 * lam * T) * (1 + math.log(T))
    print(T, round(harmonic, 3), round(1 + math.log(T), 3),
          round(bound, 4))
```

Ele imprime `10 2.929 3.303 6.6052`, `100 5.187 5.605 1.121`, `1000 7.485 7.908 0.1582` e `10000 9.788 10.21 0.0204`. Com 10 passos, o teto não diz quase nada. Com 10.000, ele já caiu quase como \(1/T\).

**Mão na massa.** Usando só a biblioteca padrão:

```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]

def objective(w, S, lam): ...
def rlm_certificate(lam, rho, T): ...
def steps_for(lam, rho, eps): ...
def project(w, B): ...
def sgd_rlm(S, lam, T, rng): ...

if __name__ == "__main__":
    assert round(objective((1, -1), S, 0.1), 4) == 0.7833
    assert round(rlm_certificate(0.1, 1, 10000), 4) == 0.0204
    assert steps_for(0.1, 1, 0.05) == 3685
    assert steps_for(0.01, 1, 0.05) == 47035
    assert [round(c, 9) for c in project((3, 4), 1)] == [0.6, 0.8]
    assert project((0.3, 0.4), 1) == (0.3, 0.4)
    w_bar, w_last = sgd_rlm(S, 0.1, 1000, random.Random(0))
    assert [round(c, 3) for c in w_last] == [1.517, -1.25]
    f_star = objective((11 / 7, -9 / 7), S, 0.1)
    rng = random.Random(1)
    gaps = [objective(sgd_rlm(S, 0.1, 1000, rng)[0], S, 0.1)
            - f_star for _ in range(100)]
    assert 0 <= sum(gaps) / 100 <= rlm_certificate(0.1, 1, 1000)
```

1. Implemente as funções. `objective` é \(\frac\lambda2\|\mathbf w\|^2 + L_S(\mathbf w)\) com a perda hinge. `rlm_certificate` é \(2\rho^2(1 + \log T)/(\lambda T)\). `steps_for` devolve o menor \(T\) cujo certificado não passa de \(\varepsilon\) (o certificado só cai quando \(T\) cresce, então dá para ir dobrando e depois fazer busca binária). `project` reescala \(\mathbf w\) de volta para a bola de raio \(B\) quando ele está fora e, se não estiver, não mexe nele.
2. `sgd_rlm` segue o pseudocódigo, chama `rng.choice(S)` exatamente uma vez por passo e devolve `(w_bar, w_last)`: a média de \(\mathbf w^{(1)}, \dots, \mathbf w^{(T)}\) e o iterado depois do último passo. Com `random.Random(0)`, ela tem que reproduzir a conferência da forma fechada lá de cima. O ponto mais baixo desse objetivo é \((11/7, -9/7)\). Confira numa grade fina.
3. Acrescente a `sgd_rlm` a opção de um tamanho de passo constante, com a atualização simples \(\mathbf w \leftarrow \mathbf w - \eta(\lambda\mathbf w + \mathbf v_t)\). Para \(T = 1{,}000\) até \(10{,}000\), desenhe o gráfico da diferença média até o mínimo em 100 execuções, para alguns valores de \(\eta\), ao lado da agenda \(1/(\lambda t)\). Qual deles continua caindo?
4. Agora troque o sorteio ao acaso por um ciclo fixo que percorre \(S\) em ordem. O passo, dado o passado, ainda é na média um subgradiente em \(\mathbf w^{(t)}\)? O certificado ainda vale?

::: fold Resposta da parte 4
Não e não. Dado o passado, a próxima mensagem já está decidida, então não há sobre o que tirar média: o passo é a inclinação do preço mais a flecha daquela mensagem, que não precisa ser um subgradiente da função inteira. O teorema não diz nada sobre essa caminhada.
:::

### Sem tigela? Encolha os passos mesmo assim

Sem um preço, não há curvatura em que se apoiar, mas o tamanho do passo ainda pode encolher: \(\eta_t = B/(\rho\sqrt t)\). Passos grandes enquanto você provavelmente está longe, cuidadosos depois. Com a projeção na bola de raio \(B\), dá para garantir um teto da mesma ordem do da lição passada, \(B\rho/\sqrt T\) a menos de uma constante, e você não precisa saber \(T\) de antemão. É o Problema 2, mais abaixo.

Nada obriga a usar a média simples, também. Você pode dar mais peso aos últimos passos, ficar só com um trecho final da caminhada (os últimos \(\alpha T\) passos, com \(\alpha\) entre 0 e 1) ou sortear um passo \(t\) e pôr no ar o \(\mathbf w^{(t)}\). Com tigela, algumas dessas opções compensam.

### Quando o melhor filtro é quase perfeito

A lição 12b tinha uma segunda família de problemas além dos Lipschitz, baseada nas perdas **\(\beta\)-suaves** da [lição 12a](../../12a-convexity/3-page/3-page.html): a própria inclinação tem um limite de velocidade, \(\|\nabla f(\mathbf v) - \nabla f(\mathbf w)\| \le \beta\|\mathbf v - \mathbf w\|\). A perda quadrática e a perda logística em mensagens limitadas são exemplos. Uma perda dessas que nunca fica abaixo de zero é **autolimitada**: \(\|\nabla f(\mathbf w)\|^2 \le 2\beta f(\mathbf w)\). Onde a perda é pequena, o gradiente tem que ser pequeno também. (Para \(f(w) = \frac12 w^2\), os dois lados são iguais a \(w^2\).)

Isso muda o termo do ruído. O preço do ruído era o comprimento dos passos ao quadrado, e agora ele é no máximo um múltiplo da própria perda. Então, **se o melhor filtro é quase perfeito, o ruído quase some.**

::: fold O teorema para perdas suaves, e a prova dele
**Teorema (SGD em perdas suaves).** Suponha que a perda de todo exemplo seja convexa, nunca negativa e \(\beta\)-suave em todo o \(\mathbb R^d\), e escolha um tamanho de passo \(\eta < 1/\beta\). Então o SGD-Risk satisfaz, para todo \(\mathbf w^\star\) fixo, \(\mathbb E[L_{\mathcal D}(\bar{\mathbf w})] \le \frac{1}{1 - \eta\beta}\left( L_{\mathcal D}(\mathbf w^\star) + \frac{\|\mathbf w^\star\|^2}{2\eta T} \right)\). (SGD-Risk é o SGD com um exemplo novo em cada passo.)

::: formula
\[ \part{mine}{\mathbb E[L_{\mathcal D}(\bar{\mathbf w})]} \le \part{blow}{\frac{1}{1 - \eta\beta}} \Big( \part{best}{L_{\mathcal D}(\mathbf w^\star)} + \part{dist}{\frac{\|\mathbf w^\star\|^2}{2\eta T}} \Big). \]

```python
beta, eta, T = 1, 0.25, 100
norm_star, best = 1.0, 0.5
blow = <<blow|1 / (1 - eta * beta)>>
dist = <<dist|norm_star**2 / (2 * eta * T)>>
<<mine|print(round(blow * (<<best|best>> + dist), 3))>>
```

```text
0.693
```

- best: O risco verdadeiro do filtro com que você compara.
  Here: 0,5.
- dist: O velho termo da timidez: o quanto esse filtro está longe, contra o quanto os seus passos alcançam.
  Here: \(1/50 = 0.02\).
- blow: Um fator um pouco acima de 1 quando \(\eta\) é pequeno. É o que o ruído custa agora.
  Here: \(1/0.75\).
- mine: O risco verdadeiro esperado do SGD-Risk.
  Here: no máximo 0,693.
- all: **O risco esperado do SGD é no máximo o risco do filtro de comparação mais o termo da distância, os dois um pouco inflados.**
:::

*Prova.* O SGD-Risk sorteia exemplos novos \(z_1, \dots, z_T\). Seja \(f_t(\cdot) = \ell(\cdot, z_t)\), de modo que \(\mathbf v_t = \nabla f_t(\mathbf w^{(t)})\). Cada \(f_t\) é convexa, então o plano tangente dela em \(\mathbf w^{(t)}\) dá \(f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star) \le \langle \mathbf v_t, \mathbf w^{(t)} - \mathbf w^\star \rangle\). Some em \(t\) e aplique o lema do passo:

\[ \sum_{t=1}^T \big( f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star) \big) \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac\eta2 \sum_{t=1}^T \|\mathbf v_t\|^2. \]
Tip: A perda em excesso total nas mensagens encontradas é no máximo o termo da distância mais η/2 vezes os comprimentos dos passos ao quadrado.

A autolimitação dá \(\|\mathbf v_t\|^2 \le 2\beta f_t(\mathbf w^{(t)})\), então o último termo é no máximo \(\eta\beta\sum_t f_t(\mathbf w^{(t)})\). Divida por \(T\), passe esse termo para a esquerda e divida por \(1 - \eta\beta > 0\):

\[ \begin{aligned} &\frac1T \sum_{t=1}^T f_t(\mathbf w^{(t)}) \\ &\quad \le \frac{1}{1 - \eta\beta}\Big( \frac1T \sum_{t=1}^T f_t(\mathbf w^\star) \\ &\qquad\qquad + \frac{\|\mathbf w^\star\|^2}{2\eta T} \Big). \end{aligned} \]
Tip: A perda média ao longo da caminhada é no máximo a perda média do filtro de comparação mais o termo da distância, inflados.

Isso vale em qualquer resultado. Agora tire as esperanças sobre os exemplos. Na direita, \(\mathbf w^\star\) é fixo, então \(\mathbb E[f_t(\mathbf w^\star)] = L_{\mathcal D}(\mathbf w^\star)\). Na esquerda, \(\mathbf w^{(t)}\) só depende de \(z_1, \dots, z_{t-1}\), e \(z_t\) é independente deles, então, condicionando no passado, \(\mathbb E[f_t(\mathbf w^{(t)}) \mid z_{1:t-1}] = L_{\mathcal D}(\mathbf w^{(t)})\), e \(\mathbb E[f_t(\mathbf w^{(t)})] = \mathbb E[L_{\mathcal D}(\mathbf w^{(t)})]\). Por fim, Jensen, para o \(L_{\mathcal D}\) convexo, dá \(\frac1T\sum_t L_{\mathcal D}(\mathbf w^{(t)}) \ge L_{\mathcal D}(\bar{\mathbf w})\). \(\blacksquare\)
:::

::: fold Quantas mensagens isso compra, e a prova
**Corolário (o SGD aprende problemas convexo-suave-limitados).** Pegue um problema convexo-suave-limitado com parâmetros \(\beta, B\) ([lição 12b](../../12b-convex-learnability/3-page/3-page.html): um \(\mathcal H\) convexo com \(\|\mathbf w\| \le B\), cada \(\ell(\cdot, z)\) convexa, não negativa e \(\beta\)-suave, aqui para todos os pesos em \(\mathbb R^d\)), com \(\mathbf 0 \in \mathcal H\) e \(\ell(\mathbf 0, z) \le 1\) para todo \(z\). Para todo \(\varepsilon \in (0, 1]\), faça \(\eta = 1/(\beta(1 + 3/\varepsilon))\). Então o SGD-Risk com \(T \ge 12B^2\beta/\varepsilon^2\) dá \(\mathbb E[L_{\mathcal D}(\bar{\mathbf w})] \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon\).

É a mesma promessa do tipo Lipschitz, comprada com \(12B^2\beta/\varepsilon^2\) mensagens: com \(B = \beta = 1\) e \(\varepsilon = 0.1\), são 1.200.

*Prova.* Seja \(\mathbf w^\star\) um minimizador de \(L_{\mathcal D}\) em \(\mathcal H\), e \(L^\star = L_{\mathcal D}(\mathbf w^\star)\). Como \(\mathbf 0 \in \mathcal H\), \(L^\star \le L_{\mathcal D}(\mathbf 0) \le 1\), e \(\|\mathbf w^\star\| \le B\). Com esse \(\eta\), \(\eta\beta = \varepsilon/(\varepsilon + 3)\), então \(1/(1 - \eta\beta) = 1 + \varepsilon/3\). E \(\|\mathbf w^\star\|^2/(2\eta T) \le B^2\beta(1 + 3/\varepsilon)/(2T) \le \varepsilon(\varepsilon + 3)/24\), usando \(T \ge 12B^2\beta/\varepsilon^2\). O teorema dá

\[ \mathbb E[L_{\mathcal D}(\bar{\mathbf w})] - L^\star \le \frac\varepsilon3 L^\star + \left(1 + \frac\varepsilon3\right)\frac{\varepsilon(\varepsilon + 3)}{24}. \]
Tip: O excesso de risco é no máximo a inflação sobre o melhor risco mais o termo da distância inflado.

Agora, \(L^\star \le 1\), e \(\varepsilon \le 1\) dá \(1 + \varepsilon/3 \le 4/3\) e \(\varepsilon + 3 \le 4\). Então o lado direito é no máximo \(\frac\varepsilon3 + \frac43 \cdot \frac{4\varepsilon}{24} = \frac{5\varepsilon}{9} \le \varepsilon\). \(\blacksquare\)

A conta, para alguns valores de \(\varepsilon\) e com \(L^\star\) igual a 0, 0,5 e 1, com \(\beta = B = 1\):

```python
beta, B = 1.0, 1.0
for eps in (1.0, 0.5, 0.1, 0.01):
    eta = 1 / (beta * (1 + 3 / eps))
    T = 12 * B**2 * beta / eps**2
    excess = [(L + B**2 / (2 * eta * T)) / (1 - eta * beta) - L
              for L in (0.0, 0.5, 1.0)]
    print(eps, [round(e, 4) for e in excess], max(excess) <= eps)
```

Ele imprime `1.0 [0.2222, 0.3889, 0.5556] True` e depois `0.5 [0.0851, 0.1684, 0.2517] True`, `0.1 [0.0133, 0.03, 0.0467] True` e `0.01 [0.0013, 0.0029, 0.0046] True`. O pior caso, \(L^\star = 1\) com \(\varepsilon = 1\), é exatamente \(5/9\). O aprendiz regularizado da lição 13b pedia \(150\beta B^2/\varepsilon^2\) exemplos para essa garantia, e o SGD pede \(12\beta B^2/\varepsilon^2\). Do lado Lipschitz, eram \(8\rho^2B^2/\varepsilon^2\) contra \(B^2\rho^2/\varepsilon^2\).
:::

### Teste o que ficou

Escreva as suas respostas, com os motivos, antes de espiar.

1. O lema da projeção pede um conjunto convexo fechado. Ache um conjunto que não seja convexo, um ponto \(\mathbf w\), a projeção \(\mathbf v\) dele e um ponto \(\mathbf u\) do conjunto para o qual projetar **afasta** você de \(\mathbf u\). Qual linha da prova falha, e o que daria errado na caminhada?
2. Rode a caminhada no objetivo de seis mensagens dela, com \(\lambda = 0.1\). O primeiro sorteio é a mensagem ok D, o segundo é a mensagem de spam A. Calcule \(\mathbf w^{(2)}\) e \(\mathbf w^{(3)}\), passo a passo e pela forma fechada, e confira \(\|\lambda\mathbf w^{(t)}\| \le \rho\) nos dois. Por que o teorema precisa dessa cota aqui, se a hinge sozinha, na lição passada, já tinha flechas curtas de graça?
3. Com \(\lambda = 0.1\) e \(\rho = 1\), de quantos passos \(2\rho^2(1 + \log T)/(\lambda T)\) precisa para chegar a 0,02? Por que fator ele cai quando \(T\) vai de 10.000 para 40.000, e por que fator o \(B\rho/\sqrt T\) cairia na mesma mudança?

::: fold Respostas do teste
1. Pegue os dois pontos \(\mathcal H = \{(1, 0), (-1, 0)\}\), \(\mathbf w = (0.1, 0)\), de modo que \(\mathbf v = (1, 0)\), e \(\mathbf u = (-1, 0)\). Então \(\|\mathbf w - \mathbf u\| = 1.1\), mas \(\|\mathbf v - \mathbf u\| = 2\). A prova falha logo na primeira linha: \(\mathbf v + \alpha(\mathbf u - \mathbf v)\) não precisa estar em \(\mathcal H\). Na caminhada, projetar poderia afastar você do alvo, a desigualdade de cada passo falharia, e a garantia junto.
2. D tem score com sinal 0 em \(\mathbf 0\), então \(\mathbf v_1 = (0.1, 0.9)\) e \(\mathbf w^{(2)} = -10 \cdot (0.1, 0.9) = (-1, -9)\). Ali, A tem score com sinal \(-2.6\), então \(\mathbf v_2 = (-0.8, -0.2)\). Passo a passo, \(\mathbf w^{(3)} = (-1, -9) - 5\big((-0.1, -0.9) + (-0.8, -0.2)\big) = (3.5, -3.5)\). Pela forma fechada: \(-5\big((0.1, 0.9) + (-0.8, -0.2)\big) = (3.5, -3.5)\). Os comprimentos \(\|\lambda\mathbf w^{(t)}\|\) são 0,906 e 0,495. O teorema precisa de uma cota para o passo inteiro, \(\lambda\mathbf w^{(t)} + \mathbf v_t\), e nada projeta \(\mathbf w^{(t)}\): é só a forma fechada que mantém curta a inclinação do preço.
3. 10.234 passos. De 10.000 para 40.000, o teto cai de 0,0204 para 0,0058, um fator de cerca de 3,5. Não é 4 porque o \(\log T\) também cresce. \(B\rho/\sqrt T\) cai por um fator de exatamente 2.
:::

### Dois problemas

- **Problema 1 (convexidade forte e subgradientes).** Prove a afirmação da jogada 1: se \(f\) é \(\lambda\)-fortemente convexa e \(\mathbf v \in \partial f(\mathbf w)\), então \(\langle \mathbf w - \mathbf u, \mathbf v \rangle \ge f(\mathbf w) - f(\mathbf u) + \frac\lambda2\|\mathbf w - \mathbf u\|^2\) para todo \(\mathbf u\).
- **Problema 2 (passo variável; mais difícil).** Para \(f\) convexa, vetores de passo com \(\|\mathbf v_t\| \le \rho\) que, na média, são subgradientes, um alvo \(\mathbf w^\star\) na bola de raio \(B\), projeção nessa bola e \(\eta_t = B/(\rho\sqrt t)\), prove uma cota da ordem de \(B\rho/\sqrt T\) para \(\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star)\).

::: fold Dicas e solução do Problema 1
**Dica 1.** Use a definição de convexidade forte no ponto \(\mathbf w + \alpha(\mathbf u - \mathbf w)\).

**Dica 2.** Ponha um piso nesse mesmo ponto com a desigualdade do subgradiente em \(\mathbf w\).

**Solução.** As duas juntas dão \(f(\mathbf w) + \alpha\langle \mathbf u - \mathbf w, \mathbf v \rangle \le \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf w) - \frac\lambda2\alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2\). Cancele \(f(\mathbf w)\), divida por \(\alpha > 0\) e faça \(\alpha \to 0\): \(\langle \mathbf u - \mathbf w, \mathbf v \rangle \le f(\mathbf u) - f(\mathbf w) - \frac\lambda2\|\mathbf w - \mathbf u\|^2\). Multiplique por \(-1\). \(\blacksquare\)
:::

::: fold Dicas e solução do Problema 2
**Dica 1.** Refaça a desigualdade de cada passo com \(\eta_t\). A soma não é mais telescópica.

**Dica 2.** Reagrupe a soma por \(a_t = \|\mathbf w^{(t)} - \mathbf w^\star\|^2\). De onde pode vir uma cota para \(a_t\)?

**Solução.** Com a projeção, \(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{a_t - a_{t+1}}{2\eta_t} + \frac{\eta_t}{2}\|\mathbf v_t\|^2\). Reagrupando,

\[ \sum_{t=1}^T \frac{a_t - a_{t+1}}{2\eta_t} \le \frac{a_1}{2\eta_1} + \sum_{t=2}^T a_t\left(\frac{1}{2\eta_t} - \frac{1}{2\eta_{t-1}}\right). \]
Tip: Em vez de se cancelar, cada distância fica com a diferença entre dois fatores vizinhos.

Todo parêntese é positivo, e os dois pontos estão na bola, então \(a_t \le 4B^2\). A soma se reduz a no máximo \(4B^2/(2\eta_T) = 2B\rho\sqrt T\). A outra parte é \(\sum_t \eta_t\rho^2/2 = \frac{B\rho}{2}\sum_t t^{-1/2} \le B\rho\sqrt T\). Total: \(3B\rho\sqrt T\). Divida por \(T\), tire as esperanças como na garantia do SGD e use Jensen: \(\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star) \le 3B\rho/\sqrt T\). \(\blacksquare\)
:::
