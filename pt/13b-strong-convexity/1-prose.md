# Convexidade forte e o tradeoff entre ajuste e estabilidade

## Sem precisar de simulador

A lição 13a terminou com um filtro que fica quieto no lugar e um certificado que deixou você até meio orgulhoso. Digamos que você assinou \(\lambda = 0.1\). Em 20.000 noites simuladas de vinte rótulos cada, a perda de treino dele foi 0,311 e a mudança na troca, 0,027, então o erro em produção deu 0,338. As duas promessas cumpridas.

Aí a auditora leu o certificado e fez uma pergunta só. “De onde saíram as 20.000 noites?”

Do simulador, aquele programinha que joga as moedas da própria campanha. “Então o seu certificado é um fato sobre o simulador”, ela disse. “A campanha de verdade não entrega as moedas dela.”

Tudo bem, é só medir no e-mail de verdade! Cada troca custa uma mensagem rotulada nova e um retreino completo. O orçamento de rótulos acabou de subir para 2.000 por noite, e aí uma troca muda a perda em cerca de 0,00027 na média, mas de uma troca para outra isso varia cerca de 0,00045. Para saber essa média com um erro de um décimo dela, você precisaria de cerca de 280 trocas, ou seja, 280 rótulos a mais e 280 retreinos só para conferir o filtro. E a campanha do mês que vem teria moedas novas de qualquer jeito.

O bug é este: o conserto funciona, mas a sua única prova disso vem de um mundo que você inventou. A auditora só assina outra coisa: uma cota que valha **para qualquer distribuição**, calculada com coisas que você tem de verdade, como \(\lambda\), a quantidade de rótulos \(m\) e a perda de treino que você vê toda noite.

Para isso você tem que *provar* que a penalidade deixa o aprendiz (o programa que aprende com os exemplos) estável, chegue o e-mail que chegar. **Como alguém pode saber quanto uma mensagem mexe num filtro sem conhecer as mensagens?**

Você traz uma coisa da lição 13a, e ela já faz metade do serviço. Na média, o erro de um filtro em mensagens novas é a perda de treino dele mais a **mudança na troca**, que é quanto a mais ele paga numa mensagem depois que você tira essa mensagem, põe outra no lugar e retreina. A perda de treino você enxerga, então só falta um teto para a mudança.

::: fold Esqueceu alguma coisa da lição 13a? A caixa de ferramentas está aqui
- **O mundo da campanha.** Cinco palavras quase gêmeas; uma mensagem é \(\mathbf x \in \mathbb R^5\) com \(x_j = f + e_j\), em que o sinal \(f\), compartilhado por todas, é \(\pm 0.4\) e aponta para o lado certo em 80% das vezes, e cada ruído particular (o *jitter*) \(e_j\) é \(\pm 0.04\). Toda mensagem tem \(\|\mathbf x\| \le 0.984\), e o melhor vetor de pesos, 0,2994 em cada palavra, tem erro em produção de 0,320.
- **O mundo de uma palavra.** A mesma campanha só com a palavra “free”: \(x = 0.4\,y\) com probabilidade 0,8 e \(-0.4\,y\) no resto das vezes, com risco verdadeiro \(L_{\mathcal D}(w) = \tfrac12(0.16 w^2 - 0.48 w + 1)\).
- **A meia perda quadrática.** \(\ell(\mathbf w, z) = \tfrac12(\langle \mathbf w, \mathbf x \rangle - y)^2\) para um exemplo \(z = (\mathbf x, y)\).
- **Os dois riscos.** \(L_S(\mathbf w)\), o risco empírico ou perda de treino, é a perda média na sequência de treino \(S = (z_1, \dots, z_m)\). \(L_{\mathcal D}(\mathbf w)\), o risco verdadeiro, é a perda média na distribuição \(\mathcal D\). O risco verdadeiro do filtro da noite é o **erro em produção** dele.
- **O aprendiz regularizado.** \(f_S(\mathbf w) = L_S(\mathbf w) + \lambda\|\mathbf w\|^2\) com \(\lambda > 0\), e a regra da RLM devolve \(A(S) = \operatorname{argmin}_{\mathbf w} f_S(\mathbf w)\), o ponto em que \(f_S\) é menor. Com a meia perda quadrática, isso é a **regressão ridge**, e os pesos dela resolvem \((2\lambda m I + A)\mathbf w = \mathbf b\), com \(A = \sum_i \mathbf x_i \mathbf x_i^\top\) e \(\mathbf b = \sum_i y_i \mathbf x_i\). (A matriz \(A\) e o aprendiz \(A(S)\) dividem a mesma letra, mas o aprendiz sempre anda com o argumento.)
- **A sequência com troca.** \(S^{(i)}\) é \(S\) com o \(i\)-ésimo exemplo, \(z_i\), trocado por um exemplo novo \(z' \sim \mathcal D\), sorteado de forma independente de \(S\). A **mudança na troca** é \(\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)\).
- **Estabilidade.** Um aprendiz é **estável na troca de um, em média, com taxa \(\varepsilon(m)\)** quando, para toda distribuição, a mudança esperada na troca é no máximo \(\varepsilon(m)\), um número que nunca cresce quando \(m\) cresce.

E a identidade que amarra tudo, o teorema de que **regras estáveis não fazem overfitting**. Para todo aprendiz \(A\) e toda distribuição \(\mathcal D\), com \(S \sim \mathcal D^m\), \(z' \sim \mathcal D\) e \(i\) uniforme em \([m] = \{1, \dots, m\}\), todos independentes:

::: formula
\[ \part{gap}{\mathbb E_{S}} \big[ \part{true}{L_{\mathcal D}(A(S))} - \part{train}{L_S(A(S))} \big] = \part{avg}{\mathbb E_{S, z', i}} \big[ \part{without}{\ell(A(S^{(i)}), z_i)} - \part{with}{\ell(A(S), z_i)} \big] \]

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    return .4 * y * rng.choice((1, 1, 1, 1, -1)), y

loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
L_D = lambda w: (.16 * w * w - .48 * w + 1) / 2
A = lambda S: sum(x * y for x, y in S) / (.16 * len(S))
rng, m, N, gap, swap = random.Random(1), 5, 200_000, 0, 0
for _ in range(N):
    S, z = [draw(rng) for _ in range(m)], draw(rng)
    i = rng.randrange(m)
    w, w_i = A(S), A(S[:i] + [z] + S[i + 1:])
    <<gap|gap += <<true|L_D(w)>> - <<train|sum(loss(w, s) for s in S) / m>>>>
    <<avg|swap += <<without|loss(w_i, S[i])>> - <<with|loss(w, S[i])>>>>
print(round(gap / N, 3), round(swap / N, 3))
```

```text
0.128 0.128
```

- true: O risco verdadeiro do peso treinado, a perda dele em mensagens novas.
  Here: o ERM no mundo de uma palavra, treinado em cinco mensagens.
- train: A perda média dele nas próprias cinco mensagens.
  Here: menor, na média, porque ele se ajustou a elas.
- gap: O quanto o aprendiz parece bom demais na própria sequência de treino, na média das sequências.
  Here: 0,128.
- without: O que o aprendiz que nunca viu \(z_i\) paga nela.
  Here: treinado com a mensagem nova no lugar dela.
- with: O que o aprendiz que treinou com \(z_i\) paga nela.
  Here: a mesma mensagem, agora com o primeiro aprendiz.
- avg: A subtração dos dois, na média das sequências, dos exemplos novos e das posições.
  Here: 0,128 de novo.
- all: **A diferença de overfitting esperada é igual à mudança esperada na troca.**
  Here: duas contas diferentes, um número só.
:::
:::

## Duas tigelas, uma mensagem de diferença

Comece com um mundo que cabe na mão: uma palavra, um peso, três mensagens. As mensagens são \((0.4, +1)\), \((-0.4, -1)\) e \((0.4, -1)\), uma com cara de spam que um usuário marcou como ok. O preço é \(\lambda = 0.05\).

A perda de treino mais o preço é uma tigela em \(w\), e a ridge fica no fundo, \(u = 0.5128\). Aí o usuário muda de opinião sobre aquela terceira mensagem: era spam, sim. Isso é uma troca. Sai uma tigela nova, e o fundo dela fica em \(v = 1.5385\).

::: guess
O peso triplicou. O que impede uma mensagem de jogar o peso para 100?

- O preço mantém o peso pequeno, e peso pequeno não vai longe: Ele segura mesmo o \(w\) abaixo de 3,2 aqui. Só que esse limite seria o mesmo com três mensagens ou três milhões, e no meio de milhões uma mensagem devia contar menos.
+ O preço faz a tigela se curvar, então sair do fundo dela custa alguma coisa: Isso. Guarde essa ideia.
- A mensagem nova é quase a antiga: Essa, não. O rótulo trocou, e mais diferente que isso é difícil.

---

É a **curvatura**. Um preço de \(\lambda w^2\) garante que a tigela sobe pelo menos \(\lambda (v - u)^2\) quando você anda do fundo \(u\) até qualquer outro ponto \(v\). E uma mensagem só consegue mudar a tigela até certo ponto. Ponha as duas coisas lado a lado, e \(v\) não tem como ficar longe.
:::

Estas são as duas tigelas. Veja o que acontece quando você anda de \(u\) até \(v\).

[[diagram:two-bowls]]

Em três linhas dá para dizer o argumento inteiro:

1. Na tigela antiga, andar de \(u\) até \(v\) sobe pelo menos \(\lambda(v - u)^2 = 0.053\). Esse é o piso, e ele é seu, porque foi você quem escolheu \(\lambda\).
2. Na tigela antiga, a subida acaba sendo 0,137. Na tigela nova, a mesma caminhada desce, porque \(v\) é o fundo dela.
3. Agora subtraia uma caminhada da outra. O preço e as duas mensagens que as duas tigelas têm em comum aparecem nas duas, então se cancelam. O que sobra é quanto \(v\) vai pior que \(u\) na terceira mensagem antiga, mais quanto \(u\) vai pior que \(v\) na nova, cada parcela dividida por 3: \(0.193 + 0.081 = 0.274\).

Ou seja, \(0.053 \le 0.137 \le 0.274\): piso, subida e subida mais descida. Um pulo grande obrigaria a uma subida grande, e uma mensagem só não tem como pagar por ela. (A subida e a descida aqui são iguais porque estas duas tigelas por acaso têm o mesmo formato, mas o argumento nunca precisa disso.)

Para isso virar uma prova para toda distribuição, falta garantir que o piso esteja sempre lá e achar um limite para o que uma mensagem consegue fazer.

::: /guess

## Uma tigela com inclinação mínima

Primeiro, o piso. A lição 12a chamou uma função de convexa quando o gráfico dela fica abaixo de toda corda, que é o segmento reto entre dois pontos do gráfico. Ser convexa ainda permite um trecho plano, em que o gráfico corre colado na corda, e foi num vale desses que o ERM escorregou.

Olhe a parabolazinha \(0.05\,w^2\). Entre \(w = 0\) e \(w = 1\), o meio da corda está na altura 0,025, e a parábola ali está em 0,0125. Ela faz uma **barriga** de 0,0125 abaixo da corda. Faça a corda duas vezes mais larga, de \(-1\) a 1, e a barriga é 0,05, quatro vezes maior. “Fortemente” quer dizer isto: a barriga é pelo menos um múltiplo fixo da largura ao quadrado.

Agora uma com um bico, \(f(w) = 0.25\,w^2 + |w - 1|\), uma parábola mais uma quina. Ela é 0,5-fortemente convexa (o lema aí embaixo diz por quê). No meio da corda de \(-2\) a 3, a barriga tem que ser de pelo menos 1,5625, e ela é de 3,5625.

[[diagram:strong-convexity]]

**Definição (função fortemente convexa).** Tome \(\sigma \ge 0\). A gente diz que \(f\) é **\(\sigma\)-fortemente convexa** quando toda corda passa acima do gráfico a uma distância de pelo menos o que aparece na fórmula, quaisquer que sejam as duas pontas \(\mathbf w, \mathbf u\) escolhidas e a fração \(\alpha \in (0, 1)\) do caminho em que você parar:

::: formula
\[ \begin{aligned} \part{left}{f(\part{point}{\alpha \mathbf w + (1 - \alpha)\mathbf u})} &\le \part{chord}{\alpha f(\mathbf w) + (1 - \alpha) f(\mathbf u)} \\ &\quad - \part{margin}{\frac{\sigma}{2}\,\alpha(1 - \alpha)\,\|\mathbf w - \mathbf u\|^2}. \end{aligned} \]

```python
f = lambda w: 0.05 * w * w
w, u, a, sigma = 1, 0, 0.5, 0.1
<<point|p = a * w + (1 - a) * u>>
<<left|left = f(p)>>
<<chord|chord = a * f(w) + (1 - a) * f(u)>>
<<margin|margin = sigma / 2 * a * (1 - a) * (w - u) ** 2>>
print(round(left, 4), round(chord - margin, 4))
```

```text
0.0125 0.0125
```

- point: Um ponto do segmento de \(\mathbf u\) até \(\mathbf w\), a uma fração \(\alpha\) do caminho. O \(\alpha\) fica estritamente entre 0 e 1.
  Here: na metade, em 0,5.
- left: A altura da função ali.
  Here: 0,0125.
- chord: A altura da reta entre as duas pontas do gráfico, no mesmo lugar.
  Here: 0,025.
- margin: A barriga que você exige. Ela vai a zero nas pontas, é maior no meio e cresce com o quadrado da distância.
  Here: \(0.05 \cdot 0.25 \cdot 1 = 0.0125\).
- all: **O gráfico fica abaixo de cada corda dele por pelo menos um múltiplo fixo do comprimento da corda ao quadrado.**
  Here: os dois lados são 0,0125, então a parábola cumpre a exigência na medida exata.
:::

Toda função convexa é \(0\)-fortemente convexa, então isto é convexidade com uma exigência a mais. A gente escreve \(\sigma\) para a força e deixa \(\lambda\) para o preço.

Três fatos transformam isso no seu piso.

**Lema (convexidade forte).**

1. O preço faz barriga sozinho: \(\lambda \|\mathbf w\|^2\) é \(2\lambda\)-fortemente convexo.
2. Somar uma função convexa não tira a barriga: se \(f\) é \(\sigma\)-fortemente convexa e \(g\) é convexa, então \(f + g\) continua \(\sigma\)-fortemente convexa.
3. A partir de um ponto mais baixo \(\mathbf u\) de uma \(f\) \(\sigma\)-fortemente convexa, subir até um \(\mathbf w\) qualquer custa pelo menos uma parábola:
\[ f(\mathbf w) - f(\mathbf u) \ge \frac{\sigma}{2}\|\mathbf w - \mathbf u\|^2. \]
Tip: Afaste-se do ponto mais baixo em qualquer direção, e a função sobe pelo menos tão depressa quanto uma tigela.
Formal: Para uma \(f\) \(\sigma\)-fortemente convexa com minimizador \(\mathbf u\).

O terceiro é o seu piso: **a partir do ponto mais baixo, uma função fortemente convexa sobe pelo menos como \(\frac\sigma2\|\mathbf w - \mathbf u\|^2\).**

A ideia por trás do 3 é curta. Puxe uma corda do fundo até qualquer lugar. Logo depois do fundo, o gráfico não pode estar mais baixo que o fundo, mas tem que ficar uma folga abaixo da corda, então a corda precisa subir íngreme o bastante para deixar esse espaço. Não entra inclinação nem derivada nenhuma, então quina não atrapalha, e isso é importante para as perdas hinge e absoluta.

::: fold Provas das três partes, com uma conferida numa quina
*Prova do 1.* Abra o quadrado da norma de uma mistura. Com \(\mathbf p = \alpha \mathbf w + (1 - \alpha)\mathbf u\),

\[ \|\mathbf p\|^2 = \alpha^2\|\mathbf w\|^2 + 2\alpha(1 - \alpha)\langle \mathbf w, \mathbf u \rangle + (1 - \alpha)^2\|\mathbf u\|^2. \]
Tip: O quadrado do comprimento da mistura, multiplicado do jeito que você abriria \((a + b)^2\).

Agora calcule \(\alpha\|\mathbf w\|^2 + (1 - \alpha)\|\mathbf u\|^2 - \|\mathbf p\|^2\). O coeficiente de \(\|\mathbf w\|^2\) é \(\alpha - \alpha^2 = \alpha(1 - \alpha)\), o de \(\|\mathbf u\|^2\) é \((1 - \alpha) - (1 - \alpha)^2 = \alpha(1 - \alpha)\), e o termo cruzado é \(-2\alpha(1 - \alpha)\langle \mathbf w, \mathbf u \rangle\). Juntando,

\[ \begin{aligned} &\alpha\|\mathbf w\|^2 + (1 - \alpha)\|\mathbf u\|^2 - \|\mathbf p\|^2 \\ &\quad = \alpha(1 - \alpha)\left(\|\mathbf w\|^2 - 2\langle \mathbf w, \mathbf u \rangle + \|\mathbf u\|^2\right) \\ &\quad = \alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2. \end{aligned} \]
Tip: Misturar os dois quadrados de comprimento dá mais que o quadrado do comprimento do ponto misturado, e a sobra depende exatamente da distância entre os dois pontos e de onde você para entre eles.

Multiplique por \(\lambda\): a corda de \(\lambda\|\cdot\|^2\) passa acima da função exatamente por \(\lambda\,\alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2 = \frac{2\lambda}{2}\alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2\). A definição vale com \(\sigma = 2\lambda\), com igualdade.

*Prova do 2.* Escreva a desigualdade da convexidade forte para \(f\) e a da convexidade para \(g\) nos mesmos \(\mathbf w, \mathbf u, \alpha\), e some as duas. Os lados direitos somam \(\alpha(f + g)(\mathbf w) + (1 - \alpha)(f + g)(\mathbf u) - \frac\sigma2\alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2\), porque \(g\) não traz termo de folga.

*Prova do 3.* Escreva a definição com a mistura \(\mathbf u + \alpha(\mathbf w - \mathbf u) = \alpha\mathbf w + (1 - \alpha)\mathbf u\), subtraia \(f(\mathbf u)\) dos dois lados e divida por \(\alpha > 0\):

\[ \frac{f(\mathbf u + \alpha(\mathbf w - \mathbf u)) - f(\mathbf u)}{\alpha} \le f(\mathbf w) - f(\mathbf u) - \frac{\sigma}{2}(1 - \alpha)\|\mathbf w - \mathbf u\|^2. \]
Tip: Ande uma fração do caminho do fundo em direção a \(\mathbf w\): a subida, dividida por essa fração, é no máximo a subida da viagem inteira menos a barriga.
Formal: A definição de convexidade forte, com \(f(\mathbf u)\) subtraído e os dois lados divididos por \(\alpha > 0\).

(Os termos com \(f(\mathbf u)\): \(\alpha f(\mathbf w) + (1 - \alpha)f(\mathbf u) - f(\mathbf u) = \alpha(f(\mathbf w) - f(\mathbf u))\).) Como \(\mathbf u\) é um minimizador, o numerador da esquerda é pelo menos 0, então o lado esquerdo é pelo menos 0. Portanto, \(f(\mathbf w) - f(\mathbf u) \ge \frac\sigma2(1 - \alpha)\|\mathbf w - \mathbf u\|^2\) para todo \(\alpha \in (0, 1)\). Faça \(\alpha \to 0\). \(\blacksquare\)

A mesma prova funciona quando \(\mathbf u\) é um minimizador num conjunto convexo, como uma bola, e \(\mathbf w\) está nesse conjunto: o segmento nunca sai dele.

**Conferir a parte 1 na máquina.** Em pontos sorteados de \(\mathbb R^4\), a corda de \(\lambda\|\cdot\|^2\) fica acima da função exatamente pela folga.

```python
import random

rng, lam = random.Random(0), 0.3
f = lambda w: lam * sum(v * v for v in w)
sq = lambda w, u: sum((p - q) ** 2 for p, q in zip(w, u))
for _ in range(3):
    w = [rng.uniform(-5, 5) for _ in range(4)]
    u = [rng.uniform(-5, 5) for _ in range(4)]
    a = rng.random()
    mix = [a * p + (1 - a) * q for p, q in zip(w, u)]
    chord = a * f(w) + (1 - a) * f(u)
    dip = (2 * lam / 2) * a * (1 - a) * sq(w, u)
    print(round(chord - f(mix), 6), round(dip, 6))
```

Ele imprime `2.765292 2.765292`, `0.290599 0.290599` e `3.51921 3.51921`: deu igual em todas as vezes.

**Agora a parte 3 numa quina.** A função \(f(w) = 0.25\,w^2 + |w - 1|\) é uma função \(0.5\)-fortemente convexa mais uma convexa, então é \(0.5\)-fortemente convexa, e a parte 3 promete \(f(w) - f(u) \ge 0.25\,(w - u)^2\) em volta do minimizador \(u\), mesmo sem ter derivada em \(w = 1\). Em \(w = 3\), por exemplo, ela sobe \(4.25 - 0.25 = 4\), quando o piso só pede 1.

```python
lam = 0.25
f = lambda w: lam * w * w + abs(w - 1)
grid = [i / 100 for i in range(-1000, 1001)]
u = min(grid, key=f)
ratios = [(f(w) - f(u)) / (w - u) ** 2 for w in grid if w != u]
print(u, round(min(ratios), 4))
```

Ele imprime `1.0 0.2955`. O minimizador cai bem em cima da quina, e na grade inteira a subida nunca é menor que 0,2955 vezes o quadrado da distância, acima dos 0,25 prometidos.
:::

Agora é só aplicar. Se toda perda \(\ell(\cdot, z)\) é convexa, a média delas, \(L_S\), é convexa, então, pelas partes 1 e 2, o objetivo \(f_S = L_S + \lambda\|\cdot\|^2\) é **\(2\lambda\)-fortemente convexo**, sejam quais forem os dados. Pela parte 3, para todo \(\mathbf v\),

\[ f_S(\mathbf v) - f_S(A(S)) \ge \lambda \|\mathbf v - A(S)\|^2. \]
Tip: Qualquer outro peso custa mais que o vencedor, pelo menos \(\lambda\) vezes o quadrado da distância até ele.
Formal: \(f_S\) é \(2\lambda\)-fortemente convexo e \(A(S)\) é o minimizador dele.

Aí está o seu piso, \(\lambda\) vezes o quadrado da distância. A lição 13a mostrou isso para a ridge, e agora vale para toda perda convexa.

::: fold Por que o minimizador existe e é um só
*No máximo um.* Se \(\mathbf u\) e \(\mathbf u'\) minimizam \(f_S\), a parte 3 dá \(0 = f_S(\mathbf u') - f_S(\mathbf u) \ge \lambda\|\mathbf u' - \mathbf u\|^2\), então \(\mathbf u' = \mathbf u\). Logo, \(A(S)\) fica bem definido, desde que exista um minimizador.

*Pelo menos um.* As perdas não são negativas, então \(f_S(\mathbf w) \ge \lambda\|\mathbf w\|^2\), e \(f_S(\mathbf 0) = L_S(\mathbf 0)\). Todo \(\mathbf w\) com \(\lambda\|\mathbf w\|^2 > L_S(\mathbf 0)\) é pior que o \(\mathbf 0\), então dá para procurar só na bola fechada \(\|\mathbf w\|^2 \le L_S(\mathbf 0)/\lambda\). Uma função convexa em \(\mathbb R^d\) é contínua, e uma função contínua num conjunto fechado e limitado atinge o mínimo.
:::

## Até onde uma mensagem consegue empurrar

Segunda coisa: o que uma mensagem consegue fazer. Você viu com três mensagens, e o argumento não quer saber se eram três. Pegue um \(S\) qualquer, um \(z'\) novo qualquer, uma posição \(i\) qualquer, com perdas convexas. Seja \(u = A(S)\) e \(v = A(S^{(i)})\). Suba de \(u\) até \(v\) no objetivo antigo, repare que a mesma caminhada desce no novo, e só sobra o par trocado, dividido por \(m\):

::: formula
\[ \begin{aligned} \part{floor}{\lambda \|A(S^{(i)}) - A(S)\|^2} &\le \part{old}{\frac{\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)}{m}} \\ &\quad + \part{new}{\frac{\ell(A(S), z') - \ell(A(S^{(i)}), z')}{m}}. \end{aligned} \]

```python
S, lam, z_new, i = [(.4, 1), (-.4, -1), (.4, -1)], .05, (.4, 1), 2
loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
def A(S):
    a, b = sum(x * x for x, _ in S), sum(x * y for x, y in S)
    return b / (a + 2 * lam * len(S))
S_i = S[:i] + [z_new] + S[i + 1:]
w, v, z_i, m = A(S), A(S_i), S[i], len(S)
<<floor|floor = lam * (v - w) ** 2>>
<<old|old = (loss(v, z_i) - loss(w, z_i)) / m>>
<<new|new = (loss(w, z_new) - loss(v, z_new)) / m>>
print(round(w, 4), round(v, 4))
print(round(floor, 4), round(old + new, 4))
```

```text
0.5128 1.5385
0.0526 0.2735
```

- floor: \(\lambda\) vezes o quadrado da distância entre as duas saídas, que é a subida que você tem garantida.
  Here: \(0.05 \cdot (1.5385 - 0.5128)^2 \approx 0.0526\).
- old: A mudança na troca em \(z_i\), dividida por \(m\): quanto os pesos novos vão pior na mensagem que saiu.
  Here: \(0.5786 / 3\).
- new: A mesma história de trás para a frente, na mensagem que chegou: os pesos antigos nunca treinaram em \(z'\) e pagam mais nela.
  Here: \(0.2419 / 3\).
- all: **\(\lambda\) vezes o quadrado do deslocamento é no máximo o quanto as duas mensagens trocadas discordam, dividido por \(m\).**
  Here: \(0.0526 \le 0.2735\), com sobra.
:::

A gente vai chamar isso de **desigualdade de estabilidade**. Releia o lado direito: nenhuma distribuição à vista, só duas mensagens e \(m\).

::: fold A desigualdade de estabilidade em quatro passos, e 10.000 trocas ao acaso
Fixe \(S\), \(z'\) e \(i\), suponha que toda perda \(\ell(\cdot, z)\) é convexa e seja \(A(S) = \operatorname{argmin}_{\mathbf w} f_S(\mathbf w)\).

*Prova.*
::: steps
**O piso.** Para todo \(\mathbf v\): \(f_S(\mathbf v) - f_S(A(S)) \ge \lambda \|\mathbf v - A(S)\|^2\).
Why: \(f_S\) é \(2\lambda\)-fortemente convexo e \(A(S)\) minimiza \(f_S\), então isso é a parte 3 do lema com \(\sigma = 2\lambda\).
**Dois objetivos, um exemplo de diferença.** Para todo \(\mathbf w\): \(L_S(\mathbf w) = L_{S^{(i)}}(\mathbf w) + \frac{\ell(\mathbf w, z_i) - \ell(\mathbf w, z')}{m}\).
Why: os dois riscos empíricos têm \(m - 1\) termos em comum. Onde \(S\) tem \(\ell(\cdot, z_i)/m\), \(S^{(i)}\) tem \(\ell(\cdot, z')/m\).
**Subtraia em dois pontos.** \(f_S(\mathbf v) - f_S(\mathbf u) = f_{S^{(i)}}(\mathbf v) - f_{S^{(i)}}(\mathbf u) + \frac{\ell(\mathbf v, z_i) - \ell(\mathbf u, z_i)}{m} + \frac{\ell(\mathbf u, z') - \ell(\mathbf v, z')}{m}\).
Why: use a linha de cima em \(\mathbf v\) e em \(\mathbf u\), some a mesma penalidade dos dois lados e subtraia.
**Escolha os dois fundos.** Tome \(\mathbf v = A(S^{(i)})\) e \(\mathbf u = A(S)\), jogue fora \(f_{S^{(i)}}(\mathbf v) - f_{S^{(i)}}(\mathbf u)\) e limite o lado esquerdo por baixo com o piso. \(\blacksquare\)
Why: \(\mathbf v\) minimiza \(f_{S^{(i)}}\), então a parcela jogada fora é no máximo 0.
:::

Agora teste em trocas ao acaso. No mundo de uma palavra, a ridge é \(w = \sum_i x_i y_i / ((0.16 + 2\lambda)m)\). O programa imprime a menor e a maior sobra, o lado direito menos o esquerdo.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    return .4 * y * rng.choice((1, 1, 1, 1, -1)), y

loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
lam, m, rng, slack = 0.05, 10, random.Random(2), []
A = lambda S: sum(x * y for x, y in S) / ((.16 + 2 * lam) * m)
for _ in range(10_000):
    S = [draw(rng) for _ in range(m + 1)]
    z, i = S.pop(), rng.randrange(m)
    u, v = A(S), A(S[:i] + [z] + S[i + 1:])
    d_i = loss(v, S[i]) - loss(u, S[i])
    d_z = loss(u, z) - loss(v, z)
    slack.append((d_i + d_z) / m - lam * (v - u) ** 2)
print(round(min(slack), 6), round(max(slack), 4))
```

Ele imprime `0.0 0.0199`. Nunca fica negativa. O 0 vem das trocas em que \(z'\) dá o mesmo produto \(xy\) que \(z_i\): aí as duas perdas são a mesma função, e nada se mexe.
:::

Agora é a sua vez de empurrar um filtro. O laboratório treina a ridge em \(m\) mensagens da campanha, desta vez com cinco pesos, troca uma e retreina. Ele também calcula o limite que a desigualdade de estabilidade impõe para aquela troca, \(\sqrt{\text{lado direito}/\lambda}\). O limite usa os dois conjuntos de pesos, então aqui ele serve para conferir a desigualdade, mas não para prever a mudança.

[[lab]]

## Do empurrão à taxa de estabilidade

A desigualdade ainda tem os dois filtros do lado direito. Para sair um número que você saiba de antemão, é preciso dizer com que rapidez uma perda pode mudar. A lição 12a deu a você dois limites de velocidade, e cada um dá uma taxa.

Para ter números nesta parte, você precisa de mais um mundo pequeno. Não as três mensagens de cima, que eram um punhado fixo, e sim um fluxo inteiro: e-mail em que a única palavra é “free”, spam ou ok por uma moeda honesta, e o número da palavra aponta para o lado certo 8 vezes em 10 (\(x = 0.4\,y\), senão \(x = -0.4\,y\)). É o **mundo de uma palavra** da lição 13a.

### Quando a perda tem limite de velocidade

Uma perda é **\(\rho\)-Lipschitz** quando mover os pesos por uma distância \(\Delta\) muda a perda em no máximo \(\rho\Delta\). A hinge e a perda absoluta são assim, em mensagens de comprimento no máximo \(\rho\).

Chame o deslocamento de \(\Delta = \|A(S^{(i)}) - A(S)\|\). Cada uma das duas parcelas da direita é no máximo \(\rho\Delta\), então \(\lambda\Delta^2 \le 2\rho\Delta/m\). Um lado cresce com \(\Delta^2\), o outro só com \(\Delta\), e o quadrado ganha, a não ser que \(\Delta\) seja pequeno:

\[ \Delta \le \frac{2\rho}{\lambda m}. \]
Tip: Trocar uma mensagem consegue mover os pesos só até certo ponto, e um preço mais alto ou mais mensagens encurtam essa distância.
Formal: Para perdas convexas e \(\rho\)-Lipschitz, com \(\Delta = \|A(S^{(i)}) - A(S)\|\).

A mudança na perda é no máximo \(\rho\) vezes isso, então, **para perdas convexas e \(\rho\)-Lipschitz, o aprendiz é estável com taxa \(2\rho^2/(\lambda m)\)**. Traduzindo: dobre os rótulos, e o teto cai pela metade. No mundo de uma palavra com a perda absoluta, \(\rho = 0.4\); com \(\lambda = 0.05\) e \(m = 20\), o teto é 0,32.

::: fold A taxa de Lipschitz como enunciado, a prova dela e 2.000 trocas de verdade
**Corolário (taxa de Lipschitz).** Tome perdas \(\ell(\cdot, z)\) todas convexas e \(\rho\)-Lipschitz, e cobre \(\lambda\|\mathbf w\|^2\) com \(\lambda > 0\). Então trocar um de \(m\) exemplos custa ao aprendiz da RLM no máximo \(2\rho^2/(\lambda m)\) na média, em qualquer distribuição. Essa é a taxa de estabilidade na troca de um, em média, e, portanto, também um teto para a diferença de overfitting esperada:

::: formula
\[ \part{gap}{\mathbb E_{S \sim \mathcal D^m}\left[ L_{\mathcal D}(A(S)) - L_S(A(S)) \right]} \le \frac{\part{steep}{2\rho^2}}{\part{price}{\lambda}\, \part{data}{m}}. \]

```python
<<steep|rho = 0.4>>
<<price|lam = 0.05>>
<<data|m = 20>>
print(round(2 * rho / (lam * m), 2))
<<gap|print(round(<<steep|2 * rho ** 2>> / (<<price|lam>> * <<data|m>>), 2))>>
```

```text
0.8
0.32
```

- steep: Uma perda mais íngreme pesa mais, e ao quadrado: uma vez pelo deslocamento e outra pela perda.
  Here: a perda absoluta no mundo de uma palavra, \(\rho = 0.4\).
- price: Um preço mais alto quer dizer uma tigela mais íngreme e menos deslocamento.
  Here: \(\lambda = 0.05\).
- data: Uma mensagem no meio de mais mensagens conta menos.
  Here: \(m = 20\), então \(\Delta \le 0.8\).
- gap: A diferença de overfitting, na média das sequências de treino.
  Here: no máximo 0,32.
- all: **Com uma perda convexa e \(\rho\)-Lipschitz, o aprendiz regularizado faz, na média, no máximo \(2\rho^2/(\lambda m)\) de overfitting.**
  Here: 0,32, em qualquer distribuição com \(|x| \le 0.4\).
:::

*Prova.* Como as perdas são Lipschitz,

\[ \ell(A(S^{(i)}), z_i) - \ell(A(S), z_i) \le \rho\,\Delta, \qquad \ell(A(S), z') - \ell(A(S^{(i)}), z') \le \rho\,\Delta. \]
Tip: A perda tem um limite de velocidade, então mover os pesos por \(\Delta\) muda a perda em qualquer uma das duas mensagens trocadas em no máximo \(\rho\) vezes \(\Delta\).

Então a desigualdade de estabilidade dá \(\lambda\Delta^2 \le 2\rho\Delta/m\). Se \(\Delta = 0\), não há o que provar. Senão, divida por \(\lambda\Delta\) e sai \(\Delta \le 2\rho/(\lambda m)\). Ponha isso de volta na primeira cota:

\[ \ell(A(S^{(i)}), z_i) - \ell(A(S), z_i) \le \rho\,\Delta \le \frac{2\rho^2}{\lambda m}. \]
Tip: Agora que a distância que os pesos andam tem um limite, a alta da perda na mensagem que saiu também tem.

Isso vale para todo \(S\), \(z'\) e \(i\), então vale em esperança. O teorema de que regras estáveis não fazem overfitting transforma isso na cota da diferença. \(\blacksquare\)

A perda absoluta \(|wx - y|\) tem uma quina, então não existe fórmula para o minimizador. Uma busca ternária acha: ela funciona em qualquer função de uma variável que só tenha um vale.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    return .4 * y * rng.choice((1, 1, 1, 1, -1)), y

loss = lambda w, z: abs(w * z[0] - z[1])
rho, lam, m, rng, gaps = .4, .05, 20, random.Random(3), []
def rlm(S, lo=-20.0, hi=20.0):
    F = lambda w: lam * w * w + sum(loss(w, z) for z in S) / m
    for _ in range(100):
        a, b = lo + (hi - lo) / 3, hi - (hi - lo) / 3
        lo, hi = (lo, b) if F(a) <= F(b) else (a, hi)
    return lo
for _ in range(2000):
    S = [draw(rng) for _ in range(m + 1)]
    z, i = S.pop(), rng.randrange(m)
    w, w_i = rlm(S), rlm(S[:i] + [z] + S[i + 1:])
    gaps.append(loss(w_i, S[i]) - loss(w, S[i]))
print(round(sum(gaps) / 2000, 4), round(max(gaps), 4),
      round(2 * rho ** 2 / (lam * m), 4))
```

Ele imprime `0.0305 0.16 0.32`. A mudança média é 0,0305, e até a pior troca em 2.000, 0,16, fica abaixo de 0,32, como tem que ficar: a prova vale troca por troca.
:::

### Quando a inclinação tem limite de velocidade

O filtro da sua campanha paga a meia perda quadrática, e essa não tem limite de velocidade: quanto mais longe o score erra, mais íngreme ela fica. O que ela tem é \(\beta\)-**suavidade**, um limite \(\beta\) para a rapidez com que a *inclinação* muda. Nessa perda, \(\beta\) é só o quadrado do comprimento da mensagem, e uma mensagem da campanha tem no máximo \(5 \cdot 0.44^2 = 0.968\).

Uma perda suave que nunca fica abaixo de zero é quase plana onde é pequena. E tem que ser: uma inclinação forte bem ao lado do zero levaria a perda para baixo dele. Então, se os dois filtros se ajustam bem às próprias mensagens, as perdas trocadas não têm como mudar muito, e a mudança sai como uma **fração da perda de treino**.

Tem um porém: a perda de uma mensagem sozinha também se curva para cima, até \(\beta\), e pesa \(1/m\) na média. O seu preço tem que curvar mais que isso: \(\lambda \ge 2\beta/m\).

E aqui está a segunda taxa. **Para perdas convexas, nunca negativas e \(\beta\)-suaves, com \(\lambda \ge 2\beta/m\), a mudança esperada na troca é no máximo \(\frac{24\beta}{\lambda m}\) vezes a perda de treino esperada**, que é a perda de treino da resposta do próprio aprendiz, na média das sequências de treino. A prova é a mais difícil, então ficou guardada nos blocos dobrados.

Uma fração da perda de treino ainda não é um número único para *toda* distribuição, porque essa perda poderia ser enorme. É aqui que a promessa extra da lição 12b faz o serviço dela: **os pesos todos zero nunca custam mais que 1, em exemplo nenhum.** A ridge vai no mínimo tão bem quanto o zero no próprio objetivo, então a perda de treino dela é no máximo 1, e a taxa é no máximo \(24\beta/(\lambda m)\) em qualquer distribuição. De modo mais geral, se \(\ell(\mathbf 0, z) \le C\) para todo \(z\), a taxa é no máximo \(24\beta C/(\lambda m)\).

::: fold A taxa suave como enunciado, e a prova em quatro passos
**Corolário (taxa suave).** Agora seja toda perda convexa, nunca negativa e \(\beta\)-suave, e seja o preço alto o bastante, \(\lambda \ge 2\beta/m\). Então o aprendiz da RLM com preço \(\lambda\|\mathbf w\|^2\) tem uma mudança esperada na troca de no máximo uma fração da perda de treino esperada:

::: formula
\[ \part{change}{\mathbb E\left[ \ell(A(S^{(i)}), z_i) - \ell(A(S), z_i) \right]} \le \part{fraction}{\frac{24\beta}{\lambda m}}\,\part{fit}{\mathbb E_S\left[L_S(A(S))\right]}. \]

```python
from math import comb

beta, lam, m = 0.16, 0.05, 200
fit = 0
for k in range(m + 1):
    p = comb(m, k) * .8 ** k * .2 ** (m - k)
    w = .4 * (2 * k - m) / ((.16 + 2 * lam) * m)
    sq = k * (.4 * w - 1) ** 2 + (m - k) * (.4 * w + 1) ** 2
    <<fit|fit += p * sq / (2 * m)>>
<<fraction|fraction = 24 * beta / (lam * m)>>
<<change|print(round(fit, 4), round(fraction, 3), round(fraction * fit, 4))>>
```

```text
0.3453 0.384 0.1326
```

- fit: A **perda de treino esperada**: a perda da resposta do próprio aprendiz nas próprias mensagens, na média das sequências de treino.
  Here: o mundo de uma palavra, numa conta exata sobre quantas das 200 mensagens apontam para o lado certo: 0,3453.
- fraction: A fração dela que uma troca pode custar. Encolhe com \(\lambda\) e com \(m\), e cresce com \(\beta\).
  Here: \(24 \cdot 0.16 / 10 = 0.384\).
- change: A mudança esperada na troca.
  Here: no máximo 0,1326.
- all: **Com uma perda convexa, suave e não negativa, e preço suficiente, a mudança na troca é, na média, no máximo uma fração \(24\beta/(\lambda m)\) da perda de treino esperada.**
  Here: no máximo 38% dela.
:::

A lição 12a provou dois fatos sobre essas perdas.

- *O teto quadrático.* Se \(f\) é \(\beta\)-suave, então \(f(\mathbf v) \le f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle + \frac\beta2\|\mathbf v - \mathbf w\|^2\).
- *Autolimitação.* Se \(f\) é \(\beta\)-suave e não negativa, então \(\|\nabla f(\mathbf w)\|^2 \le 2\beta f(\mathbf w)\). (Faça \(\mathbf v = \mathbf w - \nabla f(\mathbf w)/\beta\) no teto e use \(f(\mathbf v) \ge 0\).) Onde a perda é pequena, o gradiente dela é pequeno.

Continue com \(\Delta = \|A(S^{(i)}) - A(S)\|\), e escreva \(a = \ell(A(S), z_i)\) e \(b = \ell(A(S^{(i)}), z')\) para a perda de cada saída no exemplo em que ela treinou.

*Prova.* **Passo 1: cada perda trocada muda pouco.** Aplique o teto a \(\ell(\cdot, z_i)\) em \(\mathbf w = A(S)\), depois Cauchy–Schwarz, depois a autolimitação:

\[ \ell(A(S^{(i)}), z_i) - a \le \langle \nabla\ell(A(S), z_i), A(S^{(i)}) - A(S) \rangle + \frac\beta2\Delta^2 \le \sqrt{2\beta a}\;\Delta + \frac\beta2\Delta^2. \]
Tip: A perda na mensagem retirada sobe no máximo uma parcela de inclinação mais uma parcela de tigela, e a de inclinação é pequena quando essa perda já era pequena.

O mesmo com os papéis de \(S\) e \(S^{(i)}\) trocados, para \(\ell(\cdot, z')\) em \(A(S^{(i)})\), dá

\[ \ell(A(S), z') - b \le \sqrt{2\beta b}\;\Delta + \frac\beta2\Delta^2. \]
Tip: A mesma cota vista do outro lado: quanto a mais os pesos antigos podem perder na mensagem nova em comparação com os pesos novos.

**Passo 2: o minimizador anda pouco.** Ponha as duas na desigualdade de estabilidade:

\[ \lambda\Delta^2 \le \frac{\sqrt{2\beta}\,(\sqrt a + \sqrt b)\,\Delta + \beta\Delta^2}{m}. \]
Tip: Andar custa ao aprendiz pelo menos \(\lambda\Delta^2\), e esse custo não pode passar do que as duas cotas de cima permitem, dividido por \(m\).
Formal: A desigualdade de estabilidade com as duas cotas do passo 1.

Se \(\Delta = 0\), a mudança é 0 e acabou. Senão, multiplique por \(m\), passe \(\beta\Delta^2\) para a esquerda e divida por \(\Delta\): \((\lambda m - \beta)\Delta \le \sqrt{2\beta}(\sqrt a + \sqrt b)\). A premissa \(\beta \le \lambda m/2\) dá \(\lambda m - \beta \ge \lambda m/2 > 0\), então

\[ \Delta \le \frac{2\sqrt{2\beta}}{\lambda m}\left(\sqrt a + \sqrt b\right) = \frac{\sqrt{8\beta}}{\lambda m}\left(\sqrt a + \sqrt b\right). \]
Tip: Isolando a distância: os pesos andam pouco quando as duas perdas de treino eram pequenas, ou quando um preço alto ou muitas mensagens seguram os pesos no lugar.
Formal: Precisa de \(\beta \le \lambda m / 2\).

**Passo 3: de volta ao passo 1.** Substitua o \(\Delta\) da primeira desigualdade do passo 1 por isso:

\[ \begin{aligned} &\ell(A(S^{(i)}), z_i) - a \\ &\quad \le \sqrt{2\beta a}\,\frac{\sqrt{8\beta}}{\lambda m}(\sqrt a + \sqrt b) + \frac\beta2\cdot\frac{8\beta}{(\lambda m)^2}(\sqrt a + \sqrt b)^2 \\ &\quad = \frac{4\beta}{\lambda m}\sqrt a(\sqrt a + \sqrt b) + \frac{4\beta^2}{(\lambda m)^2}(\sqrt a + \sqrt b)^2. \end{aligned} \]
Tip: Pondo esse limite do deslocamento de volta na primeira cota, a alta da perda fica escrita só com as duas perdas de treino, \(a\) e \(b\).

Três desigualdades pequenas arrumam a casa. Primeira, \(\sqrt a(\sqrt a + \sqrt b) \le (\sqrt a + \sqrt b)^2\), porque \(\sqrt b \ge 0\). Segunda, \(\beta/(\lambda m) \le 1/2\) pela premissa, então \(4\beta^2/(\lambda m)^2 \le 2\beta/(\lambda m)\). Com isso, o lado direito é no máximo \(\frac{6\beta}{\lambda m}(\sqrt a + \sqrt b)^2\). Terceira, \((p + q)^2 \le 2(p^2 + q^2)\), porque \(2(p^2 + q^2) - (p + q)^2 = (p - q)^2 \ge 0\). Com \(p = \sqrt a\), \(q = \sqrt b\),

\[ \ell(A(S^{(i)}), z_i) - \ell(A(S), z_i) \le \frac{12\beta}{\lambda m}\left(\ell(A(S), z_i) + \ell(A(S^{(i)}), z')\right). \]
Tip: A perda na mensagem retirada sobe no máximo as duas perdas de treino somadas, vezes um fator que encolhe quando o preço ou a quantidade de mensagens cresce.
Formal: Para perdas convexas, não negativas e \(\beta\)-suaves com \(\lambda \ge 2\beta/m\).

**Passo 4: tire as esperanças** em \(S, z', i\). O primeiro termo da direita tem média \(\mathbb E[L_S(A(S))]\), porque \(i\) é uniforme. O segundo também: \(S^{(i)}\) é, ela mesma, uma sequência i.i.d. de \(m\) exemplos cuja \(i\)-ésima entrada é \(z'\), então \(\ell(A(S^{(i)}), z')\) tem exatamente a mesma distribuição de \(\ell(A(S), z_i)\). O lado direito, portanto, tem média \(\frac{24\beta}{\lambda m}\mathbb E[L_S(A(S))]\). \(\blacksquare\)

*A observação sobre o \(C\).* Se \(\ell(\mathbf 0, z) \le C\) para todo \(z\), então, para todo \(S\), \(L_S(A(S)) \le L_S(A(S)) + \lambda\|A(S)\|^2 \le L_S(\mathbf 0) + \lambda\|\mathbf 0\|^2 \le C\), porque \(A(S)\) minimiza o objetivo regularizado.
:::

::: fold O seu filtro é suave? Confira, e veja como a cota é folgada
Na meia perda quadrática, \(\nabla_{\mathbf w}\ell = (\langle \mathbf w, \mathbf x \rangle - y)\,\mathbf x\), então \(\|\nabla\ell(\mathbf v) - \nabla\ell(\mathbf w)\| = |\langle \mathbf v - \mathbf w, \mathbf x \rangle|\,\|\mathbf x\| \le \|\mathbf x\|^2\|\mathbf v - \mathbf w\|\), por Cauchy–Schwarz. Logo, ela é \(\beta\)-suave com \(\beta = \|\mathbf x\|^2\), e no mundo da campanha \(\beta = 5 \cdot 0.44^2 = 0.968\) cobre todas as mensagens.

Aqui a autolimitação vale com igualdade. Como \(\|\nabla\ell\|^2 = (\langle \mathbf w, \mathbf x \rangle - y)^2\|\mathbf x\|^2 = 2\|\mathbf x\|^2\,\ell\), **o quadrado do gradiente é exatamente \(2\|\mathbf x\|^2\) vezes a perda**:

```python
w, x, y = [0.3] * 5, [0.44, 0.36, 0.44, 0.44, 0.36], 1
miss = sum(a * b for a, b in zip(w, x)) - y
beta = sum(v * v for v in x)
grad = [miss * v for v in x]
loss = miss ** 2 / 2
print(round(beta, 4), round(sum(g * g for g in grad), 4),
      round(2 * beta * loss, 4))
```

Ele imprime `0.84 0.1265 0.1265`.

E a cota ao lado da verdade, no mundo de uma palavra com a meia perda quadrática, em que \(\beta = 0.4^2 = 0.16\), com \(\lambda = 0.05\) e \(m = 200\) (a condição vale com folga, porque \(2\beta/m = 0.0016\)). Desta vez, por simulação:

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    return .4 * y * rng.choice((1, 1, 1, 1, -1)), y

loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
beta, lam, m, N = .16, .05, 200, 20_000
A = lambda S: sum(x * y for x, y in S) / ((.16 + 2 * lam) * m)
rng, swap, fit = random.Random(4), 0, 0
for _ in range(N):
    S = [draw(rng) for _ in range(m + 1)]
    z, i = S.pop(), rng.randrange(m)
    w, w_i = A(S), A(S[:i] + [z] + S[i + 1:])
    swap += loss(w_i, S[i]) - loss(w, S[i])
    fit += sum(loss(w, s) for s in S) / m
print(round(swap / N, 4), round(fit / N, 4))
print(round(24 * beta / (lam * m) * fit / N, 4))
```

Ele imprime `0.002 0.3451` e depois `0.1325`. A mudança simulada é 0,002 e a cota diz 0,1325: a cota está certa, mas exagera cerca de 65 vezes. Uma cota que tem que valer para toda distribuição não tem como ficar justa numa distribuição boazinha. Mesmo assim, uma cota folgada que você prova vale mais que um palpite justo que você não prova.
:::

## O ajuste puxa para um lado, a estabilidade para o outro

Junte as duas metades. O risco verdadeiro esperado é a perda de treino esperada mais a diferença de overfitting esperada:

\[ \begin{aligned} \mathbb E_S[L_{\mathcal D}(A(S))] &= \mathbb E_S[L_S(A(S))] \\ &\quad + \mathbb E_S[L_{\mathcal D}(A(S)) - L_S(A(S))]. \end{aligned} \]
Tip: O erro médio em mensagens novas é o erro médio de treino mais a diferença média de overfitting, porque o erro de treino foi somado e depois tirado.

O segundo termo é a mudança na troca, que você acabou de limitar. Um \(\lambda\) maior encolhe a fração \(24\beta/(\lambda m)\) e a cota de Lipschitz inteira. Então é só aumentar \(\lambda\) para sempre?

::: talk
**Estabilidade:** Mais \(\lambda\), por favor. Cada pontinho dele encolhe a minha fração.

**Ajuste:** E arrasta os pesos para zero. A minha perda de treino sobe.

**Estabilidade:** Só de vez em quando, vai.

**Ajuste:** Sobe, ou no máximo fica igual. Em nenhuma sequência de treino um preço maior dá uma perda de treino melhor.

**Estabilidade:** Está bem. E o seu preferido, \(\lambda\) quase nada, não vem com promessa nenhuma da minha parte.

**Ajuste:** Então a gente vai ter que pechinchar.
:::

O Ajuste tem razão sobre a perda de treino, em toda sequência de treino. Só que o que interessa a você são as mensagens novas.

::: guess
Vinte mensagens de campanha por noite, cinco palavras gêmeas. Vá aumentando \(\lambda\) de quase nada até 100. O que acontece com o erro esperado em mensagens *novas*?

- Cai o tempo todo, porque um filtro mais firme é um filtro melhor: Mais firme, sim. Agora, o que foi que aprendeu um filtro que nunca se mexe?
- Sobe o tempo todo, porque o preço estraga o ajuste: Ele estraga mesmo o ajuste às mensagens de treino. A lição 13a mostrou o que acontece sem preço nenhum.
+ Cai e depois volta a subir: Isso. Os dois têm razão, cada um numa ponta.
:::

[[diagram:valley]]

::: /guess

Essa é a história toda do \(\lambda\), no mundo da campanha da lição 13a. **À esquerda, a tigela é plana demais.** Umas poucas mensagens novas jogam os pesos de um lado para o outro da sala, e quem paga são as mensagens novas: 0,426 sem preço nenhum. **À direita, a tigela é íngreme demais.** Os pesos não conseguem sair do zero, o filtro para de ouvir o e-mail, e o erro sobe até 0,499, colado no 0,5 de um filtro que sempre diz 0. No meio, por volta de \(\lambda = 0.03\), o erro fica em 0,335. O melhor que qualquer peso consegue aqui é 0,320.

::: fold O programa por trás da curva
Ele sorteia 3.000 sequências de treino de 20 mensagens, resolve a ridge para cada \(\lambda\) e imprime \(\lambda\), o erro médio em mensagens novas e a perda de treino média. Sem preço, o sistema pode ser singular numa sequência rara; esta semente não encontra nenhuma.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

def fit(M, k):
    M = [row[:] for row in M]
    for i in range(5):
        M[i][i] += k
    for c in range(5):
        M[c] = [v / M[c][c] for v in M[c]]
        for r in set(range(5)) - {c}:
            M[r] = [v - M[r][c] * p for v, p in zip(M[r], M[c])]
    return [row[5] for row in M]

L_D = lambda w: (.16 * sum(w) ** 2 + .0016 * sum(v * v for v in w)
                 - .48 * sum(w) + 1) / 2
lams = (0, .001, .003, .01, .03, .1, .3, 1, 3, 10, 100)
rng, m, N = random.Random(5), 20, 3000
fresh, train = [0] * len(lams), [0] * len(lams)
for _ in range(N):
    S = [x + [y] for x, y in (draw(rng) for _ in range(m))]
    M = [[sum(r[i] * r[j] for r in S) for j in range(6)]
         for i in range(5)]
    for k, lam in enumerate(lams):
        w = fit(M, 2 * lam * m)
        fresh[k] += L_D(w) / N
        miss = [sum(a * b for a, b in zip(w, r)) - r[5]
                for r in S]
        train[k] += sum(e * e for e in miss) / (2 * m * N)
for lam, f, t in zip(lams, fresh, train):
    print(lam, round(f, 3), round(t, 3))
```

Ele imprime:

```text
0 0.426 0.239
0.001 0.349 0.262
0.003 0.339 0.281
0.01 0.336 0.295
0.03 0.335 0.301
0.1 0.338 0.31
0.3 0.358 0.339
1 0.413 0.403
3 0.46 0.456
10 0.486 0.485
100 0.499 0.498
```
:::

Este é o **tradeoff ajuste-estabilidade** (*fitting-stability tradeoff*), primo do tradeoff viés-complexidade da lição 5 e da escolha do raio \(B\) da bola na lição 12b.

Essa curva você não consegue desenhar no e-mail de verdade, porque ela precisa da distribuição. O que você *consegue* calcular é a cota, a perda de treino mais a fração que uma troca pode custar. Ela tem um ponto mais baixo só dela. Aqui está ela no mundo de uma palavra com \(m = 200\), com tudo calculado exatamente.

[[diagram:tradeoff]]

Agora vem a parte chata. O mundo de uma palavra quase não tem vale no risco *verdadeiro*: uma palavra sozinha não tem para onde passar o peso, o ERM já é firme, e de \(\lambda = 0.002\) para cima o risco verdadeiro só sobe. A cota não enxerga isso. **A cota escolhe o \(\lambda\) sobre o qual ela consegue provar alguma coisa, e não o que é de fato o melhor.**

::: fold A tabela por trás da figura, e o programa
Cada linha mostra \(\lambda\), a perda de treino esperada, o risco verdadeiro esperado e a cota certificada, somando sobre quantas das 200 mensagens apontam para o lado certo, uma contagem binomial.

```python
from math import comb

beta, m = .16, 200
L_D = lambda w: (.16 * w * w - .48 * w + 1) / 2
for lam in (.002, .005, .01, .02, .05, .1, .2):
    fit = risk = 0
    for k in range(m + 1):
        p = comb(m, k) * .8 ** k * .2 ** (m - k)
        w = .4 * (2 * k - m) / ((.16 + 2 * lam) * m)
        sq = k * (.4 * w - 1) ** 2 + (m - k) * (.4 * w + 1) ** 2
        fit += p * sq / (2 * m)
        risk += p * L_D(w)
    bound = (1 + 24 * beta / (lam * m)) * fit
    print(lam, round(fit, 4), round(risk, 4), round(bound, 4))
```

| \(\lambda\) | perda de treino esperada | risco verdadeiro esperado | cota certificada |
|---|---|---|---|
| 0,002 | 0,3185 | 0,3216 | 3,3762 |
| 0,005 | 0,3190 | 0,3220 | 1,5441 |
| 0,01 | 0,3206 | 0,3235 | 0,9363 |
| 0,02 | 0,3257 | 0,3282 | 0,6383 |
| 0,05 | 0,3453 | 0,3472 | 0,4778 |
| 0,1 | 0,3744 | 0,3759 | 0,4463 |
| 0,2 | 0,4111 | 0,4120 | 0,4505 |
:::

**Corolário (o certificado).** Se toda perda é convexa, nunca negativa e \(\beta\)-suave, e \(\lambda \ge 2\beta/m\), então

::: formula
\[ \part{risk}{\mathbb E_S[L_{\mathcal D}(A(S))]} \le \part{factor}{\left(1 + \frac{24\beta}{\lambda m}\right)} \part{fit}{\mathbb E_S[L_S(A(S))]}. \]

```python
beta, lam, m = 0.16, 0.1, 200
<<fit|loss = 0.3744>>
<<factor|factor = 1 + 24 * beta / (lam * m)>>
<<risk|print(round(factor, 3), round(factor * loss, 4))>>
```

```text
1.192 0.4463
```

- fit: A perda de treino esperada, uma coisa que você consegue medir.
  Here: 0,3744 no mundo de uma palavra com \(m = 200\).
- factor: 1 pela própria perda de treino, mais a fração que uma troca pode custar.
  Here: \(1 + 3.84/20 = 1.192\).
- risk: O erro em produção esperado.
  Here: certificado em 0,4463.
- all: **O erro em produção esperado é no máximo a perda de treino esperada, inflada por \(1 + 24\beta/(\lambda m)\).**
  Here: 19% em cima dela.
:::

Existe um segundo tipo de promessa, para quando você não mediu nada. Compare-se com um vetor fixo qualquer, \(\mathbf w^*\): na média, o que você perde não passa do que ele perde em mensagens novas mais o preço dele, \(\lambda\|\mathbf w^*\|^2\), mais a parte da estabilidade. Isso é uma **desigualdade de oráculo**. Ela diz quantos exemplos deixam você quase tão bom quanto \(\mathbf w^*\), se você souber o comprimento de \(\mathbf w^*\) para escolher \(\lambda\). Em geral você não sabe, então na prática se ajusta \(\lambda\) num conjunto de validação (lição 11). Quando há um teto \(B\) conhecido para o comprimento, aí \(\lambda\) dá para calcular.

::: fold Por que um preço maior nunca dá uma perda de treino melhor
**Afirmação (mais penalidade, pior ajuste).** Para um \(S\) fixo e \(0 < \lambda_1 < \lambda_2\), sejam \(\mathbf w_1\) e \(\mathbf w_2\) as saídas da RLM. Então \(\|\mathbf w_1\| \ge \|\mathbf w_2\|\) e \(L_S(\mathbf w_1) \le L_S(\mathbf w_2)\).

*Prova.* Cada saída ganha da outra no próprio objetivo: \(L_S(\mathbf w_1) + \lambda_1\|\mathbf w_1\|^2 \le L_S(\mathbf w_2) + \lambda_1\|\mathbf w_2\|^2\) e \(L_S(\mathbf w_2) + \lambda_2\|\mathbf w_2\|^2 \le L_S(\mathbf w_1) + \lambda_2\|\mathbf w_1\|^2\). Some as duas: os termos com \(L_S\) se cancelam e sobra \((\lambda_2 - \lambda_1)(\|\mathbf w_2\|^2 - \|\mathbf w_1\|^2) \le 0\), então \(\|\mathbf w_2\| \le \|\mathbf w_1\|\). Ponha isso na primeira desigualdade: \(L_S(\mathbf w_1) - L_S(\mathbf w_2) \le \lambda_1(\|\mathbf w_2\|^2 - \|\mathbf w_1\|^2) \le 0\). \(\blacksquare\)
:::

::: fold O teto da perda de treino e as duas desigualdades de oráculo
O teto é este:

\[ \mathbb E_S[L_S(A(S))] \le L_{\mathcal D}(\mathbf w^*) + \lambda\|\mathbf w^*\|^2. \]
Tip: Na média, a perda de treino do aprendiz não é pior que o que um peso fixo qualquer perde em mensagens novas mais o preço desse peso.
Formal: \(\mathbf w^*\) é escolhido sem olhar \(S\).

*Prova.* \(A(S)\) minimiza o objetivo regularizado e a penalidade nunca é negativa, então

\[ L_S(A(S)) \le L_S(A(S)) + \lambda\|A(S)\|^2 \le L_S(\mathbf w^*) + \lambda\|\mathbf w^*\|^2. \]
Tip: Somar o preço só pode aumentar a perda do aprendiz, e mesmo esse total não passa do total de \(\mathbf w^*\), porque o aprendiz escolheu o menor total que existe.

Tire as esperanças. Como \(\mathbf w^*\) é fixo, \(\mathbb E_S[L_S(\mathbf w^*)] = \frac1m\sum_i \mathbb E[\ell(\mathbf w^*, z_i)] = L_{\mathcal D}(\mathbf w^*)\), porque cada \(z_i \sim \mathcal D\). Então \(\mathbb E_S[L_S(A(S))] \le L_{\mathcal D}(\mathbf w^*) + \lambda\|\mathbf w^*\|^2\). Somando a taxa de Lipschitz \(2\rho^2/(\lambda m)\) para a diferença, sai a desigualdade de oráculo de Lipschitz. No caso suave, a diferença é no máximo \(\frac{24\beta}{\lambda m}\mathbb E_S[L_S(A(S))]\), então o risco verdadeiro é no máximo \((1 + \frac{24\beta}{\lambda m})\) vezes a perda de treino esperada, e aí entra o teto. \(\blacksquare\)

No mundo de uma palavra com a meia perda quadrática, o melhor peso fixo é o fundo da parábola, \(w^* = 0.48/0.32 = 1.5\), com \(L_{\mathcal D}(1.5) = 0.32\). Com \(\lambda = 0.1\), o preço dele é \(0.1 \cdot 2.25 = 0.225\), então o teto da perda de treino esperada é 0,545. A perda de treino esperada exata é 0,3744, bem abaixo.

```python
L_D = lambda w: (.16 * w * w - .48 * w + 1) / 2
lam, w_star = .1, 0.48 / 0.32
print(w_star, round(L_D(w_star), 4), round(lam * w_star ** 2, 4),
      round(L_D(w_star) + lam * w_star ** 2, 4))
```

Ele imprime `1.5 0.32 0.225 0.545`.

**Corolário (desigualdade de oráculo, caso Lipschitz).** Escolha um vetor \(\mathbf w^*\) qualquer antes de ver os dados. Com perdas convexas e \(\rho\)-Lipschitz e preço \(\lambda\|\mathbf w\|^2\), o risco verdadeiro esperado da RLM fica abaixo do risco verdadeiro desse vetor, mais o preço dele, mais a taxa de estabilidade:

::: formula
\[ \part{risk}{\mathbb E_S[L_{\mathcal D}(A(S))]} \le \part{best}{L_{\mathcal D}(\mathbf w^*)} + \part{price}{\lambda\|\mathbf w^*\|^2} + \part{stab}{\frac{2\rho^2}{\lambda m}}. \]

```python
rho, lam, m, w_star = 0.4, 0.01, 2000, 2.5
<<best|best = .8 * abs(.4 * w_star - 1) + .2 * abs(.4 * w_star + 1)>>
<<price|price = lam * w_star ** 2>>
<<stab|stab = 2 * rho ** 2 / (lam * m)>>
print(round(best, 4), round(price, 4), round(stab, 4))
<<risk|print(round(best + price + stab, 4))>>
```

```text
0.4 0.0625 0.016
0.4785
```

- best: Quão bom é o vetor de comparação em mensagens novas.
  Here: perda absoluta no mundo de uma palavra, em que o melhor peso é 2,5, com risco 0,4.
- price: O que custa a você ficar perto de \(\mathbf w^*\). Este é o lado do ajuste, e cresce com \(\lambda\).
  Here: \(0.01 \cdot 6.25 = 0.0625\).
- stab: A folga de overfitting. Encolhe quando \(\lambda\) cresce.
  Here: \(2 \cdot 0.16 / 20 = 0.016\).
- risk: O erro em produção, na média das sequências de treino.
  Here: no máximo 0,4785.
- all: **No máximo o risco verdadeiro do vetor de comparação, mais o preço dele, mais a folga da estabilidade.**
  Here: \(0.4 + 0.0625 + 0.016\).
:::

**Corolário (desigualdade de oráculo, caso suave).** Com perdas convexas, nunca negativas e \(\beta\)-suaves e \(\lambda \ge 2\beta/m\), o mesmo vetor \(\mathbf w^*\), qualquer que você tenha escolhido, dá esta cadeia:

::: formula
\[ \begin{aligned} \part{risk}{\mathbb E_S[L_{\mathcal D}(A(S))]} &\le \part{factor}{\left(1 + \frac{24\beta}{\lambda m}\right)}\part{fit}{\mathbb E_S[L_S(A(S))]} \\ &\le \part{factor}{\left(1 + \frac{24\beta}{\lambda m}\right)}\part{ceiling}{\left(L_{\mathcal D}(\mathbf w^*) + \lambda\|\mathbf w^*\|^2\right)}. \end{aligned} \]

```python
beta, lam, m, fit = 0.16, 0.1, 200, 0.3744
<<factor|factor = 1 + 24 * beta / (lam * m)>>
<<ceiling|ceiling = 0.32 + lam * 1.5 ** 2>>
<<fit|measured = factor * fit>>
<<risk|print(round(factor, 3), round(measured, 4))>>
print(round(factor * ceiling, 4))
```

```text
1.192 0.4463
0.6496
```

- factor: 1 pela própria perda de treino, mais a fração que uma troca pode custar.
  Here: \(1 + 3.84/20 = 1.192\).
- fit: A perda de treino esperada, uma coisa que você consegue medir.
  Here: 0,3744 no mundo de uma palavra com \(m = 200\).
- ceiling: Um limite para essa perda, tirado de um vetor de comparação. Útil no papel, mais folgado na prática.
  Here: \(\mathbf w^* = 1.5\) dá \(0.32 + 0.225 = 0.545\).
- risk: O erro em produção esperado.
  Here: certificado em 0,4463 com a perda medida e em 0,6496 com o teto.
- all: **O erro em produção esperado é no máximo a perda de treino esperada, inflada por \(1 + 24\beta/(\lambda m)\).**
  Here: 19% em cima dela.
:::

Por exemplo, \(\lambda = 24\beta/m\) faz o fator ser 2: o risco verdadeiro esperado é no máximo duas vezes a perda de treino esperada, e essa perda é no máximo \(L_{\mathcal D}(\mathbf w^*) + \frac{24\beta}{m}\|\mathbf w^*\|^2\).
:::

## Conserte o bug

Hora de encarar a auditora. No mundo da campanha, a meia perda quadrática é convexa, nunca negativa e \(0.968\)-suave, um número que você sabe pelo comprimento que uma mensagem pode ter. Então, para qualquer \(\lambda \ge 2\beta/m\), você pode pôr isto na frente dela:

\[ \begin{gathered} \text{erro em produção esperado} \\ \le \left(1 + \frac{24 \cdot 0.968}{\lambda m}\right) \times \text{perda de treino esperada}. \end{gathered} \]
Tip: Na média das sequências de treino, o erro em mensagens novas é no máximo a perda de treino mais uma porcentagem em cima, e essa porcentagem encolhe com mais dados ou com um preço maior.
Formal: Precisa de \(\lambda \ge 2\beta/m\), aqui com \(\beta = 0.968\).

A cota não precisa de simulador. A única coisa a medir é a perda de treino, e essa o e-mail de verdade dá a cada treino noturno: sem rótulos a mais, sem trocas. O jogo aqui embaixo usa um simulador, só para poupar você de semanas de espera.

Leia as letras miúdas junto com ela. A cota fala da média nas sequências de treino, e não desta noite. Ela supõe que as mensagens são sorteios independentes de uma distribuição só, então campanha nova quer dizer medir de novo. E a perda de treino de uma noite balança em cerca de 0,01, então, no e-mail de verdade, você tiraria a média de várias noites e assinaria com alguma sobra. No laboratório, 24.000 retreinos simulados fazem o papel dessas noites, então a média dele é praticamente exata.

Vinte rótulos por noite nunca iam certificar coisa nenhuma: com \(m = 20\) e \(\lambda = 0.1\), só o fator já é cerca de 12,6. Por isso a chefe pagou por 2.000. Ela tem uma meta, e quem escolhe \(\lambda\) é você.

[[lab-act2]]

O filtro hinge da lição 12b ganha uma promessa do mesmo jeito. Ele não é suave, mas é Lipschitz, então o mesmo preço deixa o filtro estável com taxa \(2\rho^2/(\lambda m)\). Um rótulo corrigido consegue mover os pesos dele no máximo \(2\rho/(\lambda m)\). Agora você sabe dizer por quê.

E a promessa da lição 12b fica cumprida por inteiro: os dois tipos de problema dela são **aprendíveis** no sentido da lição 3, a menos de \(\varepsilon\) do melhor com probabilidade de pelo menos \(1 - \delta\), o tipo suave com a condição de que os pesos todos zero nunca custem mais que 1. O passo do “na média” para o “com probabilidade” é curto, e está em “Ainda com fôlego?”.

## Assinado, para qualquer distribuição

::: recap
1. Um preço \(\lambda\|\mathbf w\|^2\) deixa o objetivo \(2\lambda\)-**fortemente convexo**: sair do fundo dele por uma distância \(\Delta\) custa pelo menos \(\lambda\Delta^2\).
2. Trocar uma mensagem só muda o objetivo através de duas perdas divididas por \(m\). Então o minimizador não consegue ir longe: essa é a **desigualdade de estabilidade**.
3. Para perdas convexas, os limites de velocidade transformam isso em taxas: \(2\rho^2/(\lambda m)\) se elas são \(\rho\)-Lipschitz, e \(24\beta/(\lambda m)\) vezes a perda de treino esperada se nunca são negativas e são \(\beta\)-suaves, com \(\lambda \ge 2\beta/m\).
4. Com \(\lambda\) de menos, o aprendiz pula. Com \(\lambda\) demais, ele para de ouvir o e-mail. Perda de treino mais estabilidade é uma promessa sobre mensagens novas, para qualquer distribuição, na média.
:::

Ponha isso na frente da auditora. Ela pergunta o que é \(\beta\), pergunta de onde vem a perda de treino e assina. Os filtros vão para o ar e finalmente ficam quietos. A chefe fica contente por cerca de um dia.

Aí ela abre os logs de retreino. O filtro hinge regularizado resolve o problema certo, mas resolver exatamente quer dizer ler o arquivo inteiro, dois milhões de mensagens e mais alguns milhares a cada dia. Um retreino exato agora leva cerca de seis horas. Os spammers mudam de campanha toda manhã, e o seu filtro fica sabendo de noite.

Todo método que você conhece lê os \(m\) exemplos todos antes de dizer qualquer coisa. **Será que um aprendiz consegue olhar uma mensagem só, dar um empurrãozinho nos pesos, seguir em frente e ainda assim vir com garantia?** Essa é a próxima lição.

## Ainda com fôlego?

### A promessa da lição 12b

A lição 12b disse que os dois tipos de problema dela podem ser aprendidos e que a prova vinha depois. Aqui está ela, primeiro sobre a média. O truque é escolher \(\lambda\) a partir dos números que descrevem o tipo.

**Corolário (o tipo Lipschitz, na média).** O seu problema \((\mathcal H, Z, \ell)\) é convexo-Lipschitz-limitado com números \(\rho\) e \(B\), e você tem \(m\) exemplos. Cobre \(\lambda = \sqrt{2\rho^2/(B^2 m)}\). Então o risco verdadeiro esperado da RLM passa o do melhor em \(\mathcal H\) em no máximo \(\rho B\sqrt{8/m}\):

::: formula
\[ \part{risk}{\mathbb E_S[L_{\mathcal D}(A(S))]} \le \part{best}{\min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w)} + \part{excess}{\rho B\sqrt{\frac8m}}. \]

```python
rho, B, m = 1, .7, 1568
excess = lambda lam: lam * B ** 2 + 2 * rho ** 2 / (lam * m)
grid = [k / 10000 for k in range(1, 5000)]
lam = min(grid, key=excess)
closed = (2 * rho ** 2 / (B ** 2 * m)) ** .5
print(lam, round(closed, 4))
<<excess|print(round(excess(lam), 4), round(rho * B * (8 / m) ** .5, 4))>>
```

```text
0.051 0.051
0.05 0.05
```

- best (no code): O risco verdadeiro do melhor vetor da classe, a bola de raio \(B\) da lição 12b.
  Here: depende do e-mail.
- excess: Quanto acima desse melhor você pode acabar. Cai junto com 1 dividido pela raiz quadrada de \(m\).
  Here: \(0.7 \sqrt{8/1568} = 0.05\), e uma busca em grade em \(\lambda\) acha o mesmo.
- risk (no code): O erro em produção esperado da RLM com esse \(\lambda\).
  Here: \(\lambda \approx 0.051\).
- all: **Com \(\lambda\) escolhido a partir de \(\rho\), \(B\) e \(m\), a RLM chega a menos de \(\rho B\sqrt{8/m}\) do melhor da bola, na média.**
  Here: a menos de 0,05.
:::

Então, para ficar no máximo \(\varepsilon > 0\) acima na média, \(m \ge 8\rho^2B^2/\varepsilon^2\) exemplos bastam, qualquer que seja a distribuição. Os semiespaços com perda hinge entram nessa. (A hinge respeita o limite \(\rho\) em todo lugar. Se uma perda só respeita dentro de \(\mathcal H\), faça a RLM procurar só dentro de \(\mathcal H\), e a mesma prova vale.) A prova nunca usou convergência uniforme, e alguns problemas desse tipo nem têm isso, então este é um caminho novo, e não um desvio.

::: fold A prova, e uma nota sobre ficar dentro da bola
*Prova.* Tome \(\mathbf w^*\) um minimizador de \(L_{\mathcal D}\) em \(\mathcal H\) (se o mínimo não é atingido, tome um quase minimizador e deixe a folga ir a 0). Ele tem \(\|\mathbf w^*\| \le B\), então a desigualdade de oráculo dá um excesso de no máximo \(\lambda B^2 + 2\rho^2/(\lambda m)\). Com \(c = 2\rho^2/m\), a função \(\lambda \mapsto \lambda B^2 + c/\lambda\) é mínima em \(\lambda = \sqrt{c/B^2}\), em que os dois termos valem \(\sqrt{cB^2}\), então a soma é \(2B\sqrt c = 2B\sqrt{2\rho^2/m} = \rho B\sqrt{8/m}\). Por fim, \(\rho B\sqrt{8/m} \le \varepsilon\) exatamente quando \(m \ge 8\rho^2B^2/\varepsilon^2\). \(\blacksquare\)

Do jeito que está, \(A(S)\) procura em todo o \(\mathbb R^d\) e pode acabar mais comprido que \(B\). Se você quer um aprendiz cuja resposta está sempre em \(\mathcal H\), minimize \(f_S\) só em \(\mathcal H\). Todas as provas daqui passam sem mudar nada: a parte 3 do lema vale num conjunto convexo, e \(\mathbf w^*\) está nele.
:::

**Corolário (o tipo suave, na média).** Agora o problema é convexo-suave-limitado com números \(\beta\) e \(B\), as perdas dele são \(\beta\)-suaves em todo o \(\mathbb R^d\), e os pesos todos zero nunca custam mais que 1: \(\ell(\mathbf 0, z) \le 1\) para todo \(z\). Escolha uma acurácia \(\varepsilon \in (0, 1)\), junte \(m \ge 150\beta B^2/\varepsilon^2\) exemplos e cobre \(\lambda = \varepsilon/(3B^2)\). Qualquer que seja a distribuição,

\[ \mathbb E_S[L_{\mathcal D}(A(S))] \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon. \]
Tip: Com essa quantidade de exemplos e esse preço, o erro do aprendiz em mensagens novas fica, na média, no máximo \(\varepsilon\) acima do dos melhores pesos permitidos.
Formal: Para toda \(\mathcal D\) no problema convexo-suave-limitado descrito acima.

Com \(\beta = 1\), \(B = 0.7\) e \(\varepsilon = 0.05\), o teorema pede 29.400 exemplos e \(\lambda \approx 0.034\).

::: fold A prova
*Prova.* Primeiro confira que a cota de estabilidade suave se aplica: \(\lambda m = \varepsilon m/(3B^2) \ge 150\beta B^2/(3B^2\varepsilon) = 50\beta/\varepsilon \ge 50\beta \ge 2\beta\), usando \(\varepsilon < 1\). Então \(\lambda \ge 2\beta/m\), e, com \(C = 1\),

\[ \mathbb E_S[L_{\mathcal D}(A(S))] = \mathbb E_S[L_S(A(S))] + \text{diferença esperada} \le \left(L_{\mathcal D}(\mathbf w^*) + \lambda\|\mathbf w^*\|^2\right) + \frac{24\beta}{\lambda m}, \]
Tip: O erro em mensagens novas é a perda de treino mais a diferença. A perda de treino é limitada pelo que \(\mathbf w^*\) paga, com o preço incluído, e a diferença, por \(24\beta/(\lambda m)\), porque aqui a perda de treino é no máximo 1.

para todo \(\mathbf w^*\). Tome \(\mathbf w^*\) um minimizador de \(L_{\mathcal D}\) em \(\mathcal H\) (ou um quase minimizador, como antes). Então \(\lambda\|\mathbf w^*\|^2 \le \lambda B^2 = \varepsilon/3\), e \(\frac{24\beta}{\lambda m} = \frac{72\beta B^2}{\varepsilon m} \le \frac{72\varepsilon}{150} = 0.48\,\varepsilon\). O excesso é no máximo \(\varepsilon/3 + 0.48\,\varepsilon < 0.82\,\varepsilon \le \varepsilon\). \(\blacksquare\)
:::

E o filtro que você vinha rodando esse tempo todo ganha o teorema dele.

**Teorema (a regressão ridge aprende).** Tome mensagens \(\mathbf x \in \mathbb R^d\) de comprimento no máximo 1, rótulos em qualquer ponto de \([-1, 1]\) e uma distribuição \(\mathcal D\) qualquer sobre esses pares. Você quer se sair quase tão bem quanto os melhores pesos da bola \(\mathcal H = \{\mathbf w : \|\mathbf w\| \le B\}\). Escolha \(\varepsilon \in (0, 1)\), junte \(m \ge 150B^2/\varepsilon^2\) exemplos e rode a ridge com \(\lambda = \varepsilon/(3B^2)\). Então

\[ \mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A(S))] \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon. \]
Tip: Com mensagens suficientes e o preço escolhido como acima, a regressão ridge acaba, na média, no máximo \(\varepsilon\) acima dos melhores pesos da bola, venha a mistura de e-mail que vier.
Formal: Precisa de \(\|\mathbf x\| \le 1\) e rótulos em \([-1, 1]\).

::: fold A prova, e quanto isso custa no mundo da campanha
*Prova.* A meia perda quadrática é convexa e não negativa, e \(\beta\)-suave com \(\beta = \|\mathbf x\|^2 \le 1\). A bola \(\mathcal H\) é convexa, com normas no máximo \(B\). E \(\ell(\mathbf 0, (\mathbf x, y)) = y^2/2 \le 1/2 \le 1\). Então o problema é convexo-suave-limitado com \(\beta = 1\), e o corolário anterior se aplica. \(\blacksquare\)

Toda mensagem da campanha tem \(\|\mathbf x\| \le 0.984 \le 1\) e \(y \in \{\pm 1\}\), e o melhor vetor tem comprimento \(0.2994\sqrt5 \approx 0.67\), então \(B = 0.7\) contém esse vetor. Aqui estão os tamanhos de amostra, ao lado do corolário de Lipschitz para uma perda 1-Lipschitz, como a perda absoluta em mensagens na bola unitária:

```python
from math import ceil

B, rho, beta = .7, 1, 1
for eps in (.1, .05, .02):
    m_lip = ceil(8 * rho ** 2 * B ** 2 / eps ** 2)
    lam_lip = (2 * rho ** 2 / (B ** 2 * m_lip)) ** .5
    m_ridge = ceil(150 * beta * B ** 2 / eps ** 2)
    lam_ridge = eps / (3 * B ** 2)
    a = 24 * beta / (lam_ridge * m_ridge)
    extra = lam_ridge * B ** 2 + a
    print(eps, m_lip, round(lam_lip, 4), m_ridge,
          round(lam_ridge, 4), round(extra, 4))
```

| \(\varepsilon\) | Lipschitz: \(m\) | Lipschitz: \(\lambda\) | ridge: \(m\) | ridge: \(\lambda\) | ridge: excesso provado |
|---|---|---|---|---|---|
| 0,1 | 392 | 0,102 | 7.350 | 0,068 | 0,0813 |
| 0,05 | 1.568 | 0,051 | 29.400 | 0,034 | 0,0407 |
| 0,02 | 9.800 | 0,0204 | 183.750 | 0,0136 | 0,0163 |

Cada linha da ridge prova um excesso de cerca de \(0.81\,\varepsilon\), dentro do \(\varepsilon\) prometido. São tamanhos de arquivo, e não de uma noite: para esse teorema prometer que você está a menos de 0,02 do melhor, ele pede 183.750 mensagens rotuladas. Isso é o que a cota pede, e não o que o e-mail precisa.
:::

::: fold Do “na média” ao “aprendível”, com probabilidade 1 − δ
A lição 3 pede um aprendiz que responda dentro de \(\mathcal H\) e uma quantidade de exemplos \(m_{\mathcal H}(\varepsilon, \delta)\) a partir da qual, em toda distribuição, \(L_{\mathcal D}(A(S)) \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon\) com probabilidade de pelo menos \(1 - \delta\). Tome \(\varepsilon, \delta \in (0, 1)\).

Seja o aprendiz a RLM procurando só em \(\mathcal H\) (aqui \(\mathcal H\) é fechado, como a bola inteira; no tipo suave, ele também precisa conter o \(\mathbf 0\), como a bola contém, e as perdas têm que ser suaves em todo o \(\mathbb R^d\)). Os corolários acima continuam valendo para ele. Agora o excesso \(X = L_{\mathcal D}(A(S)) - \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w)\) nunca é negativo, então vale a desigualdade de Markov: \(\mathbb P[X > \varepsilon] \le \mathbb E[X]/\varepsilon\). Peça aos corolários um excesso médio de \(\varepsilon\delta\), e o lado direito é no máximo \(\delta\).

- **Tipo Lipschitz.** \(m \ge 8\rho^2B^2/(\varepsilon\delta)^2\), com \(\lambda = \sqrt{2\rho^2/(B^2 m)}\).
- **Tipo suave, com \(\ell(\mathbf 0, z) \le 1\).** \(m \ge 150\beta B^2/(\varepsilon\delta)^2\). Ninguém conta ao aprendiz o \(\varepsilon\) nem o \(\delta\), então escolha o preço a partir de \(m\): \(\lambda = \sqrt{50\beta/(3B^2 m)}\). Isso é \(\varepsilon_m/(3B^2)\) para a acurácia \(\varepsilon_m = \sqrt{150\beta B^2/m} \le \varepsilon\delta\), então o corolário suave dá um excesso médio de no máximo \(\varepsilon_m\).

Os dois tipos são PAC aprendíveis agnosticamente. \(\blacksquare\)
:::

### A regressão ridge em código

Ela recebe uma sequência de treino de \(m\) exemplos com \(d\) features e o peso da regularização \(\lambda\).

::: fold O algoritmo, quanto ele custa e um exercício
```
Ridge(S, λ):
  A ← matriz d×d de zeros;  b ← vetor de d zeros
  for i = 1..m:
    for j = 1..d:
      b[j] ← b[j] + y_i · x_{i,j}
      for k = 1..d:
        A[j][k] ← A[j][k] + x_{i,j} · x_{i,k}
  for j = 1..d:
    A[j][j] ← A[j][j] + 2λm
  resolva A w = b por eliminação de Gauss
  return w
```

**Custo.** Montar \(A\) leva tempo \(O(md^2)\), e montar \(\mathbf b\), \(O(md)\). A eliminação de Gauss num sistema \(d \times d\) leva \(O(d^3)\). Então a ridge custa tempo \(O(md^2 + d^3)\) e espaço \(O(d^2)\) além dos dados, porque \(A\) e \(\mathbf b\) podem ser acumulados um exemplo de cada vez. Todos os autovalores de \(2\lambda m I + A\) são pelo menos \(2\lambda m\), então a eliminação nunca encontra um pivô zero em aritmética exata, e o sistema é bem condicionado quando \(\lambda m\) não é minúsculo perto do maior autovalor de \(A\). Repare no fator \(m\): cada retreino lê todos os exemplos. É o problema das seis horas numa letra só.

**Mão na massa,** só com a biblioteca padrão. Os dados de partida têm três palavras: “free” e “gift”, que são gêmeas exatas em toda mensagem, e “meeting” (reunião).

```python
S = [((0.4, 0.4, 0.0), 1), ((0.4, 0.4, 0.2), 1),
     ((0.4, 0.4, 0.6), -1), ((-0.4, -0.4, 0.6), -1),
     ((-0.4, -0.4, 0.2), -1), ((0.4, 0.4, 0.4), 1),
     ((-0.4, -0.4, 0.0), 1), ((-0.4, -0.4, 0.4), -1)]
lam, z = 0.05, ((0.4, 0.4, 0.6), 1)

def loss(w, z): ...
def ridge(S, lam): ...
def gradient(S, w, lam): ...

def singular_without_price():
    try:
        ridge(S, 0)
    except ZeroDivisionError:
        return True
    return False

def every_swap_obeys():
    w = ridge(S, lam)
    for i in range(len(S)):
        v = ridge(S[:i] + [z] + S[i + 1:], lam)
        lhs = lam * sum((a - b) ** 2 for a, b in zip(v, w))
        rhs = (loss(v, S[i]) - loss(w, S[i])
               + loss(w, z) - loss(v, z)) / len(S)
        if lhs > rhs + 1e-12:
            return False
    return True

assert singular_without_price()
assert ([round(v, 4) for v in ridge(S, lam)]
        == [0.4762, 0.4762, -0.625])
assert max(map(abs, gradient(S, ridge(S, lam), lam))) < 1e-9
assert every_swap_obeys()
```

1. Implemente `loss` (a meia perda quadrática), `gradient` (o gradiente do objetivo da ridge, \(f_S\)) e `ridge`, que monta \(2\lambda m I + A\) e \(\mathbf b\) e resolve por eliminação de Gauss com pivoteamento parcial. Lance `ZeroDivisionError` quando o maior pivô disponível tiver valor absoluto menor que \(10^{-12}\). As quatro conferências dizem que o ERM falha nas gêmeas, que a ridge consegue e divide o peso por igual entre elas, que o gradiente zera na solução da ridge e que a desigualdade de estabilidade vale para toda troca. Enquanto você não escrever as funções, elas falham.
2. Rode de novo a semana de campanha da lição 13a com a sua `ridge` no lugar do `fit` dela e reproduza as duas tabelas.
3. Encolha \(\lambda\) na direção de 0 (0,01, 0,001, \(10^{-6}\)) nos dados de partida. O que acontece com os pesos das gêmeas? Compare com a solução pela pseudoinversa da lição 9b.
4. Meça a mudança média na troca no mundo da campanha para \(\lambda \in \{0, 0.01, 0.1, 0.5\}\) com \(m = 20\) e compare com a diferença de overfitting verdadeira. Antes, preveja qual \(\lambda\) tem a menor diferença e se esse \(\lambda\) tem o menor erro em produção.

:::

::: fold O que você deve ver nas tarefas 3 e 4
Tarefa 3: as gêmeas continuam iguais. Os três pesos vão para cerca de \((0.588, 0.588, -0.938)\), \((0.621, 0.621, -1.056)\) e \((0.625, 0.625, -1.071)\). O último é a solução pela pseudoinversa, que divide por igual o peso de duas palavras que andam sempre juntas.

Tarefa 4: a mudança é cerca de 0,18, 0,040, 0,027 e 0,015, e o erro em produção, cerca de 0,425, 0,336, 0,338 e 0,379. Ou seja, o preço mais alto tem a menor diferença, mas não tem o menor erro: ele se ajusta pior.
:::

### Onde o pessoal escorrega

::: questions
**Convexidade forte não é só convexidade com um nome mais chique?** Não: a convexidade deixa o gráfico correr colado numa corda num trecho plano, e foi exatamente num vale desses que o ERM escorregou. A convexidade forte proíbe isso. O preço fornece a barriga mesmo quando a perda não tem nenhuma.

**Mais regularização não é sempre mais seguro?** Ela encolhe a fração que uma troca pode custar, mas nunca se ajusta melhor à sequência de treino. Na tabela do mundo de uma palavra, o certificado chega ao fundo perto de \(\lambda = 0.1\) e sobe de novo.

**O melhor \(\lambda\) da cota é o melhor \(\lambda\)?** Não. A cota é um pior caso sobre as distribuições. Use a cota para certificar, e um conjunto de validação (lição 11) para ajustar.

**Então o filtro de hoje à noite está garantido?** Não. São cotas para o risco verdadeiro *esperado* sobre as sequências de treino, e uma noite qualquer pode ser pior. O problema 1 mostra como chegar a uma afirmação “com probabilidade de pelo menos \(1 - \delta\)”.
:::

### Teste o que ficou

::: pencil
As mensagens têm comprimento no máximo 1, a perda é a hinge, \(\lambda = 0.1\). Até onde trocar uma mensagem consegue mover os pesos quando \(m = 1{,}000\), e de que tamanho pode ser a diferença de overfitting esperada? E se você quiser esse teto dez vezes menor sem mexer em \(\lambda\)?

:::: answer Confira
\(\rho = 1\), então o deslocamento é no máximo \(2/(0.1 \cdot 1000) = 0.02\) e a diferença, no máximo \(2/100 = 0.02\). Para baixar o teto dez vezes com o mesmo \(\lambda\), compre dez vezes mais rótulos: \(m = 10{,}000\). Aumentar \(\lambda\) dez vezes faria o mesmo com o teto, mas poderia prejudicar o ajuste.
::::
:::

::: pencil
Pegue a regressão ridge numa sequência de treino fixa no mundo da campanha e faça \(\lambda \to \infty\). Para onde tende \(A(S)\), e o que acontece com a perda de treino, com a parte de estabilidade da cota suave e com o certificado? Por que o certificado nunca consegue ficar abaixo da perda de treino esperada?

:::: answer Confira
A solução da ridge, \((2\lambda m I + A)^{-1}\mathbf b\), da lição 13a, vai para \(\mathbf 0\), então a perda de treino tende a \(L_S(\mathbf 0) = \tfrac12\) (porque \(y^2 = 1\)). A parte da estabilidade, \(\frac{24\beta}{\lambda m}\mathbb E[L_S]\), tende a 0, então o certificado tende a 0,5. Ele é \((1 + \text{um número positivo})\) vezes a perda de treino esperada, então nenhum \(\lambda\) certifica menos do que o aprendiz perde nas próprias mensagens. Perfeitamente estável, e não se ajusta a coisa nenhuma.
::::
:::

::: pencil
Uma meia perda quadrática sozinha, \(\ell(\mathbf w, (\mathbf x, y)) = \tfrac12(\langle \mathbf w, \mathbf x \rangle - y)^2\), como função de \(\mathbf w \in \mathbb R^5\), é fortemente convexa? Se é, com que \(\sigma\); se não, dê uma direção em que ela falha. O que muda no mundo de uma palavra, em que \(w\) é um número só e \(x = \pm 0.4\)? Por que a prova de estabilidade tira o piso do preço, e não da perda?

:::: answer Confira
Não é, para nenhum \(\sigma > 0\). Numa direção \(\mathbf u\) com \(\langle \mathbf u, \mathbf x \rangle = 0\), a perda não muda nada, então a corda fica em cima do gráfico: \(\sigma = 0\). Com um peso só e \(x = \pm0.4\), ela é uma parábola com derivada segunda \(x^2 = 0.16\), então é 0,16-fortemente convexa. Uma média de perdas só é tão fortemente convexa quanto a direção mais plana dela, que pode ser quase ou exatamente plana, dependendo dos dados. O preço acrescenta \(2\lambda\) em todas as direções, sejam quais forem os dados, e é disso que uma prova para toda distribuição precisa.
::::
:::

::: pencil
As mensagens ficam na bola unitária e os rótulos em \([-1, 1]\). Para a perda absoluta com \(\mathcal H = \{\|\mathbf w\| \le 2\}\) e \(\varepsilon = 0.1\), quantos exemplos o corolário de Lipschitz pede, e com que \(\lambda\)? E para a regressão ridge com os mesmos \(B\) e \(\varepsilon\)? Confira que a escolha da ridge cumpre \(\lambda \ge 2\beta/m\).

:::: answer Confira
Perda absoluta: \(\rho = 1\), então \(m \ge 8 \cdot 4/0.01 = 3{,}200\) e \(\lambda = \sqrt{2/(4 \cdot 3200)} = 0.0125\). Ridge: \(\beta = 1\), então \(m \ge 150 \cdot 4/0.01 = 60{,}000\) e \(\lambda = 0.1/12 \approx 0.0083\), muito acima de \(2/60{,}000\).
::::
:::

### Problemas

::: pencil
**Problema 1 (do “na média” ao “quase sempre”).** Alguém entrega a você um aprendiz \(A\) que sempre responde com um membro de \(\mathcal H\), e uma função \(m_{\mathcal H}\). Com pelo menos \(m_{\mathcal H}(\varepsilon)\) exemplos, em toda distribuição, o risco verdadeiro dele, na média das sequências de treino, fica no máximo \(\varepsilon\) acima do melhor em \(\mathcal H\). (a) Transforme isso numa promessa sobre a sua única sequência de treino: mostre que \(m_{\mathcal H}(\varepsilon\delta)\) exemplos dão um excesso de no máximo \(\varepsilon\), com uma chance de falhar de no máximo \(\delta \in (0, 1)\). (b) Agora a perda fica entre 0 e 1. Monte um procedimento cuja necessidade de dados cresça muito mais devagar quando \(\delta\) diminui: mire em cerca de \(m_{\mathcal H}(\varepsilon/2)\lceil\log_2(1/\delta)\rceil + \frac{\log(4/\delta) + \log\lceil\log_2(1/\delta)\rceil}{\varepsilon^2}\) exemplos, sem contar as constantes. (A lição 11 tem a ferramenta.)
:::

::: fold Três dicas para o problema 1, uma de cada vez
1. Seja \(X = L_{\mathcal D}(A(S)) - \min_h L_{\mathcal D}(h)\). Por que \(X \ge 0\), e o que a desigualdade de Markov diz sobre ele?
2. Para o (b), use Markov em vários blocos independentes, cada um com chance de falhar de um meio.
3. Depois escolha entre os candidatos num conjunto de validação.
:::

::: fold Confira a sua solução do problema 1
**(a)** \(A(S) \in \mathcal H\), então \(X \ge 0\). Dê a \(A\) a acurácia \(\varepsilon\delta\): aí \(\mathbb E[X] \le \varepsilon\delta\), e Markov dá \(\mathbb P[X > \varepsilon] \le \mathbb E[X]/\varepsilon \le \delta\).

**(b)** Tome \(k = \lceil\log_2(2/\delta)\rceil\) blocos de \(m_{\mathcal H}(\varepsilon/2)\) exemplos cada e rode \(A\) em cada um. Por Markov, a resposta de um bloco tem excesso acima de \(\varepsilon\) com probabilidade no máximo 1/2. Os blocos são independentes, então todos serem ruins assim tem probabilidade no máximo \(2^{-k} \le \delta/2\). Depois escolha a resposta com o menor risco em \(n = \lceil(\log(4/\delta) + \log k)/\varepsilon^2\rceil\) exemplos novos. Por Hoeffding e pela cota da união (lição 11), a não ser com probabilidade \(\delta/2\), todas as \(k\) estimativas ficam a menos de \(\varepsilon/\sqrt2\) da verdade, então escolher custa no máximo \(\sqrt2\,\varepsilon\). Com probabilidade de pelo menos \(1 - \delta\), o excesso é no máximo \((1 + \sqrt2)\varepsilon\). Rode o mesmo procedimento com \(\varepsilon/3\) no lugar de \(\varepsilon\), e o excesso fica abaixo de \(\varepsilon\), com as constantes do tamanho da amostra mudadas. \(\blacksquare\)
:::

::: pencil
**Problema 2 (outras normas).** Troque \(\|\cdot\|\) em todo lugar por uma norma qualquer e defina a convexidade forte em relação a ela pela mesma desigualdade. (a) Mostre que as partes 2 e 3 do lema da convexidade forte continuam valendo. (b) Seja \(R\) \(2\lambda\)-fortemente convexa em relação a essa norma, seja \(A(S) = \operatorname{argmin}_{\mathbf w}(L_S(\mathbf w) + R(\mathbf w))\) e suponha que toda perda é convexa e \(\rho\)-Lipschitz em relação à mesma norma: \(\ell(\mathbf w, z) - \ell(\mathbf v, z) \le \rho\|\mathbf w - \mathbf v\|\). Prove que \(A\) é estável na troca de um, em média, com taxa \(2\rho^2/(\lambda m)\).
:::

::: fold Três dicas para o problema 2, uma de cada vez
1. Na parte 2, a prova usou alguma coisa da norma euclidiana?
2. Na parte 3, confira que ela nunca usou um produto interno.
3. No (b), refaça em ordem o piso, a decomposição e o passo de Lipschitz.
:::

::: fold Confira a sua solução do problema 2
**(a)** A parte 2 soma duas desigualdades, e a parte 3 só rearruma, divide por \(\alpha\), usa que \(\mathbf u\) é um minimizador e faz \(\alpha \to 0\). Nenhuma das duas olha dentro da norma. **(b)** \(L_S\) é convexa e \(R\) é \(2\lambda\)-fortemente convexa, então \(f_S = L_S + R\) também é (parte 2), e \(f_S(\mathbf v) - f_S(A(S)) \ge \lambda\|\mathbf v - A(S)\|^2\) (parte 3). Separar \(f_S - f_{S^{(i)}}\) nas duas perdas trocadas não usa norma nenhuma, então a desigualdade de estabilidade vale. A condição de Lipschitz dá \(\lambda\Delta^2 \le 2\rho\Delta/m\), então \(\Delta \le 2\rho/(\lambda m)\), e a mudança é no máximo \(\rho\Delta \le 2\rho^2/(\lambda m)\). \(\blacksquare\)
:::
