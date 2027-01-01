# Aprendizado convexo e perdas substitutas

## Conte uma coisa, minimize outra

O pessoal de operações devolveu o seu certificado sem assinar.

“A sua prova é sobre **dez mensagens de treino**”, eles escreveram, “e a gente quer uma promessa sobre **o e-mail do mês que vem**. Além disso, a gente conta **erros**, não perda logística.”

Depois vieram as condições. Antes de alguém treinar qualquer coisa, você entrega por escrito uma cota dizendo que a fração esperada de erros do filtro em e-mail novo é no máximo **0,36**. E dá para pagar no máximo **3.000 rótulos**.

A sua colega não se preocupou: “É convexo, claro que aprende. É só botar mais rótulos.”

Então são duas perguntas. **Ser convexo basta para aprender?** E em cima de que você desce a ladeira, se a sua nota vem de uma perda que ninguém consegue minimizar?

::: fold Esqueceu as dez mensagens ou uma palavra da lição 12a? Está tudo aqui
Cada mensagem é \(\mathbf x = (1, \text{free}, \text{meeting})\), ou seja, um 1 constante para o termo de viés e depois duas contagens de palavras. O rótulo é \(+1\) para spam e \(-1\) para ok.

| mensagem | \(\mathbf x = (1, \text{free}, \text{meeting})\) | rótulo \(y\) |
|---|---|---|
| A | \((1, 3, 0)\) | \(+1\) |
| B | \((1, 2, 1)\) | \(+1\) |
| C | \((1, 4, 2)\) | \(+1\) |
| D | \((1, 1, 0)\) | \(+1\) |
| E | \((1, 1, 2)\) | \(-1\) |
| F | \((1, 0, 1)\) | \(-1\) |
| G | \((1, 2, 3)\) | \(-1\) |
| H | \((1, 0, 0)\) | \(-1\) |
| B′ | \((1, 2, 1)\) | \(-1\) |
| E′ | \((1, 1, 2)\) | \(+1\) |

- O **score com sinal** \(y\langle \mathbf w, \mathbf x \rangle\) é positivo quando o filtro concorda com o rótulo. A **perda 0-1** é 1 para um erro (um score zero conta como erro) e 0 caso contrário. O \(\mathbf w^\circ = (-1, 2, -2)\) da lição 9a comete só os dois erros obrigatórios, B′ e E′, então o risco 0-1 dele é 0,2, que é o piso nestas mensagens.
- O **comprimento** \(\|\mathbf x\|\) é a raiz quadrada da soma dos quadrados das entradas. A mensagem mais comprida é a C, \(\sqrt{21} \approx 4.58\), e \(R\) é o nome que a gente dá a um limite para o comprimento de toda mensagem.
- Um **conjunto convexo** contém o segmento entre quaisquer dois pontos dele, como a bola \(\{\mathbf w : \|\mathbf w\| \le B\}\). Numa **função convexa** o gráfico nunca fura a vareta (a corda) para cima, \(f(\alpha\mathbf u + (1 - \alpha)\mathbf v) \le \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v)\) para \(\alpha \in [0, 1]\). Aí um mínimo local é global, e toda tangente é um piso, \(f(\mathbf u) \ge f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf u - \mathbf w \rangle\).
- **Perdas convexas** continuam convexas depois de uma função linear, em máximos e em somas com pesos não negativos. Então a perda quadrática, a perda logística e a **perda hinge** \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\) são convexas em \(\mathbf w\).
- **\(\rho\)-Lipschitz** quer dizer que o valor nunca anda mais que \(\rho\) vezes o que a entrada andou. As constantes se multiplicam na composição, então a perda hinge numa mensagem \(\mathbf x\) é \(\|\mathbf x\|\)-Lipschitz em \(\mathbf w\).
- **\(\beta\)-suave** quer dizer que o gradiente é \(\beta\)-Lipschitz. Uma curva \(\beta\)-suave do score, passando por uma mensagem \(\mathbf x\), é \(\beta\|\mathbf x\|^2\)-suave. Um passo de tamanho \(1/\beta\) contra o gradiente abaixa \(f\) pelo menos \(\|\nabla f\|^2/(2\beta)\), e uma \(f\) suave e não negativa é **autolimitada**, \(\|\nabla f(\mathbf w)\|^2 \le 2\beta f(\mathbf w)\). A softplus, \(\log(1 + e^x)\), é \(\frac14\)-suave; passando por uma mensagem \(\mathbf x\), a perda quadrática é \(2\|\mathbf x\|^2\)-suave e a logística, \(\|\mathbf x\|^2/4\)-suave.
- Um **problema de aprendizado convexo** \((\mathcal H, Z, \ell)\) é aquele em que a classe \(\mathcal H\) é um conjunto convexo e toda \(\ell(\cdot, z) \ge 0\), a perda como função dos pesos, é convexa. Aí o ERM, que devolve \(\operatorname{argmin}_{\mathbf w \in \mathcal H} L_S(\mathbf w)\), é um problema de otimização convexa.
- O **certificado**: para \(f\) convexa e derivável e todo \(\mathbf u\) com \(\|\mathbf u\| \le B\), \(f(\mathbf w) - f(\mathbf u) \le \|\nabla f(\mathbf w)\|(\|\mathbf w\| + B)\).
:::

## Convexidade basta?

Vamos ser justos com a sua colega e escrever a aposta direito. **Aprendível** é a promessa da lição 3: algum aprendiz (o programa que aprende com os exemplos), com rótulos suficientes, chega a menos de \(\varepsilon\) do melhor risco verdadeiro da classe, a não ser com probabilidade de no máximo \(\delta\). A quantidade “suficiente” pode depender de \(\varepsilon\) e \(\delta\), mas não do mundo de onde o e-mail vem. O nome completo é **PAC aprendível agnosticamente** (*agnostic PAC learnable*).

E a aposta é razoável. Semiespaços são aprendíveis (lições 6a e 9a), e o truque da discretização da lição 4 diz que uma classe descrita por \(d\) números precisa de rótulos em proporção a \(d\). Então pegue o menor caso que existe, um número só.

::: guess
É um peso só para aprender, com perda quadrática, que é uma tigela perfeita em cada exemplo. Com rótulos suficientes, dá para aprender?

- Sim, e fácil: Um número só não pode precisar de muito. Essa é a aposta natural.
- Sim, mas pede uma montanha de rótulos: É uma aposta cautelosa, mas será que alguma montanha resolve?
+ Não, e não é erro de digitação: Isso, e vale a pena ver por quê.

---

Não dá. Nenhum dos dois motivos vale para este caso. A lição 6a era sobre rótulos de sim ou não, em que o pior que um erro custa é 1, e o truque da discretização supunha uma perda com teto e poucos bits por número. Uma perda quadrática não tem teto. Vamos montar a armadilha.
:::

### Dois mundos, uma pilha de rótulos

O filtro tem um peso só. Ele lê um número \(x\) sobre uma mensagem, responde \(wx\), e devia ter respondido \(y\), o que custa \((wx - y)^2\). Um **exemplo** \(z = (x, y)\) é esse par de números.

O e-mail vem em dois tipos: um do dia a dia, \(z_2 = (\mu, -1)\), e um raro, \(z_1 = (1, 0)\). O \(\mu\) (“mi”) é um número muito pequeno. Agora imagine dois mundos, um de cada vez.

O **mundo 2**, \(\mathcal D_2\), é o sem graça: a mensagem do dia a dia, todas as vezes. O custo dela, \((w\mu + 1)^2\), é zero em \(w = -1/\mu\), então esse mundo quer um peso negativo enorme.

O **mundo 1**, \(\mathcal D_1\), é igual, só que de vez em quando, com probabilidade \(\mu\), chega a mensagem rara, que cobra \(w^2\). Se você responde o peso enorme do mundo 2, essa conta fica enorme, enorme demais para a raridade salvar você. Se você responde \(w = -1\), a mensagem rara custa 1, quase nunca, e a do dia a dia custa cerca de 1. No mundo 1 não dá para fazer muito melhor que isso, então o peso que ele prefere fica perto de \(-1\), com risco de cerca de 1.

Você compra \(m\) rótulos, e aqui vem a sacanagem. Quem constrói os mundos sabe o \(m\) e faz o \(\mu\) tão pequeno que a sua pilha inteira é a mensagem do dia a dia pelo menos 99 vezes em cada 100, mesmo no mundo 1. Para 100 rótulos, isso é um \(\mu\) de cerca de 1 em 20.000, o que põe o peso preferido do mundo 2 em cerca de \(-19{,}900\). No mundo 2, essa pilha vem com certeza. **Nos dois mundos você recebe a mesma pilha de rótulos.**

[[diagram:two-worlds]]

::: pencil
Com os mesmos números, \(m = 100\). Você tenta ficar no meio-termo e responde \(\hat w = -10{,}000\) (“w chapéu” é a resposta do aprendiz). Mais ou menos quanto cada mundo cobra de você?

:::: answer Confira
No mundo 2, \((\mu \hat w + 1)^2\) é cerca de \((-0.5 + 1)^2\), então **0,25**. No mundo 1, a mensagem rara custa \(\hat w^2\), 100 milhões, uma vez em cada 19.900, ou seja, cerca de **5.000**, contra um melhor de cerca de 1. Lá se vai o meio-termo.
::::
:::

O que um mundo cobra de você *além do melhor daquele mundo* é o seu **excesso de risco**. É sobre ele que a promessa fala: ele tem que ser no máximo \(\varepsilon\). Digamos que o pessoal de operações quer \(\varepsilon = 0.01\), ou seja, você pode ser no máximo 0,01 pior que o melhor.

Agora você conhece a armadilha e pode responder o que quiser. Só que o adversário escolhe o mundo **depois** de ver a sua resposta.

[[lab]]

Mais rótulos não ajudaram. Por mais que você se esforce, o adversário ainda cobra 0,956 com 10 rótulos, 0,986 com 100, 0,996 com 1.000 e 0,999 com 10.000. Esse número vai *subindo*, porque mais rótulos deixam o adversário esconder uma mensagem mais rara, enquanto a chance de a sua pilha inteira ser \(z_2\) continua em 0,995.

Então a sua colega perdeu a aposta. O jogo que você acabou de jogar é esta afirmação:

**Afirmação (regressão linear em uma dimensão não é aprendível).** Sejam \(\mathcal H = \mathbb R\), exemplos \(z = (x, y) \in \mathbb R^2\) e a perda quadrática \(\ell(w, (x, y)) = (wx - y)^2\) (sem termo de viés). Este problema é convexo, e não é PAC aprendível agnosticamente por nenhum algoritmo determinístico.

Um algoritmo **determinístico** é aquele em que a mesma sequência de treino sempre dá a mesma resposta. O truque da prova é curto: **o aprendiz vê a mesma pilha nos dois mundos, então responde o mesmo, e um dos dois mundos faz o aprendiz pagar.** (Um argumento um pouco mais longo cuida dos aprendizes que jogam moedas.)

::: fold A prova completa, em quatro passos, com o programa
*Prova.* Vamos supor que alguém diz ter um aprendiz que dá conta, e derrubar esse aprendiz. Então seja \(A\) um algoritmo determinístico e suponha que ele cumpre a promessa neste problema. Isso quer dizer que ele vem com uma quantidade de rótulos \(m(\varepsilon, \delta)\): escolha qualquer acurácia \(\varepsilon\), qualquer risco de falha \(\delta\) e qualquer distribuição \(\mathcal D\), entregue a \(A\) pelo menos essa quantidade de exemplos, sorteados i.i.d. de \(\mathcal D\) (de forma independente, cada um da mesma \(\mathcal D\)), e, a não ser com probabilidade de no máximo \(\delta\), a resposta \(\hat w = A(S)\) satisfaz

::: formula
\[ \part{excess}{\part{mine}{L_{\mathcal D}(\hat w)} - \part{best}{\min_w L_{\mathcal D}(w)}} \le \part{eps}{\varepsilon}. \]

```python
mine, best, eps = 1.004, 1.0, 1 / 100
excess = <<excess|<<mine|mine>> - <<best|best>>>>
print(round(excess, 3), excess <= <<eps|eps>>)
```

```text
0.004 True
```

- mine: O risco verdadeiro do peso que o aprendiz devolveu.
  Here: digamos 1,004.
- best: O menor risco verdadeiro que algum peso alcança, o melhor da classe.
  Here: digamos 1.
- excess: A diferença é o excesso de risco.
  Here: 0,004.
- eps: O excesso que você disse que toleraria.
  Here: o \(1/100\) escolhido logo abaixo.
- all: **O risco verdadeiro do aprendiz fica a menos de \(\varepsilon\) do melhor possível.**
  Here: \(0.004 \le 0.01\), passou.
:::

Escolha \(\varepsilon = 1/100\) e \(\delta = 1/2\), tome qualquer \(m \ge m(\varepsilon, \delta)\) e faça \(\mu = \log(100/99)/(2m)\).

**Passo 1: dois mundos.** \(\mathcal D_1\) põe probabilidade \(\mu\) em \(z_1 = (1, 0)\) e probabilidade \(1 - \mu\) em \(z_2 = (\mu, -1)\). \(\mathcal D_2\) põe toda a probabilidade em \(z_2\).

**Passo 2: os dois mundos quase sempre mostram a mesma sequência de treino.** Seja \(E\) o evento em que os \(m\) exemplos são todos \(z_2\). Em \(\mathcal D_2\) ele tem probabilidade 1. Em \(\mathcal D_1\) os exemplos são independentes e cada um é \(z_2\) com probabilidade \(1 - \mu\). A gente precisa da desigualdade \(1 - x \ge e^{-2x}\) para \(x \in [0, 1/2]\). Para ver que ela vale, seja \(q(x) = \log(1 - x) + 2x\). Então \(q(0) = 0\), \(q(1/2) = 1 - \log 2 > 0\) e \(q''(x) = -1/(1 - x)^2 < 0\), ou seja, \(q\) é côncava (convexa de cabeça para baixo). Uma função côncava fica acima da corda dela, e essa corda vai de 0 até um valor positivo, então \(q \ge 0\). Aqui, \(\mu \le \log(100/99)/2 < 0.006\), então

::: formula
\[ \part{left}{(1 - \mu)^m} \ge \part{mid}{e^{-2 \part{mm}{\mu m}}} = \part{end}{\frac{99}{100}}. \]

```python
import math

m = 100
mu = math.log(100 / 99) / (2 * m)
left = <<left|(1 - mu) ** m>>
mid = <<mid|math.exp(-2 * <<mm|mu * m>>)>>
print(f"{mu:.3g}", round(left, 4), round(mid, 4))
```

```text
5.03e-05 0.995 0.99
```

- left: Um sorteio do dia a dia tem probabilidade \(1 - \mu\). São \(m\) sorteios independentes, então multiplique essa probabilidade por ela mesma \(m\) vezes.
  Here: com \(m = 100\), 0,995.
- mm: O número \(\mu\) foi escolhido para que este produto não dependa de \(m\): \(2\mu m = \log(100/99)\).
  Here: \(\mu = 5.03 \times 10^{-5}\).
- mid: A desigualdade \(1 - x \ge e^{-2x}\), usada em cada um dos \(m\) fatores.
  Here: 0,99.
- end (no code): \(e\) elevado a \(-\log t\) é \(1/t\).
  Here: \(t = 100/99\).
- all: **Os \(m\) sorteios são todos o exemplo do dia a dia com probabilidade de pelo menos 99%.**
  Here: \(0.995 \ge 0.99\).
:::

Então, nas duas distribuições, com probabilidade de pelo menos 0,99 o aprendiz vê \(S_2 = (z_2, \dots, z_2)\). Como \(A\) é determinístico, em \(S_2\) ele devolve um número fixo, que a gente chama de \(\hat w\).

**Passo 3: o adversário escolhe o mundo depois de ver \(\hat w\).** São dois casos, separados em \(-1/(2\mu)\).

*Se \(\hat w < -1/(2\mu)\), escolha \(\mathcal D_1\).* Fique só com a parcela do exemplo raro no risco (a outra é um quadrado, então não pode ser negativa): \(L_{\mathcal D_1}(\hat w) \ge \mu (\hat w \cdot 1 - 0)^2 = \mu \hat w^2 > \mu \cdot \frac{1}{4\mu^2} = \frac{1}{4\mu}\). O melhor da classe não é pior que \(w = 0\): \(\min_w L_{\mathcal D_1}(w) \le L_{\mathcal D_1}(0) = \mu \cdot 0 + (1 - \mu)(0 - (-1))^2 = 1 - \mu\). Então

::: formula
\[ \part{excess}{L_{\mathcal D_1}(\hat w) - \min_w L_{\mathcal D_1}(w)} \ge \part{floor}{\part{rare}{\frac{1}{4\mu}} - \part{zero}{(1 - \mu)}} > \part{eps}{\varepsilon}. \]

```python
import math

mu = math.log(100 / 99) / 200
rare = <<rare|1 / (4 * mu)>>
zero = <<zero|1 - mu>>
floor = <<floor|rare - zero>>
print(round(floor), floor > <<eps|1 / 100>>)
```

```text
4974 True
```

- rare: O que o aprendiz paga no mínimo, só pelo exemplo raro.
  Here: cerca de 4.975.
- zero: O que \(w = 0\) paga. O melhor peso não paga mais que isso.
  Here: um pouco menos de 1.
- floor: O risco do aprendiz menos o do melhor é pelo menos a diferença.
  Here: cerca de 4.974.
- excess (no code): Ou seja, isso é um piso para o excesso de risco.
  Here: o excesso no ponto de corte.
- eps: Como \(\mu < 0.006\), \(1/(4\mu) > 41\), muito acima de \(\varepsilon\).
  Here: \(1/100\).
- all: **Um peso muito negativo é arrasado pelo exemplo raro.**
  Here: `4974 True`.
:::

*Se \(\hat w \ge -1/(2\mu)\), escolha \(\mathcal D_2\).* Aí \(\mu \hat w \ge -1/2\), então \(L_{\mathcal D_2}(\hat w) = (\mu \hat w + 1)^2 \ge (1/2)^2 = 1/4\), enquanto \(w = -1/\mu\) tem perda 0, e portanto \(\min_w L_{\mathcal D_2}(w) = 0\). O excesso é pelo menos \(1/4 > \varepsilon\).

**Passo 4: conclua.** No mundo escolhido, \(E\) tem probabilidade de pelo menos 0,99, e em \(E\) o excesso de risco do aprendiz passa de \(\varepsilon\). Então ele falha com probabilidade de pelo menos \(0.99 > \delta = 1/2\), contra a premissa. Como \(A\) era um algoritmo determinístico qualquer, nenhum deles aprende o problema. \(\square\)

Estes são os mesmos números com \(m = 100\), e depois, numa grade fina de todos os \(\hat w\) que o aprendiz poderia responder, a *menor* das duas cobranças que o adversário consegue fazer.

```python
import math

m = 100
mu = math.log(100 / 99) / (2 * m)
L1 = lambda w: mu * w ** 2 + (1 - mu) * (mu * w + 1) ** 2
L2 = lambda w: (mu * w + 1) ** 2
w1 = -(1 - mu) / (1 + mu - mu * mu)
print(round(w1, 4), round(L1(w1), 4))
cut = -1 / (2 * mu)
print(round(L1(cut) - L1(w1), 1), L2(cut))
grid = [-k / (10000 * mu) for k in range(-5000, 25001)]
print(round(min(max(L1(w) - L1(w1), L2(w)) for w in grid), 2))
```

Ele imprime `-0.9999 0.9999`, depois `4974.2 0.25`, depois `0.99`. O melhor peso do mundo 1 é \(-0.9999\) (`w1` é onde a derivada da quadrática dele é zero), com risco 0,9999. No ponto de corte, os dois mundos cobram um excesso de 4.974 e de 0,25. E, seja o que for que o aprendiz responda, algum mundo cobra cerca de 0,99 (0,986, para ser exato), quase cem vezes o \(\varepsilon\) que a gente pediu.
:::

### “Então limite os pesos”

Esse é o conserto óbvio. O problema parecia ser que o aprendiz tinha que escolher entre \(-1\) e \(-19{,}900\), então é só proibir o enorme. Fixe um número \(B\) de antemão e só permita \(\|\mathbf w\| \le B\).

::: guess
Mantenha a perda quadrática e permita só \(|w| \le 1\). A classe é convexa e limitada, e a perda é convexa. Agora dá para aprender?

- Sim, os pesos enormes sumiram: Sumiram mesmo, mas o adversário ainda pode mexer nas mensagens.
- Sim, com rótulos suficientes: O adversário espera você dizer quantos rótulos comprou, e só depois monta os mundos.
+ Não: Isso, o estrago só muda de lugar.

---

O adversário tira o estrago do peso e põe na mensagem. A rara passa a ser \(z_1 = (1/\mu, 0)\), e a do dia a dia, \(z_2 = (1, -1)\). Agora a mensagem rara custa \((w/\mu)^2\), e uma mudança pequena em \(w\) faz esse custo balançar feito louco. A inclinação dele, \(2w/\mu^2\), chega a \(2/\mu^2\) dentro da classe, cerca de \(8 \times 10^8\) com 100 rótulos.
:::

::: fold A prova no caso limitado e o programa
Sejam \(\mathcal H = \{w : |w| \le 1\}\), \(z_1 = (1/\mu, 0)\), \(z_2 = (1, -1)\), \(\mathcal D_1\) com massa \(\mu\) em \(z_1\) e \(\mathcal D_2\) com toda a massa em \(z_2\). Os passos 2 e 4 da prova de cima não mudam. No passo 3, se o aprendiz devolve \(\hat w < -1/2\), escolha \(\mathcal D_1\):

\[ \begin{aligned} L_{\mathcal D_1}(\hat w) - \min_w L_{\mathcal D_1}(w) &\ge \mu (\hat w / \mu)^2 - L_{\mathcal D_1}(0) \\ &\ge \frac{1}{4\mu} - (1 - \mu) > \varepsilon, \end{aligned} \]
Tip: Se o aprendiz responde abaixo de \(-1/2\), só a mensagem rara já custa tanto que ele fica mais de \(\varepsilon\) pior que o melhor peso daquele mundo.
Formal: Usa \(\min_w L_{\mathcal D_1}(w) \le L_{\mathcal D_1}(0)\).

porque a parcela rara é \(\mu (\hat w/\mu)^2 = \hat w^2/\mu > \frac{1}{4\mu}\) quando \(\hat w^2 > \frac14\), e \(L_{\mathcal D_1}(0) = 1 - \mu\), como antes. É a mesma sequência de contas de antes, com uma parcela rara nova. Se \(\hat w \ge -1/2\), escolha \(\mathcal D_2\): \(L_{\mathcal D_2}(\hat w) - \min_w L_{\mathcal D_2}(w) \ge (-1/2 + 1)^2 - 0 > \varepsilon\), já que \(w = -1\) está na classe e tem perda 0.

Para três valores de \(\mu\), este programa acha o menor excesso que o aprendiz pode esperar, numa grade fina de \(\hat w\) em \([-1, 1]\):

```python
for mu in (0.1, 0.01, 0.001):
    L1 = lambda w: mu * (w / mu) ** 2 + (1 - mu) * (w + 1) ** 2
    L2 = lambda w: (w + 1) ** 2
    grid = [-1 + k / 1000 for k in range(2001)]
    best1 = min(L1(w) for w in grid)
    worst = min(max(L1(w) - best1, L2(w)) for w in grid)
    print(mu, round(worst, 3))
```

Ele imprime `0.1 0.497`, `0.01 0.812` e `0.001 0.939`. Conforme \(\mu\) encolhe, que é o que mais rótulos deixam o adversário fazer, a cobrança sobe rumo a 1. Com o \(\mu\) de 10, 100, 1.000 e 10.000 rótulos, o jogo limitado dá os mesmos quatro números do ilimitado. Só a inclinação muda: \(2/\mu^2\) é \(7.92 \times 10^6\) com 10 rótulos e \(7.92 \times 10^{10}\) com 1.000.
:::

Nas duas vezes ficou alguma coisa solta, e o adversário ajustou essa coisa depois de saber quantos rótulos você tinha: primeiro até onde os pesos podiam ir, depois o quanto a perda podia ficar **íngreme**. Então feche as duas portas de antemão.

## Dois tipos que dá para aprender

Você tem os dois limites de velocidade da lição 12a. **\(\rho\)-Lipschitz** quer dizer que a perda nunca anda mais que \(\rho\) vezes o que \(\mathbf w\) andou, e **\(\beta\)-suave**, que a inclinação dela nunca muda mais depressa que \(\beta\) vezes o que \(\mathbf w\) anda. A gente vai usar o primeiro.

**Definição (problema convexo-Lipschitz-limitado).** Chame um problema de aprendizado \((\mathcal H, Z, \ell)\) de **convexo-Lipschitz-limitado**, com parâmetros \(\rho\) e \(B\), quando estas duas coisas valem:

- você escolhe os pesos num conjunto convexo \(\mathcal H\), e nenhum deles é mais comprido que \(B\): \(\|\mathbf w\| \le B\) para todo \(\mathbf w \in \mathcal H\);
- seja qual for o exemplo \(z \in Z\) que apareça, a perda dele \(\ell(\cdot, z)\), lida como função dos pesos, é convexa e \(\rho\)-Lipschitz.

Em português claro, é **uma bola de pesos e, para cada mensagem, uma tigela com limite de velocidade.**

O seu filtro pode ser um desses. Pegue semiespaços com a perda hinge, pesos na bola \(\|\mathbf w\| \le B\) e mensagens de comprimento no máximo \(R\). A bola é convexa e limitada, e a perda hinge é convexa e \(\|\mathbf x\|\)-Lipschitz, portanto \(R\)-Lipschitz. **Os parâmetros são \(R\) e \(B\).** Nas dez mensagens, \(R = \sqrt{21}\).

E as duas armadilhas? A primeira não tinha \(B\) nenhum. A segunda tinha \(B = 1\), mas ninguém tinha fixado de antemão um limite para a inclinação, então o adversário fez a inclinação chegar a \(2/\mu^2\).

::: fold O tipo suave, e mais dois exemplos
**Definição (problema convexo-suave-limitado).** Chame o problema de **convexo-suave-limitado**, com parâmetros \(\beta\) e \(B\), quando estas duas coisas valem:

- você escolhe os pesos num conjunto convexo \(\mathcal H\), e \(\|\mathbf w\| \le B\) para todo \(\mathbf w \in \mathcal H\);
- seja qual for o exemplo \(z \in Z\) que apareça, a perda dele \(\ell(\cdot, z)\) é convexa, nunca negativa e \(\beta\)-suave.

Um aviso sobre este tipo. A promessa de que dá para aprender pede mais uma coisa: **os pesos todos zero nunca custam mais que 1**, \(\ell(\mathbf 0, z) \le 1\) para todo \(z \in Z\). O bloco depois deste mostra por quê.

O “nunca negativa” está ali para a perda ser autolimitada, \(\|\nabla \ell\|^2 \le 2\beta \ell\), que faz o papel da condição de Lipschitz nas provas que vêm.

**Suave: adivinhar um número, erro ao quadrado.** Uma mensagem é um vetor \(\mathbf x \in \mathbb R^d\) de comprimento no máximo \(\sqrt{\beta/2}\), o alvo \(y\) dela fica entre \(-1\) e \(1\) (então os pesos zero pagam no máximo 1), os pesos enchem a bola \(\|\mathbf w\| \le B\), e o custo é \((\langle \mathbf w, \mathbf x \rangle - y)^2\). Ele é convexo, nunca negativo e \((2\|\mathbf x\|^2)\)-suave. Como \(2\|\mathbf x\|^2 \le 2 \cdot \beta/2 = \beta\), os parâmetros são \(\beta\) e \(B\).

**Lipschitz: o mesmo adivinhador, erro absoluto.** Agora as mensagens têm comprimento no máximo \(\rho\), e você cobra \(|\langle \mathbf w, \mathbf x \rangle - y|\). O valor absoluto é convexo e 1-Lipschitz, e vem depois da função linear \(\mathbf w \mapsto \langle \mathbf w, \mathbf x \rangle - y\). Então a perda é convexa e \(\|\mathbf x\|\)-Lipschitz, portanto \(\rho\)-Lipschitz, e os parâmetros são \(\rho\) e \(B\).
:::

::: fold Por que o tipo suave precisa daquela promessa a mais
Pegue um peso só com \(|w| \le 1\), mensagens que são sempre \(x = 1\) e o erro ao quadrado \((w - y)^2\). O problema é convexo e 2-suave, então é convexo-suave-limitado com \(\beta = 2\) e \(B = 1\). Agora deixe o número \(y\) ser tão grande quanto quiser e monte dois mundos de novo.

- **Mundo calmo:** \(y = 0\), sempre.
- **Mundo de picos:** \(y = 1/\mu\) com probabilidade \(\mu\), senão 0, com \(\mu = \log(100/99)/(2m)\).

Nos dois, os seus \(m\) exemplos têm todos \(y = 0\) com probabilidade de pelo menos 0,99, então um aprendiz determinístico responde o mesmo \(\hat w\). O melhor peso do mundo calmo é 0, e você paga um excesso de \(\hat w^2\). O risco do mundo de picos é \((1 - \mu) w^2 + \mu (w - 1/\mu)^2 = w^2 - 2w + 1/\mu\), que é menor em \(w = 1\), e você paga um excesso de \((\hat w - 1)^2\). Seja qual for o \(\hat w\), um dos dois excessos é pelo menos \(1/4\).

A perda continuou suave e os pesos continuaram curtos. O estrago se escondeu no número a adivinhar, em que até o peso zero paga \(1/\mu^2\). A condição \(\ell(\mathbf 0, z) \le 1\) proíbe exatamente isso.
:::

### A promessa

**O tipo Lipschitz dá para aprender. O tipo suave também, com mais uma promessa: os pesos todos zero nunca custam mais que 1, em nenhum exemplo.** Você vai provar as duas coisas mais adiante. Hoje você só precisa do resultado sobre o primeiro tipo. Existe um aprendiz simples, o gradiente descendente estocástico (ele cutuca os pesos um pouco depois de cada exemplo e no fim tira a média), que olha cada exemplo uma vez. Se a perda mantém o limite \(\rho\) para todos os pesos, como a hinge mantém, a resposta dele \(\bar{\mathbf w}\) (“w barra”) em \(m\) exemplos i.i.d. satisfaz

::: formula
\[ \part{avg}{\mathbb E_S \left[ \part{mine}{L_{\mathcal D}(\bar{\mathbf w})} \right]} \le \part{best}{\min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w)} + \part{extra}{\frac{\part{rho}{\rho} \, \part{ball}{B}}{\part{root}{\sqrt m}}}. \]

```python
import math

rho, B, m = math.sqrt(21), 1.0, 3000
extra = <<extra|<<rho|rho>> * <<ball|B>> / <<root|math.sqrt(m)>>>>
print(round(extra, 4))
```

```text
0.0837
```

- rho: O quanto a perda de uma mensagem pode ser íngreme.
  Here: a mais comprida das dez mensagens, \(\sqrt{21} \approx 4.58\).
- ball: Até que distância do zero os pesos podem ir.
  Here: \(B = 1\).
- root: Mais rótulos ajudam, mas devagar: quatro vezes os rótulos cortam a cobrança pela metade.
  Here: \(\sqrt{3{,}000} \approx 54.8\).
- extra: Um teto para o preço de aprender com \(m\) exemplos.
  Here: 0,0837.
- best (no code): O melhor risco verdadeiro da classe. Não há quantidade de dados que leve você abaixo dele.
  Here: depende do e-mail.
- mine (no code): O risco verdadeiro dos pesos que o aprendiz devolve.
  Here: depende da pilha de rótulos que ele recebeu.
- avg (no code): \(\mathbb E_S\) é a média em todas as sequências de treino que poderiam ter saído no sorteio, cada uma pesada pela probabilidade dela.
  Here: não uma pilha de 3.000 rótulos, mas todas elas.
- all: **Na média das sequências de treino, o aprendiz fica a menos de \(\rho B/\sqrt m\) do melhor da classe.**
  Here: no máximo 0,0837 acima do melhor.
:::

Repare em duas coisas. O número de palavras \(d\) não aparece em lugar nenhum, então o seu vocabulário pode ser do tamanho que você quiser. E essa promessa é sobre uma *média* nas sequências de treino, e não do tipo “com probabilidade de pelo menos \(1 - \delta\)”. Existem ferramentas para esse segundo tipo, mais adiante.

::: fold Quantos rótulos para um excesso de ε?
Peça \(\rho B / \sqrt m \le \varepsilon\) e isole \(m\):

::: formula
\[ \part{m}{m} \ge \frac{\part{top}{\rho^2 B^2}}{\part{eps}{\varepsilon^2}}. \]

```python
import math

rho2, B, eps = 21, 1.0, 0.05
m = <<m|math.ceil(<<top|rho2 * B ** 2>> / <<eps|eps ** 2>>)>>
print(m)
```

```text
8400
```

- top: Inclinação vezes raio, ao quadrado.
  Here: \(21 \cdot 1\).
- eps: O excesso que você tolera, ao quadrado.
  Here: \(0.05^2 = 0.0025\).
- m: Os rótulos que bastam.
  Here: 8.400.
- all: **Essa quantidade de exemplos traz o excesso de risco esperado para \(\varepsilon\).** Metade do \(\varepsilon\) custa quatro vezes mais rótulos.
  Here: 8.400 rótulos para 0,05.
:::
:::

## Perdas substitutas: conte uma, minimize outra

Então a perda hinge vem com uma promessa. Só que o pessoal de operações conta erros, e a perda 0-1 não é convexa, então nada disso vale para ela; quando nenhum semiespaço acerta tudo, achar o melhor é NP-difícil. A saída que todo mundo usa é colocar um substituto no lugar.

**Definição (perda substituta convexa).** Digamos que \(\ell\) é a perda que vale a sua nota. Outra perda é uma **substituta convexa** (*convex surrogate*) dela quando passa em duas exigências:

1. é convexa nos pesos, então dá para descer por ela;
2. sejam quais forem os pesos e o exemplo, ela cobra pelo menos o tanto que \(\ell\) cobra.

Você já tem uma. **A perda hinge é uma substituta convexa da perda 0-1.** A lição 12a mostrou que ela é convexa. Para a cota superior, pegue o score com sinal \(z = y\langle \mathbf w, \mathbf x \rangle\) e olhe os dois casos.

*Prova.* Se \(z \le 0\), a perda 0-1 é 1, e a perda hinge \(\max\{0, 1 - z\}\) é pelo menos \(1 - z \ge 1\). Se \(z > 0\), a perda 0-1 é 0, e a perda hinge, que é um máximo com 0, é pelo menos 0. Nos dois casos, \(\ell^{0-1}(\mathbf w, (\mathbf x, y)) \le \ell^{\text{hinge}}(\mathbf w, (\mathbf x, y))\). \(\square\)

Na figura tem dois nomes, B′ e E′. São as duas das dez mensagens da lição 12a que têm as mesmas contagens de outra mensagem com o rótulo oposto. O filtro da lição 9a, \(\mathbf w^\circ = (-1, 2, -2)\), erra só essas duas, que é o mínimo que alguém consegue.

[[diagram:hinge]]

::: talk
**Zero-Um:** O pessoal de operações lê o *meu* número, um ponto por erro. Por que um substituto está fazendo o meu serviço?

**Hinge:** Porque ninguém consegue andar em cima de você, que é plano quase em todo lugar.

**Zero-Um:** Posso ser plano, mas sou justo. A B′ é um erro só, e você cobra 2 dela. Da E′ você cobra 4.

**Hinge:** Eu nunca fico abaixo de você. Se o meu número for baixo, o seu é no máximo igual.

**Zero-Um:** E quando você escolhe os pesos que são melhores para você, eles são os melhores para mim?

**Hinge:** Nem sempre. E o meu teto fica acima do seu melhor. Você vai calcular agora quanto a mais.
:::

::: fold As dez mensagens nas duas perdas
Com o \(\mathbf w^\circ\) da lição 9a, aqui estão os scores com sinal, as duas perdas e uma conferida da cota superior numa grade.

```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w = (-1, 2, -2)
z = [y * dot(w, x) for x, y in zip(X, Y)]
zero_one = [int(t <= 0) for t in z]
hinge = [max(0, 1 - t) for t in z]
print(z)
print(zero_one, sum(zero_one) / 10)
print(hinge, sum(hinge) / 10)
grid = [k / 100 for k in range(-500, 501)]
print(all(max(0, 1 - t) >= (t <= 0) for t in grid))
```

Ele imprime

```
[5, 1, 3, 1, 3, 3, 3, 1, -1, -3]
[0, 0, 0, 0, 0, 0, 0, 0, 1, 1] 0.2
[0, 0, 0, 0, 0, 0, 0, 0, 2, 4] 0.6
True
```

O risco hinge é 0,6 onde o risco 0-1 é 0,2: nunca abaixo, e mais duro com os erros convictos.
:::

A hinge não é a única substituta possível. A **perda logística** da lição 9b é convexa, mas não se qualifica: no score 0 ela vale \(\log 2 \approx 0.69\), menos que o 1 que ela precisa cobrir. Então a prova da lição 12a era sobre a tigela, e não sobre os erros. Divida essa perda por \(\log 2\) e sai a **perda logística na base 2**, \(\log_2(1 + e^{-z})\), que se qualifica. A **substituta quadrática** \((1 - z)^2\) também se qualifica. Você vai ter as três no laboratório.

::: fold Por que essas duas se qualificam, e os limites de velocidade delas
A perda logística na base 2 vale 1 em \(z = 0\), só diminui e continua positiva, então é pelo menos a perda 0-1 em todo \(z\). Em função do score com sinal, ela é convexa, \((1/\log 2)\)-Lipschitz e \((1/(4\log 2))\)-suave. A substituta quadrática \((1 - z)^2\) é convexa, nunca negativa e pelo menos 1 quando \(z \le 0\).
:::

### O que o substituto custa

Digamos que um aprendiz \(A\) cumpre a promessa dele na perda hinge:

\[ L^{\text{hinge}}_{\mathcal D}(A(S)) \le \min_{\mathbf w \in \mathcal H} L^{\text{hinge}}_{\mathcal D}(\mathbf w) + \varepsilon. \]
Tip: Em e-mail novo, a perda hinge média do aprendiz fica no máximo \(\varepsilon\) acima da menor que algum peso permitido consegue.

Aqui, \(L^{\text{hinge}}_{\mathcal D}\) é o risco verdadeiro medido com a hinge, ou seja, a perda hinge média num exemplo novo de \(\mathcal D\). A hinge é pelo menos a perda 0-1 em todo exemplo, então a média dela também é pelo menos tão grande. Troque o lado esquerdo pelos erros, que são menores, e a desigualdade continua valendo:

\[ L^{0-1}_{\mathcal D}(A(S)) \le \min_{\mathbf w \in \mathcal H} L^{\text{hinge}}_{\mathcal D}(\mathbf w) + \varepsilon. \]
Tip: A taxa de erros do aprendiz em e-mail novo fica abaixo do mesmo teto, porque contar erros nunca dá um número maior que o da hinge.
Formal: O teto usa o melhor risco hinge de \(\mathcal H\), e não o melhor risco 0-1.

**É uma promessa sobre erros, paga em perda hinge.** Para ver o que você está pagando, some e subtraia o melhor risco 0-1 da classe.

Vamos fazer isso num mundo pequeno o bastante para calcular, o mesmo em que o seu próximo laboratório roda. O e-mail é de oito tipos, de A a H: são as dez mensagens sem a B′ e a E′, cada uma com probabilidade \(1/8\). Cada uma vem com o rótulo de sempre com probabilidade 0,95 e com o oposto com probabilidade 0,05 (os seus usuários clicam errado). Nenhuma mensagem é mais comprida que \(\sqrt{21}\). Nenhum filtro consegue menos que 0,05 aqui, e \(\mathbf w^\circ\) faz exatamente isso. Encolher \(\mathbf w^\circ\) não muda nenhum veredito, então ele cabe em qualquer bola.

Experimente a bola \(B = 1\), com 3.000 rótulos. Uma busca no computador diz que o menor risco hinge ali é em \(\mathbf w^\circ/3\), onde ele vale 0,3292. Some o preço dos rótulos, \(\rho B/\sqrt m = 0.084\), e o seu primeiro certificado marca 0,41. Ele é feito disto: **0,05 que ninguém consegue evitar, 0,28 por usar a hinge e 0,08 por ter só 3.000 rótulos.**

[[diagram:decomposition]]

Estas são as mesmas três parcelas em símbolos. Aqui, \(\varepsilon\) é \(\rho B/\sqrt m\), e, como aquela promessa era uma média, leia o lado esquerdo também como uma média nas sequências de treino.

::: formula
\[ \begin{aligned} L^{0-1}_{\mathcal D}(A(S)) \le {} & \underbrace{\part{app}{\min_{\mathbf w \in \mathcal H} L^{0-1}_{\mathcal D}(\mathbf w)}}_{\text{erro de aproximação}} \\ & + \underbrace{\part{opt}{\left( \part{bh}{\min_{\mathbf w \in \mathcal H} L^{\text{hinge}}_{\mathcal D}(\mathbf w)} - \min_{\mathbf w \in \mathcal H} L^{0-1}_{\mathcal D}(\mathbf w) \right)}}_{\text{erro de otimização}} \\ & + \underbrace{\part{est}{\varepsilon}}_{\text{erro de estimação}}. \end{aligned} \]

```python
import math

T = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
w = (-1 / 3, 2 / 3, -2 / 3)
z = [y * (w[0] + w[1] * x[0] + w[2] * x[1]) for x, y in T]
h = lambda t: max(0.0, 1 - t)
<<app|approx = 0.05>>
<<bh|best_hinge = sum(0.95 * h(t) + 0.05 * h(-t) for t in z) / 8>>
<<opt|opt = best_hinge - approx>>
<<est|est = math.sqrt(21) * 1.0 / math.sqrt(3000)>>
print(round(best_hinge, 4), round(opt, 4), round(est, 4))
print(round(approx + opt + est, 4))
```

```text
0.3292 0.2792 0.0837
0.4128
```

- app: O melhor que a classe consegue, se você conhecesse o mundo inteiro.
  Here: 0,05, os cliques errados.
- bh: A mesma pergunta, feita para a perda hinge.
  Here: 0,3292.
- opt: O que o substituto soma ao seu teto, e nem sempre aos seus erros.
  Here: \(0.3292 - 0.05 = 0.2792\).
- est: O preço de ver só uma sequência de treino, aqui na forma do teto dele.
  Here: \(\rho B / \sqrt m = 0.0837\), com o aprendiz da promessa acima.
- all: **Os erros são no máximo os melhores erros possíveis, mais o preço do substituto, mais o preço de os dados serem finitos.**
  Here: \(0.05 + 0.2792 + 0.0837\), que dá 0,4128.
:::

Você conheceu os erros de aproximação e de estimação na lição 5. O do meio é novo. O nome **erro de otimização** é um pouco estranho, já que não tem otimizador nenhum na história: é a diferença entre o melhor risco hinge e o melhor risco 0-1, e depende do e-mail e do substituto que você escolhe.

O pessoal de operações pediu 0,36. O seu primeiro certificado passou da linha, mas você ainda tem duas coisas para escolher: o substituto e a bola.

## Conserte o bug

O serviço é este. Escolha uma substituta e um raio \(B\). O laboratório acha o seu **piso**, que é o melhor risco substituto naquela bola. O certificado é piso \(+ \rho B/\sqrt m\), em que \(\rho\) é a constante de Lipschitz da sua substituta. Para achar o \(m\): o espaço que sobra é a meta menos o piso, e \(\rho B/\sqrt m\) tem que caber nele, então \(m\) tem que ser pelo menos \((\rho B / \text{sobra})^2\). O pessoal de operações paga no máximo 2% de rótulos a mais que o mínimo que funciona.

Tem uma trapaça aqui, de propósito. Você só conhece o piso porque este mundo é nosso. Com e-mail de verdade, você conheceria \(\rho\), \(B\) e \(m\) antes de treinar, mas o piso teria que ser estimado, com uma folga própria.

[[lab-act2]]

## Resumindo, e o próximo bug

::: recap
- **Só ser convexo não basta para aprender**, nem com um peso só, e pôr um limite \(B\) nos pesos também não.
- **Convexo, uma bola e um limite de Lipschitz fixado de antemão** dão para aprender: \(m \ge \rho^2 B^2/\varepsilon^2\) exemplos mantêm o excesso esperado abaixo de \(\varepsilon\). Para a hinge, \(\rho = R\). Um limite de suavidade também serve, se os pesos zero nunca custam mais que 1.
- **Uma substituta convexa** fica acima da perda que vale a sua nota. Os erros são no máximo os melhores erros possíveis, mais o erro de otimização, mais o erro de estimação.
- **O certificado** é o melhor risco substituto mais \(\rho B/\sqrt m\), uma promessa na média dos treinos. Uma bola pequena aumenta a primeira parte, e uma grande aumenta a segunda (é o tradeoff viés-complexidade da lição 5 de novo). No mundo da semana 1, só a hinge passa, com \(B\) entre 1,4 e 1,9 (testando de 0,1 em 0,1), e o melhor é 1,5.
- **Descer uma substituta suave** custa \(O(md)\) por passo e pode parar com um certificado, sem busca nenhuma nas rotulagens.
:::

O filtro hinge foi para o ar, com o certificado grampeado nele. Uma semana depois, um usuário escreveu para corrigir um rótulo, uma mensagem em 3.000, e alguém treinou o filtro de novo por hábito. Em vez de refazer a sua caminhada cuidadosa, essa pessoa usou os mínimos quadrados da lição 9b, que vão direto ao menor erro quadrático possível. Para ver o estrago, pegue um filtro de brinquedo com só dois pesos, para “free” e “gift”, e sem termo de viés. Em 2.999 das mensagens cada palavra aparece uma vez, e o rótulo dessas mensagens é em média 0,6. Uma mensagem só diz “free” sozinha, e foi justamente essa que o usuário corrigiu de spam para ok. Os pesos das duas palavras foram de cerca de \(+1\) e \(-0.4\) para \(-1\) e \(+1.6\). **O filtro novo não se parece nada com o antigo.**

A cota não furou: ela falava da sua caminhada com média, não desse solver, e nunca prometeu que alguma resposta ia ficar parada. Só que a maioria das suas garantias sobre e-mail novo até aqui veio da convergência uniforme, em que as notas de treino de todas as regras ficam ao mesmo tempo perto dos riscos verdadeiros. Será que um aprendiz pode generalizar por outro motivo, *porque* a resposta dele quase não se mexe quando um exemplo muda? Essa é a próxima lição.

## Ainda com fôlego?

### Será que 0,349 é bom?

::: fold O certificado vencedor da semana 1, parcela por parcela
Na bola \(B = 1.5\), o menor risco hinge é em \(\mathbf w = (-0.2, 1.1, -1.0)\), na beirada da bola. O risco hinge ali é 0,2238, e o risco 0-1 é o melhor possível, 0,05.

```python
import math

T = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
noise, R, B, m = 0.05, math.sqrt(21), 1.5, 3000
dot = lambda u, v: sum(a * b for a, b in zip(u, v))

def risk(w, loss):
    z = [y * dot(w, (1,) + x) for x, y in T]
    return sum((1 - noise) * loss(t) + noise * loss(-t)
               for t in z) / len(T)

w = (-0.2, 1.1, -1.0)
L01 = risk(w, lambda t: float(t <= 0))
Lh = risk(w, lambda t: max(0.0, 1 - t))
print(round(math.sqrt(dot(w, w)), 3), round(L01, 3), round(Lh, 4))
est = R * B / math.sqrt(m)
print(round(est, 4), round(Lh + est, 3))
print(math.ceil((R * B / (0.36 - Lh)) ** 2))
print(math.ceil((R * B / 0.05) ** 2))
```

Ele imprime `1.5 0.05 0.2238`, depois `0.1255 0.349`, depois `2546`, depois `18900`.

Então as três parcelas são \(0.05 + 0.1738 + 0.1255 = 0.349\). Você precisa de 2.546 rótulos para certificar 0,36, e de 18.900 para baixar o termo de estimação até 0,05.

0,349 é uma decepção, quando o melhor semiespaço erra 5%? Isso é uma *cota*, e folgada, como a promessa da lição 9a de no máximo 142 atualizações quando o Perceptron usou 3. O filtro que você treina de verdade em geral se sai muito melhor. O que a cota compra é uma coisa que você pode escrever antes de treinar, sem busca NP-difícil em lugar nenhum, desde que conheça o piso ou tenha uma estimativa segura dele.

Por que só a hinge? Na semana 1, os outros dois pisos já passam da meta antes de contar um rótulo sequer: 0,3675 para a logística na base 2 e 0,3644 para a substituta quadrática. Nas outras cinco semanas também, o menor número de rótulos fica em \(B = 1.4\) ou 1,5.
:::

### Desça você uma substituta

::: cauliflower
Este é para quem gosta de pôr a mão. Uma lição mais adiante faz isso direito, para mais perdas. Aqui vai só com o que a lição 12a provou.
:::

A receita para uma substituta é curta: troque a perda e rode ERM na nova, que agora é um problema convexo. Se a substituta também é suave, dá para descer por ela com um passo garantido e parar com um certificado. Nas dez mensagens, com a perda logística na base 2, 300 passos terminam com uma prova de que você está a menos de 0,0004 do melhor na bola de raio 3.

::: fold Os dois fatos de que a caminhada precisa
**Fato 1 (suavidade de uma média).** Se \(f_i\) é \(\beta_i\)-suave para \(i = 1, \dots, m\), então \(f = \frac1m \sum_i f_i\) é \(\bar\beta\)-suave, com \(\bar\beta = \frac1m \sum_i \beta_i\). *Prova.* \(\nabla f = \frac1m \sum_i \nabla f_i\), então, pela desigualdade triangular, \(\|\nabla f(\mathbf v) - \nabla f(\mathbf w)\| \le \frac1m \sum_i \|\nabla f_i(\mathbf v) - \nabla f_i(\mathbf w)\| \le \frac1m \sum_i \beta_i \|\mathbf v - \mathbf w\|\). \(\square\)

Para a perda logística na base 2, a função \(a \mapsto \log_2(1 + e^{-a})\) tem segunda derivada \(\frac{1}{\log 2} \cdot \frac{1}{(1 + e^{-a})(1 + e^{a})} \le \frac{1}{4 \log 2}\). Passando por uma mensagem \(\mathbf x_i\), a perda é então \(\|\mathbf x_i\|^2/(4\log 2)\)-suave, e o risco empírico é \(\beta\)-suave com \(\beta = \frac{1}{4\log 2} \cdot \frac1m \sum_i \|\mathbf x_i\|^2\). Nas dez mensagens, os comprimentos ao quadrado têm média 7,4, então \(\beta = 7.4/(4 \log 2) \approx 2.669\).

**Fato 2 (um certificado de quase ótimo).** Se \(f\) é convexa e derivável, então, para todo \(\mathbf w\) e todo \(\mathbf u\) com \(\|\mathbf u\| \le B\), \(f(\mathbf w) - f(\mathbf u) \le \|\nabla f(\mathbf w)\| \, (\|\mathbf w\| + B)\). A lição 12a lê esse aqui com calma.

*Prova.* A desigualdade da tangente em \(\mathbf w\) dá \(f(\mathbf u) \ge f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf u - \mathbf w \rangle\), então \(f(\mathbf w) - f(\mathbf u) \le \langle \nabla f(\mathbf w), \mathbf w - \mathbf u \rangle \le \|\nabla f(\mathbf w)\| \, \|\mathbf w - \mathbf u\|\) por Cauchy–Schwarz, e \(\|\mathbf w - \mathbf u\| \le \|\mathbf w\| + \|\mathbf u\| \le \|\mathbf w\| + B\). \(\square\)

Vale para o melhor \(\mathbf u\) da bola, então \(f(\mathbf w) - \min_{\|\mathbf u\| \le B} f(\mathbf u)\) é no máximo essa mesma quantidade. Um gradiente curto é uma *prova* de que você está perto do fundo, e a prova precisa de convexidade: nos patamares do 0-1, o gradiente é zero onde quer que exista e não prova nada.
:::

::: fold O pseudocódigo, e quanto custa
```
SmoothSurrogateERM(S, β, B, tol):
  w ← 0 em R^d
  repita:
    g ← ∇L_S(w)                        // O(md)
    se ‖g‖ · (‖w‖ + B) ≤ tol: devolve w  // certificado
    w ← w − g / β

ZeroOneERM_BruteForce(S):
  para cada rotulagem que um semiespaço induz em S:  // Σ_{i≤d} C(m,i)
    conte os erros dela                              // O(md)
  devolve um semiespaço com o menor número
```

Tem um porém: a caminhada nunca puxa \(\mathbf w\) de volta para a bola, então ela pode terminar fora de \(\mathcal H\) (com \(B = 1\) nas dez mensagens, ela vai para um comprimento de 1,91). O certificado continua comparando o ponto com todos os pesos da bola, mas isso não é ERM sobre \(\mathcal H\).

Cada passo do SmoothSurrogateERM calcula um gradiente, uma soma sobre os \(m\) exemplos de um vetor de dimensão \(d\), com tempo \(O(md)\) e espaço \(O(d)\) além da sequência de treino. Com \(T\) passos, são \(O(Tmd)\) de tempo. Cada passo abaixa \(L_S\) pelo menos \(\|\mathbf g\|^2/(2\beta)\), e a regra de parada está certa pelo Fato 2. Quantos passos uma tolerância pede é pergunta para mais adiante; aqui você só sabe que todo passo ajuda e que a resposta, quando vem, é certificada. O aprendiz 0-1 de força bruta testa até \(\sum_{i \le d} \binom{m}{i}\) rotulagens, a \(O(md)\) cada uma, que são os \(5 \times 10^{29}\) anos da abertura da lição 12a.
:::

::: fold Rode nas dez mensagens
Usamos a perda logística na base 2 e \(B = 3\), conferindo a cada passo se a queda garantida aconteceu mesmo.

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y, m = [(1,) + x for x, _ in S], [y for _, y in S], len(S)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
f = lambda w: sum(math.log2(1 + math.exp(-y * dot(w, x)))
                  for x, y in zip(X, Y)) / m
grad = lambda w: [sum(-y * x[j] / (1 + math.exp(y * dot(w, x)))
                      for x, y in zip(X, Y)) / (m * math.log(2))
                  for j in range(3)]
beta = sum(dot(x, x) for x in X) / m / (4 * math.log(2))
w, ok = [0.0, 0.0, 0.0], True
for t in range(1, 301):
    g = grad(w)
    v = [a - b / beta for a, b in zip(w, g)]
    ok = ok and f(w) - f(v) >= dot(g, g) / (2 * beta) - 1e-12
    w = v
    if t in (1, 10, 100, 300):
        gn = math.sqrt(dot(grad(w), grad(w)))
        cert = gn * (math.sqrt(dot(w, w)) + 3)
        print(t, round(f(w), 4), round(gn, 4), round(cert, 4))
print(round(beta, 3), ok, [round(c, 2) for c in w])
```

Ele imprime

```
1 0.9352 0.3397 1.0773
10 0.756 0.1381 0.5413
100 0.6966 0.0059 0.0286
300 0.6963 0.0001 0.0004
2.669 True [-0.92, 1.38, -0.95]
```

As colunas são o passo, o risco empírico, o comprimento do gradiente e o certificado. Partindo de 1, que é a perda na base 2 de um score zero, o risco cai para 0,6963. Depois de 100 passos, o gradiente tem comprimento 0,0059 e os pesos, cerca de 1,84, então o certificado é \(0.0059 \times 4.84 \approx 0.029\). Todo passo entregou a queda dele (`True`), e os pesos terminam nos da lição 9b, \((-0.92, 1.38, -0.95)\). Não é coincidência: dividir uma perda por \(\log 2\) não muda o ponto de mínimo, e \(0.6963 \times \log 2 \approx 0.483\) é o risco logístico da lição 9b. É também o que a caminhada da lição 12a faz quando larga em \(\mathbf 0\): o gradiente e o \(\beta\) são os dois divididos por \(\log 2\), então todo passo é igual.
:::

### Onde o pessoal escorrega

**“A perda é convexa, então o problema é aprendível.”** A convexidade poupa você dos fundos falsos, mas não diz nada sobre quantos rótulos você precisa.

**“Mais rótulos sempre ajudam.”** Não quando nada fixa a inclinação de antemão. No jogo dos dois mundos, a menor cobrança subiu de 0,956 para 0,999 conforme os rótulos foram de 10 para 10.000.

**“Limitar os pesos resolve.”** Sozinho, não. Uma mensagem rara e enorme deixou a perda tão íngreme quanto o adversário quis. Fixe \(\rho\) de antemão, ou \(\beta\) junto com um teto para o custo dos pesos zero. Na prática, isso quer dizer limitar as mensagens também, \(\|\mathbf x\| \le R\).

**“Minimizar a perda hinge minimiza o número de erros.”** Minimiza um teto para os erros. Os dois melhores vetores de pesos podem ser diferentes. O erro de otimização é o que o substituto soma ao seu certificado: 0,17 em \(B = 1.5\), apesar de ali os pesos preferidos da hinge não errarem mais que o melhor.

**“Qualquer perda convexa é uma substituta da perda 0-1.”** Ela também tem que ficar acima. A perda logística com logaritmo natural não fica, no score zero.

**“Um \(B\) maior é sempre melhor, porque a classe é mais rica.”** Uma bola maior abaixa o piso, mas aumenta o \(\rho B/\sqrt m\). No mundo da semana 1, o piso da hinge para de cair por volta de \(B = 2.7\), e daí em diante \(B\) maior só custa rótulos.

### Teste o que ficou

Escreva as respostas, com o raciocínio, antes de abrir.

1. A **perda hinge ao quadrado** é \((\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\})^2\), com mensagens \(\|\mathbf x\| \le R\) e classe \(\|\mathbf w\| \le B\). Ela é convexa em \(\mathbf w\)? É uma substituta convexa da perda 0-1? O problema é convexo-Lipschitz-limitado, e com qual \(\rho\)? É convexo-suave-limitado, e com qual \(\beta\)? A perda é Lipschitz em todo o \(\mathbb R^d\)?
2. Na prova de que a regressão com um peso não é aprendível, qual frase usa o determinismo? Por que a sequência toda de \(z_2\) precisa ter probabilidade acima de \(\delta\), e não só acima de zero? Qual condição de um problema convexo-Lipschitz-limitado a versão limitada (\(|w| \le 1\), \(z_1 = (1/\mu, 0)\)) quebra, e com qual constante?
3. No mundo da semana 1 (\(R = \sqrt{21}\)), o melhor risco hinge na bola \(\|\mathbf w\| \le 1.9\) é 0,2003, e o melhor risco logístico na base 2 em \(\|\mathbf w\| \le 4\) é 0,3675. Para cada um, qual é o certificado com 3.000 rótulos, e quantos rótulos certificam 0,36? Qual você entrega ao pessoal de operações?

::: fold Confira a resposta da pergunta 1
É convexa: \(g(a) = (\max\{0, a\})^2\) tem inclinação \(2\max\{0, a\}\), que nunca cai, então \(g\) é convexa (o passo de 2 para 1 no lema de uma variável da lição 12a só precisa de uma derivada), e \(g\) depois de \(1 - y\langle \mathbf w, \mathbf x\rangle\) continua convexa. É substituta: para \(z \le 0\), \((1 - z)^2 \ge 1\), e para \(z > 0\) ela é pelo menos 0. É Lipschitz na bola: todo score satisfaz \(|z| \le RB\), então a inclinação de \(g\) é no máximo \(2(1 + RB)\), e \(\rho = 2R(1 + RB)\). É suave: a inclinação de \(g\) é 2-Lipschitz, então, passando por uma mensagem, \(\beta = 2\|\mathbf x\|^2 \le 2R^2\), e a perda nunca é negativa. Então o problema é os dois, com \((2R(1 + RB), B)\) e \((2R^2, B)\). Em todo o \(\mathbb R^d\) ela não é Lipschitz, porque cresce como um quadrado.
:::

::: fold Confira a resposta da pergunta 2
“Como \(A\) é determinístico, em \(S_2\) ele devolve um número fixo.” O mesmo \(\hat w\) aparece nos dois mundos, então o adversário pode escolher o mundo depois de ver esse número. O aprendiz tem direito de falhar com probabilidade \(\delta = 1/2\). Se a sequência toda de \(z_2\) fosse mais rara que isso, ele poderia falhar nela e ainda cumprir a promessa. A versão limitada quebra a condição de Lipschitz: \((w/\mu)^2\) tem inclinação até \(2/\mu^2\), então \(\rho = 2/\mu^2\), que cresce com \(m\). Nenhum \(\rho\) fixado de antemão serve.
:::

::: fold Confira a resposta da pergunta 3
Hinge, \(B = 1.9\): \(\rho B/\sqrt{3{,}000} = 4.583 \cdot 1.9/54.77 = 0.159\), o certificado é \(0.359 \le 0.36\), e 2.973 rótulos bastam. Logística na base 2, \(B = 4\): \(\rho = R/\log 2 = 6.611\), o segundo termo é 0,483, o certificado é 0,850, e nenhuma quantidade de rótulos certifica 0,36, porque o piso 0,3675 já está acima. Entregue a hinge (e \(B = 1.5\) é melhor ainda). A constante de Lipschitz mais alta e o piso mais alto prejudicam a logística aqui, e ser suave não ajuda nesta cota.
:::

### Problemas

**Problema 1 (o seu filtro logístico, dos dois tipos ao mesmo tempo).** Suponha que nenhuma mensagem é mais comprida que \(B > 0\) e que você também mantém os pesos com comprimento no máximo \(B\), os dois em \(\mathbb R^d\). Os rótulos são \(\pm 1\), e você cobra a perda logística \(\log(1 + e^{-y\langle \mathbf w, \mathbf x \rangle})\). Qual \(\rho\) torna o problema convexo-Lipschitz-limitado, e qual \(\beta\) o torna convexo-suave-limitado? Prove os dois.

::: fold Uma dica para o problema 1
A perda é a softplus depois da função linear \(\mathbf w \mapsto \langle \mathbf w, -y\mathbf x \rangle\). Quais afirmações da lição 12a valem para uma composição dessas: para a convexidade, para a constante de Lipschitz, para a suavidade?
:::

::: fold Confira a resposta do problema 1
A bola é convexa, com comprimento máximo \(B\). A softplus é convexa, então a composição também é. Ela é 1-Lipschitz e a função linear tem \(\|\mathbf x\| \le B\), então \(\rho = B\): convexo-Lipschitz-limitado com \((B, B)\). A softplus é \(\frac14\)-suave e não negativa, então a perda é \(\|\mathbf x\|^2/4\)-suave: convexo-suave-limitado com \((B^2/4, B)\).
:::

**Problema 2 (mais difícil: aprendível não é o mesmo que computável).** Rótulo não é a única coisa que pode acabar. Este é um problema com um peso só, \(h\) entre 0 e 1, em que cada exemplo é uma máquina de Turing \(T\). Leia \(h\) como a sua aposta em “\(T\) para com a entrada 0”. Se ela para, você paga \(1 - h\). Se nunca para, você paga \(h\). (Então as apostas certeiras \(h = 0\) e \(h = 1\) pagam 1 quando erram e 0 quando acertam.) (a) Mostre que o problema é convexo-Lipschitz-limitado, e que por isso exemplos suficientes aprendem. (b) Mostre que nenhum programa de computador pode ser o aprendiz dele.

::: fold Uma dica para o problema 2
Para uma máquina fixa, o custo é uma reta em \(h\). Para o item (b), dê ao aprendiz um mundo com uma máquina só e veja o que a resposta dele conta sobre essa máquina.
:::

::: fold Confira a resposta do problema 2
(a) Para cada \(T\), o custo é afim em \([0, 1]\), portanto convexo, com inclinação \(\pm 1\), portanto 1-Lipschitz, e \([0, 1]\) é convexo com \(B = 1\). (b) Suponha que existe um aprendiz computável \(A\), e seja \(\mathcal D\) uma massa pontual numa máquina \(T\). Aqui, \(\min_h L_{\mathcal D}(h) = 0\): em \(h = 1\) se \(T\) para e em \(h = 0\) se não para. A sequência de treino são \(m\) cópias de \(T\), que você consegue escrever sem saber se ela para. Com \(\varepsilon < 1/2\), uma boa resposta está acima de \(1/2\) exatamente quando \(T\) para. Para um aprendiz determinístico e \(\delta < 1\), a resposta é sempre boa (ele vê uma única sequência possível), então cortar essa resposta em \(1/2\) decide o problema da parada, o que é impossível. Para um aprendiz aleatorizado, tome \(\delta < 1/2\) e argumente com probabilidades. Estatisticamente o problema é fácil; o obstáculo é puramente computacional.
:::

### Mão na massa

::: fold O arquivo de partida e quatro tarefas
Complete as funções e faça todos os asserts passarem. Os dados são as dez mensagens e o mundo da semana 1.

```python
import math

S10 = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
       ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
       ((2, 1), -1), ((1, 2), 1)]
TYPES = S10[:8]
NOISE = 0.05

def zero_one(z): ...
def hinge(z): ...
def logistic2(z): ...
def squared(z): ...
def risk(w, S, loss): ...
def world_risk(w, loss): ...
def grad_logistic2(w, S): ...
def smooth_descent(S, steps): ...
def certified_bound(floor, rho, B, m): ...
def labels_needed(floor, rho, B, target): ...

if __name__ == "__main__":
    W0, W15 = (-1, 2, -2), (-0.2, 1.1, -1.0)
    assert risk(W0, S10, zero_one) == 0.2
    assert risk(W0, S10, hinge) == 0.6
    grid = [k / 100 for k in range(-500, 501)]
    for loss in (hinge, logistic2, squared):
        assert all(loss(z) >= zero_one(z) for z in grid)
    assert math.log(1 + math.exp(0)) < zero_one(0)
    w = smooth_descent(S10, 300)
    assert round(risk(w, S10, logistic2), 4) == 0.6963
    assert round(world_risk(W15, zero_one), 3) == 0.05
    floor = world_risk(W15, hinge)
    assert round(floor, 4) == 0.2238
    R = math.sqrt(21)
    assert round(certified_bound(floor, R, 1.5, 3000), 3) == 0.349
    assert labels_needed(floor, R, 1.5, 0.36) == 2546
    rho2 = R / math.log(2)
    assert labels_needed(0.3675, rho2, 4.0, 0.36) is None
```

1. As perdas recebem o score com sinal \(z\). `risk(w, S, loss)` põe o 1 constante na frente de cada mensagem. `world_risk` tira a média nos oito tipos, pesando o rótulo de sempre de cada tipo em 0,95 e o trocado em 0,05.
2. `smooth_descent` larga em \(\mathbf 0\), usa o passo \(1/\beta\) com o \(\beta\) do Fato 1 e devolve os pesos finais. Antes de devolver, imprima o certificado do Fato 2 para \(B = 3\).
3. `labels_needed` devolve o menor \(m\) com `certified_bound(...) <= target`, ou `None` quando o piso já está acima da meta.
4. Mais difícil: a hinge não é suave, então o `smooth_descent` não consegue minimizá-la. Minimize o risco hinge do mundo em \(\|\mathbf w\| \le B\) mesmo assim. No passo \(t\), ande contra uma inclinação (para uma parcela com score com sinal abaixo de 1, use \(-y\mathbf x\), senão \(\mathbf 0\)) com passo \(B/(R\sqrt t)\), e reescale \(\mathbf w\) de volta para a bola sempre que \(\|\mathbf w\| > B\). Guarde o melhor ponto visto. 3.000 passos bastam: você deve chegar a 0,2238 em \(B = 1.5\) e a cerca de 0,1625 para \(B \ge 2.7\). Por que isso funciona vem mais adiante.
:::
