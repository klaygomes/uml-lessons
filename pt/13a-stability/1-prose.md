# Regularização e estabilidade

## Quieto no lugar

A lição 12b deixou você com um pressentimento ruim. Um usuário corrigiu um rótulo em 3.000, alguém retreinou um filtro de brinquedo com dois pesos (“free” e “gift”, sem termo de viés) usando os mínimos quadrados da lição 9b, e cada peso mudou em 2. Era um filtro de brinquedo, não o que você certificou, mas antes de a semana acabar o pressentimento já tinha virado chamado no suporte, com número e tudo.

Agora todo filtro convexo é retreinado toda noite. O mais novo dá a cada mensagem de uma campanha de marketing um score \(\langle \mathbf w, \mathbf x \rangle\), com um peso por palavra, e quando erra paga a perda quadrática da lição 9b. Toda noite esse aprendiz (o programa que aprende com os exemplos) treina nas vinte mensagens rotuladas mais recentes da campanha: saem três antigas e entram três novas.

Veja o que aconteceu numa semana. O peso de “free” foi de 2,2 para −8,2, depois −2,2 e depois −5,9. O peso de “offer” pulou de −0,3 para 11,8. O **erro em produção**, que é a perda média do filtro em mensagens novas da campanha, foi de 0,384 para 0,632 e voltou para 0,387.

Nada está quebrado. O problema é convexo, e o solver acha toda noite um mínimo de verdade da perda de treino. Mesmo assim, três mensagens em vinte jogam os pesos de um lado para o outro da sala, e a qualidade vai junto.

Então: **será que um aprendiz consegue ficar quieto no lugar?** E, se conseguisse, será que só por isso ele generalizaria?

## Cinco palavras que andam juntas

Vamos encolher a sala de correio até dar para calcular tudo o que tem nela. A gente vai chamar isso de **mundo da campanha**. A campanha tem cinco palavras que sempre andam juntas: “free”, “gift”, “prize”, “bonus” e “offer” (grátis, brinde, prêmio, bônus e oferta). Uma mensagem é uma lista \(\mathbf x\) de cinco números, um por palavra, e o rótulo dela é \(y = +1\) para spam ou \(-1\) para ok. Uma mensagem é sorteada assim:

1. Jogue uma moeda honesta para o rótulo \(y\).
2. Sorteie o sinal da campanha, \(f\): \(0.4\,y\) com probabilidade 0,8 e \(-0.4\,y\) com probabilidade 0,2. Ou seja, as palavras apontam para o lado certo em 80% das vezes.
3. Dê a cada palavra o sinal mais um ruído só dela (o *jitter*), \(x_j = f + e_j\), em que \(e_j\) é \(+0.04\) ou \(-0.04\), com mais cinco moedas honestas.

As cinco palavras são quase gêmeas: todas carregam \(f\), mais um ruidinho que não diz nada sobre o rótulo. (Nenhuma mensagem tem comprimento maior que \(0.985\), então todas cabem na bola unitária.)

A perda é a **meia perda quadrática**: a perda quadrática da lição 9b com um \(\tfrac12\) na frente, que não muda qual peso ganha enquanto não houver nenhuma outra cobrança e que mais tarde cancela um 2.

::: formula
\[ \part{loss}{\ell(\mathbf w, (\mathbf x, y))} = \part{half}{\tfrac12}\, \part{square}{\big(} \part{miss}{\part{score}{\langle \mathbf w, \mathbf x \rangle} - y} \part{square}{\big)^2} \]

```python
w, y = [0.3] * 5, 1
x = [0.44, 0.36, 0.44, 0.44, 0.36]
<<score|score = sum(a * b for a, b in zip(w, x))>>
<<miss|miss = score - y>>
<<loss|loss>> = <<square|miss ** 2>> <<half|/ 2>>
print(round(score, 3), round(loss, 4))
```

```text
0.612 0.0753
```

- score: Multiplique o número de cada palavra pelo peso dela e some. É o produto interno da lição 9a.
  Here: uma mensagem de spam, com peso 0,3 em todas as palavras, recebe 0,612.
- miss: A distância, com sinal, entre o score e o rótulo, ou seja, o desvio.
  Here: \(0.612 - 1 = -0.388\).
- square: Elevar ao quadrado faz todo desvio contar como custo, e os grandes custam muito mais.
  Here: \(0.388^2 \approx 0.151\).
- half: Por fim, é a metade disso.
  Here: 0,0753.
- loss: O que os pesos \(\mathbf w\) pagam neste único exemplo, o par \((\mathbf x, y)\).
  Here: 0,0753.
- all: **Metade do quadrado da distância entre o score e o rótulo.**
  Here: \(\tfrac12 (0.612 - 1)^2\).
:::

Num mundo pequeno assim, o risco verdadeiro, que é o erro em produção, tem fórmula. Ela só precisa de dois resumos dos pesos: o **total** \(s = \sum_j w_j\), que são os cinco pesos somados, e o quadrado do comprimento, \(q = \|\mathbf w\|^2 = \sum_j w_j^2\). (No Python, os decimais levam ponto no lugar da vírgula.)

::: formula
\[ \part{risk}{L_{\mathcal D}(\mathbf w)} = \part{half}{\tfrac12} \big( \part{signal}{0.16\, s^2} + \part{noise}{0.0016\, q} - \part{agree}{0.48\, s} + \part{one}{1} \big) \]

```python
w = [0.3] * 5
s, q = sum(w), sum(v * v for v in w)
<<signal|signal = 0.16 * s * s>>
<<noise|noise = 0.0016 * q>>
<<agree|agree = 0.48 * s>>
<<one|one = 1>>
<<risk|L_D>> = (signal + noise - agree + one) <<half|/ 2>>
print(round(L_D, 5))
```

```text
0.32036
```

- signal: A média do score ao quadrado que vem do sinal que todas as palavras dividem.
  Here: \(s = 1.5\), então 0,36.
- noise: O tanto a mais de score ao quadrado que vem dos cinco ruídos particulares. Cresce com o comprimento dos pesos.
  Here: \(q = 0.45\), então 0,00072.
- agree: Duas vezes a média do score vezes o rótulo. Concordar com os rótulos abaixa o custo.
  Here: 0,72.
- one: A média de \(y^2\), que é sempre 1.
  Here: 1.
- half: O “meia” da meia perda quadrática.
  Here: metade de 0,64072.
- risk: A perda média em todas as mensagens que podem chegar.
  Here: 0,32036.
- all: **O erro em produção é uma parábola no total, mais uma pequena cobrança pelo comprimento.**
  Here: \(\tfrac12(0.36 + 0.00072 - 0.72 + 1)\).
:::

O melhor que dá para fazer é cerca de 0,2994 em cada palavra, com erro em produção de 0,320. Já um filtro com tudo zerado, que dá score 0 para qualquer coisa, custa 0,5.

::: fold De onde vem a fórmula, e uma conferida na força bruta
Abra o quadrado e tire a média termo a termo, escrevendo \(\mathbb E\) para “a média nas mensagens aleatórias”. Para duas palavras diferentes, \(\mathbb E[x_j x_k] = \mathbb E[f^2] = 0.16\), porque os ruídos têm média 0 e são independentes entre si e de \(f\). Para uma palavra com ela mesma, \(\mathbb E[x_j^2] = 0.16 + 0.04^2 = 0.1616\). Com o rótulo, \(\mathbb E[y x_j] = \mathbb E[y f] = 0.4 \cdot (0.8 - 0.2) = 0.24\). Então a média do score ao quadrado é \(0.16 s^2 + 0.0016 q\), a média do score vezes o rótulo é \(0.24 s\), e \(L_{\mathcal D}(\mathbf w) = \tfrac12 (0.16 s^2 + 0.0016 q - 0.48 s + 1)\).

Os melhores pesos põem o mesmo \(c\) em todas as palavras. Aí \(s = 5c\), \(q = 5c^2\), e o que está entre parênteses vira \(4.008c^2 - 2.4c + 1\), que tem o mínimo em \(c = 2.4/8.016 \approx 0.2994\).

Mas não precisa confiar na álgebra: sorteie 200.000 mensagens e tire a média da perda:

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

def L_D(w):
    s, q = sum(w), sum(v * v for v in w)
    return (.16 * s * s + .0016 * q - .48 * s + 1) / 2

rng, w, N, total = random.Random(0), [0.3] * 5, 200_000, 0
for _ in range(N):
    x, y = draw(rng)
    total += (sum(a * b for a, b in zip(w, x)) - y) ** 2 / 2
print(round(total / N, 3), round(L_D(w), 3))
print(round(L_D([0.2994] * 5), 3), round(L_D([0] * 5), 3))
```

Ele imprime `0.321 0.32` e depois `0.32 0.5`.
:::

### O que não muda a semana inteira

A tarefa de toda noite roda o ERM, que aqui são os mínimos quadrados puros da lição 9b. A semana inteira foi assim.

| noite | erro | pesos (free, gift, prize, bonus, offer) |
|---|---|---|
| 1 | 0,384 | 2,2; 5,7; −6,4; 0,4; −0,3 |
| 2 | 0,632 | −8,2; −3,3; −8,6; 9,9; 11,8 |
| 3 | 0,387 | −2,2; 2,7; −6,1; 1,5; 5,7 |
| 4 | 0,485 | −5,9; −5,4; −2,6; 5,5; 10,1 |
| 5 | 0,448 | −5,0; −4,8; −2,5; 5,7; 8,3 |
| 6 | 0,478 | −6,1; −4,7; −2,9; 4,9; 10,3 |

::: guess
Esses pesos parecem ruído, e muitos são de dez a quarenta vezes o melhor valor, que é 0,3. Só que uma coisa neles quase não se mexe a semana inteira. Qual?

- O sinal de “free”: Compare a noite 1 com a noite 2.
+ O total dos cinco: Isso. Some qualquer linha.
- O quadrado do comprimento deles: O da noite 1 é cerca de 78 e o da noite 2, cerca de 389. Não é isso.

---

Volte à fórmula do erro em produção: o que pesa nela é esse total \(s\), e o jeito de repartir só aparece no termo minúsculo \(0.0016\,q\). A noite 1 soma 1,62, a noite 2 soma 1,61, a noite 3 soma 1,58, e as seis noites ficam todas entre 1,52 e 1,70. **O aprendiz sabe quanto a campanha cheira a spam. O que ele não consegue decidir é como repartir a culpa** entre cinco palavras que sempre aparecem juntas.
:::

Por que vinte mensagens deixariam essa divisão em aberto? Imagine a perda de treino \(L_S(\mathbf w)\) como um relevo por cima dos pesos. Ande numa direção \(\mathbf u\) de comprimento 1 e sinta o quanto o chão vai ficando íngreme debaixo dos pés. Essa **curvatura** é a derivada segunda da perda ao longo da caminhada. O terreno da noite 1, visto de cima, é este, com curvas de nível como num mapa de trilha:

[[diagram:valley]]

::: formula
\[ \part{curv}{\text{curvatura ao longo de } \mathbf u} = \part{avg}{\frac{1}{m} \sum_{i=1}^m} \part{square}{\big(} \part{dot}{\langle \mathbf u, \mathbf x_i \rangle} \part{square}{\big)^2} \]

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

rng = random.Random(16)
S = [draw(rng) for _ in range(20)]

def curvature(u):
    length = sum(a * a for a in u) ** 0.5
    u = [a / length for a in u]
    <<dot|dots = [sum(a * b for a, b in zip(u, x)) for x, _ in S]>>
    return <<avg|sum(<<square|t * t>> for t in dots) / len(S)>>

<<curv|print(round(curvature([1, 1, 1, 1, 1]), 3))
print(round(curvature([1, -1, 0, 0, 0]), 4))
print(round(curvature([0, 0, 1, 1, -2]), 4))>>
```

```text
0.814
0.0019
0.0019
```

- dot: Quanto o score da mensagem \(i\) muda quando você dá um passo com os pesos na direção \(\mathbf u\).
  Here: subir as cinco palavras juntas mexe em cada score em cerca de 0,9. Passar peso de “gift” para “free” quase não mexe em score nenhum.
- square: Eleve essa mudança ao quadrado.
  Here: cerca de 0,8 para “todas juntas”.
- avg: Tire a média nas \(m\) mensagens de treino.
  Here: as vinte da noite 1.
- curv: Com que força a perda de treino se curva ao longo de \(\mathbf u\). (A perda de cada mensagem é uma parábola ao longo da caminhada, com derivada segunda \(\langle \mathbf u, \mathbf x_i \rangle^2\).)
  Here: 0,814 para o total, 0,0019 para dois jeitos de passar peso de um lado para outro.
- all: **O efeito médio, ao quadrado, que uma direção tem nos scores de treino.**
  Here: 400 vezes mais para o total do que para um remanejamento.
:::

Na direção do total, o terreno sobe forte. Nas direções que só passam peso de uma palavra para outra, ele é um **vale** comprido e quase plano. Levar o peso de “free” para “bonus” quase não muda a perda de treino, então a inclinaçãozinha que o jitter por acaso dá ao fundo do vale é o que decide onde fica o ponto mais baixo. Três mensagens novas dão outra inclinação, e o mínimo escorrega de uma ponta à outra.

::: /guess

Quem paga a conta é a produção, porque mensagem nova vem com o próprio jitter. Pesos enormes com sinais opostos transformam esse jitter em grandes pulos aleatórios do score: na noite 2, \(q\) é cerca de 389, e só o termo \(\tfrac12 \cdot 0.0016\,q\) já acrescenta cerca de 0,3 ao erro. Em 3.000 sequências de treino separadas, de vinte mensagens cada, o erro em produção do ERM fica em média em cerca de 0,43, quando o melhor possível é 0,320.

Agora é a sua vez de mexer no filtro.

[[lab]]

## Cobrar pelo tamanho

Como é que se impede um aprendiz de escorregar pelo vale? A lição 12b prendeu os pesos dentro de uma bola, \(\|\mathbf w\| \le B\). Aqui vai uma cerca mais macia: deixe o aprendiz ir aonde quiser e mande a conta.

Os pesos da noite 2 têm quadrado do comprimento de cerca de 389, e os melhores pesos, de cerca de 0,45. Cobre 0,02 por unidade, em cima da perda de treino: a resposta da noite 2 passa a dever cerca de 7,8, mais do que qualquer perda de treino sensata por aqui, e os melhores pesos devem 0,009. O aprendiz continua minimizando, só que não consegue mais entregar para você o monstro da noite 2.

**Definição (minimização da perda regularizada).** Escolha uma função \(R : \mathbb R^d \to \mathbb R\) que dá um preço a cada vetor de pesos: uma **função de regularização**. A **minimização da perda regularizada**, **RLM** para os íntimos, responde com um \(\mathbf w\) que deixa \(L_S(\mathbf w) + R(\mathbf w)\) o menor possível, o que se escreve \(A(S) \in \operatorname*{argmin}_{\mathbf w} \big( L_S(\mathbf w) + R(\mathbf w) \big)\).

Ou seja, \(R\) é uma tabela de preços. Ela diz que respostas você já acha suspeitas antes de ver qualquer dado: dá para cobrar pelo comprimento, ou pela quantidade de pesos diferentes de zero, mais ou menos como a lição 7b cobrava por descrições compridas. A gente vai usar o preço mais simples, \(R(\mathbf w) = \lambda \|\mathbf w\|^2\) com \(\lambda > 0\), que se chama **regularização de Tikhonov**. O número \(\lambda\) (“lambda”) é o **peso da regularização**, ou parâmetro de regularização. E \(\|\mathbf w\| = \sqrt{\sum_{i=1}^d w_i^2}\) é o comprimento da lição 9a.

O menor caso que mostra essa troca tem uma palavra e três mensagens: \((0.4, +1)\), \((-0.4, -1)\) e \((0.4, -1)\), uma com cara de spam que um usuário marcou como ok. Tome \(\lambda = 0.05\).

::: formula
\[ \part{out}{A(S)} = \part{argmin}{\operatorname*{argmin}_{w}} \big( \part{fit}{L_S(w)} + \part{price}{\lambda w^2} \big) \]

```python
S, lam = [(0.4, 1), (-0.4, -1), (0.4, -1)], 0.05
loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
<<fit|L_S = lambda w: sum(loss(w, z) for z in S) / len(S)>>
<<price|price = lambda w: lam * w * w>>
grid = [i / 1000 for i in range(-3000, 3001)]
<<out|best>> = <<argmin|min(grid, key=lambda w: L_S(w) + price(w))>>
for w in (0.0, 1.0, best):
    print(w, round(L_S(w), 4), round(price(w), 4),
          round(L_S(w) + price(w), 4))
```

```text
0.0 0.5 0.0 0.5
1.0 0.4467 0.05 0.4967
0.513 0.4527 0.0132 0.4658
```

- fit: A perda média na sequência de treino \(S\). Com uma perda qualquer, \(L_S(\mathbf w) = \frac1m \sum_{i=1}^m \ell(\mathbf w, z_i)\).
  Here: em \(w = 1\), as três perdas são 0,18, 0,18 e 0,98, então 0,4467.
- price: Quanto custa o tamanho do peso.
  Here: em \(w = 1\), 0,05.
- argmin: Não é o menor valor: é o \(w\) em que o menor valor acontece. O código vai experimentando numa grade fina.
  Here: os totais são 0,5 em \(w = 0\), 0,4967 em \(w = 1\) e 0,4658 em \(w = 0.513\).
- out: O que o aprendiz devolve.
  Here: 0,513.
- all: **O peso que faz o melhor meio-termo entre acertar os dados e continuar pequeno.**
  Here: ele paga um pouco de cada coisa, 0,4527 de perda e 0,0132 de preço.
:::

A soma \(f_S(\mathbf w) = L_S(\mathbf w) + \lambda \|\mathbf w\|^2\) é o **objetivo regularizado**.

E o vale? Em qualquer direção de comprimento 1, o preço \(\lambda \|\mathbf w\|^2\) é uma parábola com derivada segunda \(2\lambda\). Então ele acrescenta \(2\lambda\) de curvatura em **todas** as direções. Nas mensagens da noite 1, com \(\lambda = 0.02\), os remanejamentos planos vão de 0,0019 para 0,0419, e o total, que já era íngreme, vai de 0,814 para 0,854. A direção íngreme mal percebe, mas a plana ganha um fundo de verdade, que o jitter não consegue empurrar tão fácil.

[[diagram:penalty]]

O preço também deixa o minimizador **estável**: ele se mexe menos quando os dados mudam um pouco. É por esse caminho que a gente vai: com o tipo certo de perda, dá para provar que o aprendiz, na média, não tem como fazer muito overfitting.

::: fold Mas isso não é a minimização do risco estrutural de novo?
Quase. Pegue as classes encaixadas \(\mathcal H_1 \subset \mathcal H_2 \subset \dots\), com \(\mathcal H_i = \{\mathbf w : \|\mathbf w\|^2 \le i\}\). Se a quantidade de exemplos que cada classe exige cresce com \(i\), cobrar \(\lambda\|\mathbf w\|^2\) é uma versão em escala contínua do “pague mais por uma classe maior” da lição 7a, e a RLM se comporta como a SRM nessa sequência.
:::

## Regressão ridge

Regularização de Tikhonov mais regressão linear com a meia perda quadrática tem nome, **regressão ridge**:

\[ A(S) = \operatorname*{argmin}_{\mathbf w \in \mathbb R^d} \big( \lambda \|\mathbf w\|^2 + L_S(\mathbf w) \big). \]
Tip: Escolha os pesos que mantêm duas coisas pequenas ao mesmo tempo: o erro nas mensagens de treino e o tamanho dos pesos, com \(\lambda\) como o preço do tamanho.

Antes de qualquer álgebra, olhe o que ela faz. A mesma semana, as mesmas mensagens, as mesmas substituições, com \(\lambda = 0.02\):

| noite | erro do ERM | erro da ridge | pesos da ridge (free, gift, prize, bonus, offer) |
|---|---|---|---|
| 1 | 0,384 | 0,322 | 0,37; 0,48; 0,07; 0,42; 0,30 |
| 2 | 0,632 | 0,321 | 0,18; 0,47; −0,05; 0,44; 0,38 |
| 3 | 0,387 | 0,322 | 0,23; 0,48; 0,04; 0,42; 0,48 |
| 4 | 0,485 | 0,323 | 0,16; 0,26; 0,20; 0,42; 0,62 |
| 5 | 0,448 | 0,323 | 0,16; 0,25; 0,23; 0,42; 0,61 |
| 6 | 0,478 | 0,323 | 0,15; 0,24; 0,22; 0,38; 0,67 |

Os trancos sumiram. Os pesos ainda passeiam, mas alguns décimos em vez de cerca de dez, e o erro em produção fica coladinho no melhor, 0,320. Funcionou nesta semana, com um \(\lambda\) que caiu do céu. Para prometer alguma coisa sobre uma noite comum, é preciso tirar uma média sobre as noites, e isso vem daqui a pouco.

### De onde saem esses números

Você resolve como os mínimos quadrados da lição 9b, igualando o gradiente a zero, e chega a um sistema linear com os mesmos \(A = \sum_i \mathbf x_i \mathbf x_i^\top\) e \(\mathbf b = \sum_i y_i \mathbf x_i\). (A matriz \(A\) e o aprendiz \(A(S)\) dividem a mesma letra, mas o aprendiz sempre anda com o argumento.)

::: formula
\[ \big( \part{price}{2 \lambda m I} + \part{a}{A} \big)\, \part{w}{\mathbf w} = \part{b}{\mathbf b} \]

```python
S, lam = [(0.4, 1), (-0.4, -1), (0.4, -1)], 0.05
m = len(S)
<<a|A = sum(x * x for x, _ in S)>>
<<b|b = sum(y * x for x, y in S)>>
<<price|price = 2 * lam * m>>
<<w|w = b / (price + A)>>
print(round(A, 2), round(b, 2), round(price, 2))
print(round(w, 4))
```

```text
0.48 0.4 0.3
0.5128
```

- a: Uma tabela que mede com que frequência as palavras \(j\) e \(k\) aparecem juntas, \(\sum_i x_{i,j} x_{i,k}\). Com uma palavra só, é um número.
  Here: \(0.16 \cdot 3 = 0.48\).
- b: Quanto cada palavra puxa para o spam: as mensagens somadas, cada uma com o sinal do rótulo.
  Here: \(0.4 + 0.4 - 0.4 = 0.4\).
- price: \(I\) é a matriz identidade, com 1 na diagonal e 0 no resto. Então isto soma \(2\lambda m\) a cada entrada da diagonal de \(A\).
  Here: \(2 \cdot 0.05 \cdot 3 = 0.3\).
- w: Resolva o sistema. Com uma palavra só, é uma divisão.
  Here: \(0.4 / 0.78 \approx 0.5128\), o ponto que a busca na grade achou.
- all: **O sistema dos mínimos quadrados, com \(2\lambda m\) somado na diagonal.**
  Here: \(0.78\,w = 0.4\).
:::

Esse \(2\lambda m\) na diagonal também quer dizer que existe **sempre exatamente uma resposta**, até para palavras gêmeas: \(\mathbf w = (2\lambda m I + A)^{-1} \mathbf b\), para todo \(\lambda > 0\). Ali a lição 9b precisava da pseudoinversa, mas a ridge nunca precisa.

::: romanesco
Afaste-se da resposta da ridge por um \(\boldsymbol\Delta\) qualquer, e o objetivo sobe pelo menos \(\lambda \|\boldsymbol\Delta\|^2\). O objetivo tem uma curvatura mínima, e quem escolheu foi você. Mais adiante, é só dessa conta que sai o argumento de estabilidade inteiro.
:::

::: fold O enunciado completo, a dedução e a prova
**Afirmação (a ridge sempre tem uma solução).** Para todo \(\lambda > 0\), a matriz \(2\lambda m I + A\) é invertível, todos os autovalores dela são pelo menos \(2\lambda m\), e \(\mathbf w = (2\lambda m I + A)^{-1} \mathbf b\) é o único minimizador do objetivo da ridge.

O truque: \(A\) não consegue puxar nenhum autovalor para baixo de zero, então o \(2\lambda m\) levanta todos eles acima de zero.

**O gradiente.** O gradiente de \(\lambda\|\mathbf w\|^2\) é \(2\lambda \mathbf w\). Pela regra da cadeia, o gradiente de um termo da perda é \((\langle \mathbf w, \mathbf x_i \rangle - y_i)\, \mathbf x_i\), em que o \(\tfrac12\) já cortou o 2.

::: formula
\[ \part{grad}{\nabla f_S(\mathbf w)} = \part{price}{2 \lambda \mathbf w} + \part{avg}{\frac1m \sum_{i=1}^m} \part{term}{(\part{miss}{\langle \mathbf w, \mathbf x_i \rangle - y_i})\, \mathbf x_i} \]

```python
S, lam, w = [(0.4, 1), (-0.4, -1), (0.4, -1)], 0.05, 1.0
<<miss|misses = [w * x - y for x, y in S]>>
<<term|terms = [e * x for e, (x, _) in zip(misses, S)]>>
<<price|price = 2 * lam * w>>
<<grad|grad>> = price + <<avg|sum(terms) / len(S)>>
print(round(grad, 4))
```

```text
0.1267
```

- miss: O quanto o score da mensagem \(i\) fica longe do rótulo dela.
  Here: em \(w = 1\): \(-0.6\), \(0.6\) e \(1.4\).
- term: O desvio vezes a própria mensagem.
  Here: \(-0.24\), \(-0.24\) e \(0.56\).
- avg: Tire a média deles.
  Here: \(0.08 / 3 \approx 0.0267\).
- price: A inclinação do preço, que aponta para longe do zero.
  Here: \(2 \cdot 0.05 \cdot 1 = 0.1\).
- grad: Uma derivada parcial por peso, apontando morro acima.
  Here: 0,1267, então \(w = 1\) está alto demais.
- all: **A inclinação do preço mais a inclinação média das perdas.**
  Here: \(0.1 + 0.0267\).
:::

Multiplique \(\nabla f_S(\mathbf w) = \mathbf 0\) por \(m\). Como \(\sum_i \mathbf x_i \langle \mathbf x_i, \mathbf w \rangle = A\mathbf w\), o que sobra é \((2\lambda m I + A)\,\mathbf w = \mathbf b\).

*Prova da afirmação.* Primeiro a invertibilidade, depois que a solução é mesmo o mínimo.
::: steps
**\(A\) é semidefinida positiva**, o que quer dizer \(\mathbf v^\top A \mathbf v \ge 0\) para todo \(\mathbf v\).
Why: \(\mathbf v^\top A \mathbf v = \sum_i \mathbf v^\top \mathbf x_i \mathbf x_i^\top \mathbf v = \sum_i \langle \mathbf v, \mathbf x_i \rangle^2\), uma soma de quadrados.
**Então \(\mathbf v^\top (2\lambda m I + A)\, \mathbf v \ge 2\lambda m \|\mathbf v\|^2\).**
Why: o lado esquerdo é \(2\lambda m \|\mathbf v\|^2 + \mathbf v^\top A \mathbf v\).
**A matriz é invertível.**
Why: se \((2\lambda m I + A)\mathbf v = \mathbf 0\), o lado esquerdo ali de cima é 0, então \(2\lambda m \|\mathbf v\|^2 \le 0\) e \(\mathbf v = \mathbf 0\). Uma matriz quadrada que só manda o \(\mathbf 0\) para o \(\mathbf 0\) é invertível.
**Todo autovalor \(\mu\) é pelo menos \(2\lambda m\).**
Why: para um autovetor unitário \(\mathbf v\), \(\mu = \mathbf v^\top (2\lambda m I + A) \mathbf v \ge 2\lambda m\).
:::

Agora afaste-se de um ponto \(\mathbf w\) qualquer por \(\boldsymbol\Delta\), como fez a lição 9b:

::: formula
\[ \part{new}{f_S(\mathbf w + \boldsymbol\Delta)} = \part{old}{f_S(\mathbf w)} + \part{slope}{\langle \nabla f_S(\mathbf w), \boldsymbol\Delta \rangle} + \part{bend}{\frac{1}{2m} \sum_{i=1}^m \langle \boldsymbol\Delta, \mathbf x_i \rangle^2} + \part{price}{\lambda \|\boldsymbol\Delta\|^2} \]

```python
S, lam = [(0.4, 1), (-0.4, -1), (0.4, -1)], 0.05
m = len(S)
f = lambda w: (sum((w * x - y) ** 2 for x, y in S) / 2 / m
               + lam * w * w)
w, d = 1.0, -0.5
<<old|old = f(w)>>
grad = 2 * lam * w + sum((w * x - y) * x for x, y in S) / m
<<slope|slope = grad * d>>
<<bend|bend = sum((d * x) ** 2 for x, _ in S) / (2 * m)>>
<<price|price = lam * d * d>>
<<new|new = f(w + d)>>
print(round(new, 4), round(old + slope + bend + price, 4))
```

```text
0.4658 0.4658
```

- old: Onde você está.
  Here: \(f_S(1) = 0.4967\).
- slope: A mudança de primeira ordem: inclinação vezes o passo.
  Here: \(0.1267 \cdot (-0.5) \approx -0.063\).
- bend: O quanto as perdas se curvam para cima. Esse termo nunca é negativo.
  Here: \(0.25 \cdot 0.08 = 0.02\).
- price: O quanto o preço se curva para cima.
  Here: \(0.05 \cdot 0.25 = 0.0125\).
- new: Onde você vai parar.
  Here: \(f_S(0.5) = 0.4658\).
- all: **Valor novo = valor antigo + termo da inclinação + dois termos que só sobem.**
  Here: os dois lados dão 0,4658.
:::

Isso é uma igualdade, e não uma aproximação: \(\lambda\|\mathbf w + \boldsymbol\Delta\|^2 = \lambda\|\mathbf w\|^2 + 2\lambda \langle \mathbf w, \boldsymbol\Delta \rangle + \lambda\|\boldsymbol\Delta\|^2\), e cada perda é uma parábola, sem nada além do termo quadrático. Na solução do sistema o gradiente é zero, então \(f_S(\mathbf w + \boldsymbol\Delta) - f_S(\mathbf w) \ge \lambda \|\boldsymbol\Delta\|^2\), que é estritamente positivo para todo \(\boldsymbol\Delta \ne \mathbf 0\). Portanto ela é o único minimizador. \(\blacksquare\)
:::

::: fold O programa por trás das duas tabelas
`fit` pendura cada rótulo no fim da mensagem, monta o sistema \([\,2\lambda m I + A \mid \mathbf b\,]\) e resolve por eliminação de Gauss–Jordan: divide uma linha pelo elemento da diagonal, subtrai múltiplos dela das outras para zerar aquela coluna e repete para todas as colunas. Com `lam = 0`, são os mínimos quadrados puros.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

def fit(S, lam):
    X, k = [x + [y] for x, y in S], 2 * lam * len(S)
    M = [[sum(r[i] * r[j] for r in X) + k * (i == j)
          for j in range(6)] for i in range(5)]
    for c in range(5):
        M[c] = [v / M[c][c] for v in M[c]]
        for r in set(range(5)) - {c}:
            M[r] = [v - M[r][c] * p for v, p in zip(M[r], M[c])]
    return [row[5] for row in M]

L_D = lambda w: (.16 * sum(w) ** 2 + .0016 * sum(v * v for v in w)
                 - .48 * sum(w) + 1) / 2
rng = random.Random(16)
S = [draw(rng) for _ in range(20)]
for night in range(1, 7):
    for lam in (0, 0.02):
        w = fit(S, lam)
        print(night, [round(v, 2) for v in w], round(L_D(w), 3))
    for i in rng.sample(range(20), 3):
        S[i] = draw(rng)
```
:::

## Agora troque uma mensagem

Está na hora de dizer, com precisão, o que deu errado na noite 2. Os pesos do ERM custaram 0,202 nas próprias vinte mensagens e 0,632 em mensagens novas. Um aprendiz **faz overfitting** quando o risco verdadeiro dele, \(L_{\mathcal D}(A(S))\), é muito maior que o risco empírico, \(L_S(A(S))\). Daqui para a frente a gente olha essa diferença na média de todas as sequências de treino que poderiam ter chegado por e-mail: a **diferença de overfitting**, \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A(S)) - L_S(A(S))]\). (\(S \sim \mathcal D^m\) é o “\(m\) exemplos independentes de \(\mathcal D\)” da lição 2.)

Isso fala de médias, e não desta noite, e para calcular é preciso ter a distribuição inteira, que você não tem. Então aqui vai uma pergunta com outra cara, que dá para contar na mão: **quanto o aprendiz muda de opinião sobre uma mensagem quando treina sem ela?**

Pegue uma sequência de treino \(S = (z_1, \dots, z_m)\) e mais um exemplo novo, \(z'\). A **sequência com troca** é \(S\) com o \(i\)-ésimo exemplo trocado pelo novo:

\[ S^{(i)} = (z_1, \dots, z_{i-1}, z', z_{i+1}, \dots, z_m). \]

Treine nas duas e olhe para a mensagem que foi jogada fora, \(z_i\). A **mudança na troca** é \(\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)\): o que o aprendiz que nunca viu \(z_i\) paga nela, menos o que paga o aprendiz que treinou com ela. (No primeiro laboratório você viu os pesos irem longe. O que conta aqui é outra coisa: quanto a mais você paga na mensagem que tirou.)

O esperado é que isso dê zero ou mais, porque ter visto uma mensagem devia ajudar nessa mensagem. E um valor grande quer dizer que a resposta sobre \(z_i\) depende de ter visto a própria \(z_i\), o que tem cheiro de overfitting.

Agora faça na mão, no menor mundo que existe. Um boletim vai para todo mundo, com as mesmas palavras toda vez. Metade dos leitores diz que é spam (\(+1\)) e a outra metade diz que é ok (\(-1\)): uma moeda honesta. A mensagem é só \(x = 1\), então o filtro é um peso só, e os mínimos quadrados fazem dele a média dos rótulos de treino. Treine com \(m = 2\) deles.

[[lab-swap]]

## O que uma troca mede

Você calculou um lado de uma equação trocando mensagens. O outro lado, a diferença, precisava do risco verdadeiro. Os dois deram o mesmo número, e o motivo cabe em três passos.

[[diagram:exchange]]

**Um: uma mensagem nova e a mensagem que saiu na troca são igualmente desconhecidas.** \(S\) e \(z'\) são \(m + 1\) sorteios independentes da mesma fonte, então não faz diferença qual deles a gente deixa de reserva. A linha de cima, “treine em \(S\), teste numa mensagem nova”, tem a mesma média que a linha de baixo, “treine em \(S^{(i)}\), teste em \(z_i\)”. A média da linha de cima é o risco verdadeiro.

**Dois: a perda de treino é a perda em cada mensagem \(i\), com ela dentro do treino, na média sobre \(i\).** Uma média na sequência de treino é só isso.

**Três: subtraia.** Na média, o risco verdadeiro menos a perda de treino é a perda em \(z_i\) quando ela fica de fora menos a perda em \(z_i\) quando ela fica dentro. Portanto, **a mudança média numa troca é exatamente o overfitting médio.**

Em nenhum desses passos o aprendiz precisou ser estável. Vale para qualquer aprendiz, até para um que pula sem parar. O que a estabilidade faz é deixar esse número pequeno. O enunciado exato é este:

**Teorema (a identidade da troca: regras estáveis não fazem overfitting).** Seja \(\mathcal D\) uma distribuição, seja \(S = (z_1, \dots, z_m) \sim \mathcal D^m\), seja \(z' \sim \mathcal D\) independente de \(S\), e seja \(i\) sorteado uniformemente em \([m] = \{1, \dots, m\}\), de forma independente dos dois. Então, para todo aprendiz determinístico \(A\), sempre que as esperanças existem,

::: formula
\[ \begin{aligned} &\part{gap}{\mathbb E_{S}} \big[ \part{true}{L_{\mathcal D}(A(S))} - \part{train}{L_S(A(S))} \big] \\ &= \part{avg}{\mathbb E_{S, z', i}} \big[ \part{without}{\ell(A(S^{(i)}), z_i)} - \part{with}{\ell(A(S), z_i)} \big] \end{aligned} \]

```python
from itertools import product

A = lambda S: sum(S) / len(S)
loss = lambda w, y: (w - y) ** 2 / 2
<<true|L_D = lambda w: (loss(w, 1) + loss(w, -1)) / 2>>
<<train|L_S = lambda w, S: sum(loss(w, y) for y in S) / len(S)>>
m, gap, changes = 2, [], []
for S in product((1, -1), repeat=m):
    <<gap|gap.append(L_D(A(S)) - L_S(A(S), S))>>
    for z_new, i in product((1, -1), range(m)):
        S_i = S[:i] + (z_new,) + S[i + 1:]
        <<without|without = loss(A(S_i), S[i])>>
        <<with|with_it = loss(A(S), S[i])>>
        <<avg|changes.append(without - with_it)>>
print(sum(gap) / len(gap), sum(changes) / len(changes))
```

```text
0.5 0.5
```

- true: O risco verdadeiro do peso treinado: a perda dele numa mensagem nova.
  Here: um rótulo novo é \(+1\) ou \(-1\), meio a meio.
- train: A perda de treino do mesmo peso.
  Here: para \(S\) = (spam, spam), \(w = 1\) e \(L_S = 0\).
- gap: Verdadeiro menos treino, na média de todas as sequências de treino.
  Here: as quatro diferenças são 1, 0, 0 e 1.
- without: O que o aprendiz que treinou em \(S^{(i)}\), sem \(z_i\), paga em \(z_i\).
  Here: o número do “depois”, o da frase embaixo da sua grade.
- with: O que o aprendiz que treinou com \(z_i\) paga nela.
  Here: o número do “antes”, o da mesma frase.
- avg: A subtração dos dois, na média da sequência de treino, do exemplo novo e da posição.
  Here: as suas dezesseis células.
- all: **Na média, o risco verdadeiro passa da perda de treino exatamente o quanto cresce a perda num exemplo quando ele sai na troca.**
  Here: 0,5 dos dois lados.
:::

Repare no que não apareceu em momento nenhum: tamanho de classe, dimensão VC, convergência uniforme. Isso responde à pergunta que a lição 12b deixou em aberto. Sim, um aprendiz pode generalizar porque fica quieto no lugar: se trocar uma mensagem quase não muda o que ele paga nela, a diferença dele é pequena, na média.

::: fold A prova completa, em quatro passos
*Prova.* Reescreva cada um dos dois termos da esquerda e depois subtraia.
Para um aprendiz aleatorizado, condicione nos bits aleatórios dele. As esperanças existem quando a perda é limitada, ou quando só há um número finito de exemplos possíveis (e o aprendiz escolhe uma resposta para cada sequência de treino).

::: steps
**O risco verdadeiro é uma perda no exemplo novo.** \(\mathbb E_S[L_{\mathcal D}(A(S))] = \mathbb E_{S, z'}[\ell(A(S), z')]\).
Why: fixe \(S\), de modo que \(A(S)\) é uma hipótese fixa. \(z'\) é independente de \(S\), então continua sendo um sorteio de \(\mathcal D\), e \(\mathbb E_{z'}[\ell(A(S), z')] = L_{\mathcal D}(A(S))\) pela definição do risco verdadeiro. Depois tire a média em \(S\).
**Troque os lugares.** Para cada \(i\) fixo, \(\mathbb E_{S, z'}[\ell(A(S), z')] = \mathbb E_{S, z'}[\ell(A(S^{(i)}), z_i)]\).
Why: a distribuição conjunta de \((z_1, \dots, z_m, z')\) é um produto de \(m + 1\) fatores idênticos, então ela não muda quando as posições \(i\) e \(m + 1\) trocam de lugar. A troca transforma \(S\) em \(S^{(i)}\) e \(z'\) em \(z_i\). Logo, \((S^{(i)}, z_i)\) tem exatamente a mesma distribuição de \((S, z')\). Isso vale para cada \(i\), então vale na média sobre \(i \sim U(m)\), em que \(U(m)\) é a distribuição uniforme em \([m]\).
**O risco empírico é uma perda no exemplo \(i\).** \(\mathbb E_S[L_S(A(S))] = \mathbb E_{S, i}[\ell(A(S), z_i)]\).
Why: \(L_S(A(S)) = \frac1m \sum_{i=1}^m \ell(A(S), z_i)\), e uma média sobre \(i\) com pesos \(1/m\) é uma esperança sobre \(i \sim U(m)\). Incluir \(z'\) na média não muda nada, porque ele não é usado.
**Subtraia.** A diferença é igual a \(\mathbb E_{S, z', i}[\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)]\). \(\blacksquare\)
Why: a subtração de duas esperanças é a esperança da subtração.
:::
:::

::: fold A mesma troca com a ridge, e uma conferida maior
No mundo das três mensagens, com \(\lambda = 0.05\), troque a mensagem marcada como ok, \(z_3 = (0.4, -1)\), por \(z' = (0.4, +1)\). A ridge passa de \(w = 0.5128\) para \(w = 1.5385\), e a perda em \(z_3\) vai de 0,7262 para 1,3047, uma mudança de 0,5786.

[[diagram:replace-one]]

```python
S, lam, z_new, i = [(.4, 1), (-.4, -1), (.4, -1)], .05, (.4, 1), 2
loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2

def A(S):
    a, b = sum(x * x for x, _ in S), sum(x * y for x, y in S)
    return b / (a + 2 * lam * len(S))

S_i = S[:i] + [z_new] + S[i + 1:]
w, w_i, z_i = A(S), A(S_i), S[i]
print(round(w, 4), round(w_i, 4))
print(round(loss(w_i, z_i), 4), round(loss(w, z_i), 4),
      round(loss(w_i, z_i) - loss(w, z_i), 4))
```

Ele imprime `0.5128 1.5385` e depois `1.3047 0.7262 0.5786`.

Agora o próprio teorema num aprendiz que faz overfitting. O **mundo de uma palavra** é o mundo da campanha só com “free” e sem jitter: \(x = 0.4\,y\) com probabilidade 0,8 e \(-0.4\,y\) no resto das vezes. Ali \(L_{\mathcal D}(w) = \tfrac12 (0.16 w^2 - 0.48 w + 1)\), e, como \(x^2 = 0.16\) sempre, o ERM é \(w = \sum_i x_i y_i / (0.16\, m)\). Tome \(m = 5\) e meça os dois lados:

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
    gap += L_D(w) - sum(loss(w, s) for s in S) / m
    swap += loss(w_i, S[i]) - loss(w, S[i])
print(round(gap / N, 3), round(swap / N, 3))
```

Ele imprime `0.128 0.128`. Uma contagem exata sobre quantas mensagens apontam para o lado certo dá \(\mathbb E[L_{\mathcal D}] = 0.384\) e \(\mathbb E[L_S] = 0.256\), uma diferença de exatamente 0,128.
:::

## Estável não quer dizer bom

Quando a mudança na troca é pequena, o aprendiz merece um nome. **Estável** quer dizer: trocar uma mensagem custa, na média, no máximo um número pequeno, e esse número não cresce conforme chegam mais mensagens. No mundo da campanha com vinte mensagens, o número do ERM é cerca de 0,18.

**Definição (estabilidade na troca de um exemplo, em média; em inglês, *on-average-replace-one stability*).** Um aprendiz \(A\) é **estável na troca de um, em média, com taxa \(\varepsilon(m)\)** quando, qualquer que seja a distribuição \(\mathcal D\), a mudança esperada na troca não passa de \(\varepsilon(m)\):

::: formula
\[ \begin{aligned} &\part{avg}{\mathbb E_{\part{draw}{(S, z') \sim \mathcal D^{m+1},\; i \sim U(m)}}} \big[ \part{without}{\ell(A(S^{(i)}), z_i)} \\ &\qquad\qquad - \part{with}{\ell(A(S), z_i)} \big] \le \part{rate}{\varepsilon(m)}. \end{aligned} \]

- with: O que o aprendiz paga na mensagem \(z_i\) depois de treinar com ela.
  Here: a ridge no mundo das três mensagens paga 0,7262 em \(z_3\).
- without: O que ele paga na mesma mensagem depois que você troca essa mensagem pela nova, \(z'\), e treina de novo.
  Here: 1,3047, então essa troca custa 0,5786.
- draw: Tudo o que fica por conta da sorte: \(m\) mensagens de treino e uma reserva vindas do mesmo e-mail, e a posição que você troca.
  Here: no mundo da campanha, \(m = 20\) mensagens de treino, uma reserva e uma das 20 posições.
- avg: Uma troca pode dar sorte ou azar, então tire a média da mudança em tudo isso.
  Here: para o ERM na campanha, cerca de 0,18.
- rate: A folga que você promete para \(m\) mensagens, e que nunca cresce quando \(m\) cresce.
  Here: o \(\varepsilon(20)\) do ERM não pode ser menor que cerca de 0,18, porque a campanha é uma das distribuições que ele tem que cobrir.
- all: Troque uma mensagem de treino por uma nova, treine outra vez e olhe a mensagem que você tirou: na média, a perda nela piora no máximo \(\varepsilon(m)\), qualquer que seja a distribuição \(\mathcal D\).
:::

Aqui, \(i \sim U(m)\) diz que a posição \(i\) é sorteada uniformemente entre 1 e \(m\), e a taxa \(\varepsilon : \mathbb N \to \mathbb R\) tem que ser monotonicamente decrescente: mais mensagens nunca aumentam a folga.

A gente vai dizer só **estável**. Pelo teorema, a diferença de overfitting de um aprendiz estável é no máximo \(\varepsilon(m)\): na média, ser estável e não fazer overfitting são a mesma coisa.

::: talk
**Estável:** Eu sempre respondo \(\mathbf w = \mathbf 0\). Troque a mensagem que quiser: a minha mudança na troca é exatamente zero.

**Certeiro:** Você dá score 0 para todas as mensagens. No mundo da campanha, isso é um erro em produção de 0,5.

**Estável:** Toda santa noite. Sem tranco, sem surpresa e sem diferença de overfitting nenhuma.

**Certeiro:** E sem aprendizado nenhum. O meu último filtro ERM pelo menos se ajustou às vinte mensagens dele.

**Estável:** E depois disse 0,202 para a chefe e entregou 0,632.

**Certeiro:** Está bem. Nenhum de nós dois serve muito sozinho.
:::

Um bom aprendiz tem que **se ajustar** aos dados, ou seja, ter perda de treino baixa, e tem que ser **estável**. O preço \(\lambda\) é o botão que escolhe entre as duas coisas. Agora é acertar esse ajuste.

::: fold Que cara uma taxa pode ter
Mais adiante vão aparecer taxas como \(2\rho^2/(\lambda m)\), em que \(\rho\) é o limite de velocidade da perda, da lição 12b. Com \(\rho = 0.4\), \(\lambda = 0.05\) e \(m = 20\), isso dá \(2 \cdot 0.16 / 1 = 0.32\), e dobrar \(m\) corta a taxa pela metade.
:::

## Conserte o bug

A chefe quer duas promessas antes de um \(\lambda\) entrar na tarefa noturna, as duas sobre o que acontece numa noite, na média:

1. Na média, a perda de treino que você mostra para ela pode pintar o filtro no máximo 0,03 melhor do que ele é: uma diferença de overfitting esperada de no máximo 0,03.
2. O erro em produção esperado deve ser no máximo 0,34.

Nenhuma das duas dá para ler numa noite só. Mas o teorema entrega as duas, porque transforma o erro em produção esperado em duas coisas que você consegue medir com mensagens de treino e mensagens colocadas na troca. O seu mundo do boletim é pequeno o bastante para conferir tudo:

::: formula
\[ \begin{aligned} &\part{prod}{\mathbb E_S[L_{\mathcal D}(A(S))]} \\ &= \part{fit}{\mathbb E_S[L_S(A(S))]} \\ &\quad + \mathbb E_{S, z', i}\big[ \part{change}{\ell(A(S^{(i)}), z_i)} \\ &\qquad\qquad\qquad \part{change}{-\, \ell(A(S), z_i)} \big] \end{aligned} \]

```python
from itertools import product

A = lambda S: sum(S) / len(S)
loss = lambda w, y: (w - y) ** 2 / 2
fit, change, prod = [], [], []
for S in product((1, -1), repeat=2):
    w = A(S)
    <<prod|prod.append((loss(w, 1) + loss(w, -1)) / 2)>>
    <<fit|fit.append(sum(loss(w, y) for y in S) / 2)>>
    for z, i in product((1, -1), (0, 1)):
        S_i = S[:i] + (z,) + S[i + 1:]
        <<change|change.append(loss(A(S_i), S[i]) - loss(w, S[i]))>>
mean = lambda v: sum(v) / len(v)
print(mean(fit), mean(change), mean(fit) + mean(change))
print(mean(prod))
```

```text
0.25 0.5 0.75
0.75
```

- fit: A **perda de treino esperada**: a perda da resposta do próprio aprendiz nas próprias mensagens, na média das sequências de treino.
  Here: 0; 0,5; 0,5 e 0, então 0,25.
- change: A mudança esperada na troca, que pelo teorema é a diferença esperada.
  Here: as suas dezesseis células, 0,5.
- prod: O erro em produção esperado: o risco verdadeiro do filtro treinado, na média das sequências de treino. O código só consegue calcular porque foi ele que construiu o mundo.
  Here: 1, 0,5, 0,5 e 1, então 0,75.
- all: **Erro em produção esperado = perda de treino esperada + mudança esperada na troca.** É o teorema com a perda de treino passada para o outro lado.
  Here: \(0.25 + 0.5 = 0.75\).
:::

A mesma medição na campanha, para o ERM, em 20.000 sequências de treino simuladas, de vinte mensagens cada:

| perda de treino | mudança na troca | as duas somadas | erro em produção, pela fórmula |
|---|---|---|---|
| 0,240 | 0,184 | 0,424 | 0,425 |

Ou seja, o ERM quebra as duas promessas: a diferença dele é seis vezes a permitida, e o erro em produção passa longe de 0,34. (As duas últimas colunas diferem pelo ruído da simulação.)

::: fold O programa por trás dos números da campanha
Muito raramente, cerca de uma vez em 100.000 sorteios, vinte mensagens deixam um empate: muitos vetores de pesos se ajustam igualmente bem a elas. O ERM precisa de uma regra para isso, e o teorema vale com qualquer regra fixa. Este programa acrescenta um preço quase zero, que escolhe mais ou menos a resposta mais curta entre as empatadas.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

def train(S, lam):
    X, k = [x + [y] for x, y in S], 2 * lam * len(S)
    M = [[sum(r[i] * r[j] for r in X) + k * (i == j)
          for j in range(6)] for i in range(5)]
    for c in range(5):
        if abs(M[c][c]) < 1e-9:
            return train(S, 1e-8)
        M[c] = [v / M[c][c] for v in M[c]]
        for r in set(range(5)) - {c}:
            M[r] = [v - M[r][c] * p for v, p in zip(M[r], M[c])]
    return [row[5] for row in M]

loss = lambda w, z: (sum(a * b for a, b in zip(w, z[0]))
                     - z[1]) ** 2 / 2
L_D = lambda w: (.16 * sum(w) ** 2 + .0016 * sum(v * v for v in w)
                 - .48 * sum(w) + 1) / 2
rng, m, N, lam = random.Random(1), 20, 20_000, 0
fit = change = prod = 0
for _ in range(N):
    S, z = [draw(rng) for _ in range(m)], draw(rng)
    i = rng.randrange(m)
    w, w_i = train(S, lam), train(S[:i] + [z] + S[i + 1:], lam)
    fit += sum(loss(w, s) for s in S) / m / N
    change += (loss(w_i, S[i]) - loss(w, S[i])) / N
    prod += L_D(w) / N
print(round(fit, 3), round(change, 3))
print(round(fit + change, 3), round(prod, 3))
```

Ele imprime `0.24 0.184` e depois `0.424 0.425`.
:::

Agora é com você. O laboratório faz essa medição para o \(\lambda\) que você escolher, em 20.000 noites simuladas. O tempo no simulador é dividido com mais gente, então cada campanha ganha quatro medições, e depois você assina um \(\lambda\). Uma campanha só conta se a sua primeira assinatura cumprir as duas promessas dela. Três campanhas seguidas, e o filtro vai para o ar.

[[lab-act2]]

## Assinado

::: recap
1. O ERM pode ser **instável**: onde a perda de treino tem um vale quase plano, umas poucas mensagens novas levam o mínimo para longe, e a produção paga pelos pesos enormes.
2. A **RLM** minimiza \(L_S(\mathbf w) + R(\mathbf w)\). Com \(R = \lambda\|\mathbf w\|^2\) e a meia perda quadrática, ela é a **regressão ridge**, \((2\lambda m I + A)\mathbf w = \mathbf b\), que sempre tem solução, e o objetivo sobe pelo menos \(\lambda\|\boldsymbol\Delta\|^2\) quando se afasta da resposta.
3. Para todo aprendiz, a diferença esperada é *igual* à mudança esperada na troca. **Estável com taxa \(\varepsilon(m)\)** quer dizer que essa mudança é no máximo \(\varepsilon(m)\), qualquer que seja a distribuição.
4. Então o erro em produção esperado é a perda de treino esperada mais a mudança esperada, e \(\lambda\) é o botão entre as duas: pequeno demais, o aprendiz pula; grande demais, ele para de se ajustar aos dados.
:::

O filtro vai para o ar e os pesos sossegam. Aí a auditora lê o seu certificado. “Certificado com base em quais e-mails?”, ela pergunta. “De onde saíram essas 20.000 noites?”

Do simulador, um programa que joga as moedas da própria campanha. **As suas promessas são fatos sobre o simulador.** A sala de correio recebe uma noite de verdade por vez, a campanha de verdade não conta como joga as moedas dela, e a campanha do mês que vem vai ser outra de qualquer jeito. Será que dá para saber que o preço deixa um aprendiz estável *antes* de ver a distribuição, para todas as distribuições de uma vez, a partir de números que você conhece de verdade? Essa é a próxima lição.

## Ainda com fôlego?

### Três coisas que o pessoal diz

::: questions
**A regularização funciona porque pesos pequenos são bons?** Não, a graça não é o peso ser pequeno. O preço acrescenta curvatura \(2\lambda\) em todas as direções, o que pesa nas direções planas, que os dados não conseguem decidir, e quase não pesa no resto. O que você ganha é estabilidade.

**Um aprendiz estável é um bom aprendiz?** Sozinho, não. Você já conheceu o filtro que sempre responde zero. A estabilidade limita a diferença, e a perda de treino ainda tem que ser pequena.

**A estabilidade é só um indício de que o aprendiz generaliza?** Na média, não é indício nenhum, é uma identidade, para qualquer aprendiz e qualquer distribuição, incluindo o filtro com perda hinge da lição 12b.
:::

### Teste o que ficou

::: pencil
O aprendiz constante sempre devolve \(\mathbf w = \mathbf 0\). Quais são a taxa de estabilidade dele, a diferença de overfitting esperada e o risco verdadeiro no mundo da campanha? Agora rode a ridge numa sequência de treino fixa e faça \(\lambda \to \infty\). Para onde vai \(A(S)\), o que acontece com a perda de treino e com a mudança na troca, e qual das duas promessas não se cumpre?

:::: answer Confira
A mudança na troca dele é exatamente 0, então a taxa é 0 e a diferença é 0, e o risco verdadeiro dele no mundo da campanha é 0,5. Quando \(\lambda \to \infty\), \((2\lambda m I + A)^{-1}\mathbf b \to \mathbf 0\). A perda de treino vai para \(L_S(\mathbf 0) = \tfrac12\) (porque \(y^2 = 1\)), e a mudança na troca vai para 0, porque as duas saídas vão para \(\mathbf 0\). A promessa 1 se cumpre e a promessa 2 não: 0,5 está acima de 0,34. Perfeitamente estável, e não se ajusta a coisa nenhuma.
::::
:::

::: pencil
Que propriedade dos \(m + 1\) exemplos faz \(\mathbb E[\ell(A(S), z')] = \mathbb E[\ell(A(S^{(i)}), z_i)]\) ser verdade? Agora suponha que \(z'\) viesse de outra distribuição \(\mathcal D'\), digamos, só spam, enquanto \(S \sim \mathcal D^m\). Que passo da prova quebra, e o que o lado direito passa a medir?

:::: answer Confira
Eles são independentes e identicamente distribuídos, então a distribuição conjunta deles é um produto de fatores idênticos e não muda quando as posições \(i\) e \(m + 1\) trocam de lugar. Com \(z' \sim \mathcal D'\), o primeiro passo dá \(\mathbb E[L_{\mathcal D'}(A(S))]\), e não o risco verdadeiro sob \(\mathcal D\), e a troca de lugares não vale, porque \(S^{(i)}\) já não tem a distribuição \(\mathcal D^m\). O lado direito passa a medir quanto a entrada de um exemplo de \(\mathcal D'\) mexe com o aprendiz, e não a diferença de overfitting dele.
::::
:::

### Um problema

::: pencil
**Ser estável e quase minimizar o risco empírico já basta.** Um aprendiz é um **minimizador assintótico do risco empírico** com taxa \(\varepsilon_2(m)\) se, para toda \(\mathcal D\), \(\mathbb E_{S \sim \mathcal D^m}[L_S(A(S)) - \min_{h \in \mathcal H} L_S(h)] \le \varepsilon_2(m)\). Ele **aprende** \(\mathcal H\) com taxa \(\varepsilon(m)\) se \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D}(h)] \le \varepsilon(m)\) para toda \(\mathcal D\). Prove: se \(A\) é estável com taxa \(\varepsilon_1(m)\) e é um minimizador assintótico do risco empírico com taxa \(\varepsilon_2(m)\), então ele aprende \(\mathcal H\) com taxa \(\varepsilon_1(m) + \varepsilon_2(m)\).
:::

::: fold Três dicas, uma de cada vez
1. Escreva \(L_{\mathcal D}(A(S)) - \min_h L_{\mathcal D}(h)\) como uma soma de três subtrações, passando por \(L_S(A(S))\) e por \(\min_h L_S(h)\).
2. O teorema resolve a primeira, e a definição nova resolve a segunda.
3. Para a terceira, \(\min_h L_S(h) \le L_S(h')\) para qualquer \(h'\) fixo.
:::

::: fold Confira a sua prova
Separe:

\[ \begin{aligned} L_{\mathcal D}(A(S)) - \min_h L_{\mathcal D}(h) &= \big[ L_{\mathcal D}(A(S)) - L_S(A(S)) \big] + \big[ L_S(A(S)) - \min_h L_S(h) \big] \\ &\quad + \big[ \min_h L_S(h) - \min_h L_{\mathcal D}(h) \big]. \end{aligned} \]
Tip: A distância até a melhor regra, cortada em três pedaços somando e subtraindo os mesmos termos: o overfitting, o quanto o aprendiz fica longe da menor perda de treino, e como essa menor perda se compara com o melhor erro de verdade.

Tire as esperanças em \(S\). O primeiro colchete é a diferença de overfitting, no máximo \(\varepsilon_1(m)\) porque regras estáveis não fazem overfitting. O segundo é no máximo \(\varepsilon_2(m)\) por definição. Para o terceiro, fixe um \(h'\) qualquer. Então \(\min_h L_S(h) \le L_S(h')\), e \(\mathbb E_S[L_S(h')] = L_{\mathcal D}(h')\) porque \(h'\) não depende de \(S\). Daí \(\mathbb E_S[\min_h L_S(h)] \le L_{\mathcal D}(h')\) para todo \(h'\), portanto é no máximo \(\min_h L_{\mathcal D}(h)\), e o terceiro colchete tem esperança no máximo 0. \(\blacksquare\)
:::

### A mesma semana com um preço mais alto

::: fold Ridge com λ = 0,1
| noite | erro | pesos (free, gift, prize, bonus, offer) |
|---|---|---|
| 1 | 0,321 | 0,29; 0,31; 0,22; 0,29; 0,27 |
| 2 | 0,328 | 0,22; 0,28; 0,17; 0,27; 0,26 |
| 3 | 0,321 | 0,26; 0,31; 0,22; 0,29; 0,31 |
| 4 | 0,321 | 0,24; 0,27; 0,25; 0,30; 0,34 |
| 5 | 0,321 | 0,24; 0,27; 0,26; 0,30; 0,34 |
| 6 | 0,321 | 0,24; 0,26; 0,26; 0,29; 0,35 |

Os pesos ficam perto de 0,3 e mudam alguns centésimos por noite. A curvatura das direções planas passou de 0,0019 para 0,2019, e a do total, de 0,814 para 1,014. Em 3.000 sequências de treino separadas, de vinte mensagens cada, o erro em produção fica em média em cerca de 0,34, contra 0,43 do ERM.
:::
