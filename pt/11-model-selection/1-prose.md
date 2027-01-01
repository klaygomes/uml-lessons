# Seleção de modelos e validação

## Pare de espiar

“Abri um pull request”, disse a sua colega, e dessa vez ele veio com um número.

O filtro com boosting da lição 10a aprende um **decision stump** (um toco de árvore de decisão: uma regra que olha uma feature só) a cada rodada. Depois de \(T\) rodadas, o filtro é uma votação ponderada de \(T\) stumps. A lição 10b mostrou que \(T\) é um botão que você gira: rodadas de menos e a votação fica grosseira demais, rodadas demais e a votação começa a aprender os acidentes das mensagens de treino. Então, onde parar?

O que ela fez foi o sensato. Os usuários tinham rotulado 300 mensagens. Ela treinou com 100 e trancou as outras 200 num **conjunto de teste**: mensagens que o aprendiz (o programa que aprende com os exemplos) nunca vê enquanto treina. Aí rodou 60 rodadas de boosting, o que dá sessenta filtros, um depois de cada rodada, e deu nota aos sessenta naquelas 200.

O filtro depois de 11 rodadas foi o melhor, com 33 erros em 200. “16,5% de erro em e-mails que ficaram de fora do treino.” Todo mundo concordou, e o filtro foi para o ar.

Um mês depois, somando as reclamações, o filtro está errando uns 21% do e-mail.

E o estranho é que ninguém treinou com mensagem de teste, porque as 200 foram sorteadas antes de o treino começar. Então de onde saíram quatro pontos e meio de erro?

Escolher um filtro assim, entre aprendizes ou entre ajustes de um mesmo aprendiz, usando os próprios dados, se chama **seleção de modelos**.

De onde saíram esses pontos dá para descobrir, porque a sala de correio desta lição é uma simulação. As mensagens têm 20 features de sim ou não, sete delas são sinais de alerta, e uma mensagem é spam quando pelo menos quatro das sete estão presentes, só que um rótulo em cada dez vem trocado, porque as pessoas clicam sem prestar atenção. Nenhum filtro consegue errar menos de 10% das vezes aqui (esse piso é o **risco de Bayes**). E, para qualquer filtro, dá para calcular exatamente o **risco verdadeiro**: a chance de ele rotular errado a próxima mensagem que chegar.

## Duas moedas e uma mensagem de teste

Vamos encolher o problema até dar para contar nos dedos. Você tem duas regras, e cada uma erra exatamente metade de todo o e-mail. Na prática são duas moedas, e os erros de uma não têm nada a ver com os da outra. Você também tem **uma** mensagem de teste. Aí fica com a regra que se sair melhor nessa mensagem (qualquer uma, se empatar) e anuncia a nota da regra que ficou.

::: guess
Na média, que taxa de erro o seu relatório mostra?

- 50%: Essa é a verdade sobre as duas regras, só que você não anuncia uma regra escolhida de antemão, anuncia a vencedora.
+ 25%: Isso, olha todos os jeitos que pode dar.
- 0%: Muitas vezes, mas nem sempre, porque tem vez que as duas erram.

---

São quatro resultados igualmente prováveis:

| regra A na mensagem | regra B na mensagem | erro de teste da vencedora |
|---|---|---|
| acerta | acerta | 0 |
| acerta | erra | 0 |
| erra | acerta | 0 |
| erra | erra | 1 |

A média é \(1/4\). Ganhe quem ganhar, a vencedora erra **metade** do e-mail novo, e o relatório diz um quarto, mesmo sem ninguém ter trapaceado.
:::

Jogue uma terceira moeda na mistura e o relatório só dá errado quando as três falham: \(1/8\). Cada regra que você acrescenta deixa o relatório mais bonito, sem deixar regra nenhuma melhor.

Você já conhece isso. É a **maldição do vencedor** da lição 4, em que a regra mais bonita do painel era justamente a que a sorte mais tinha favorecido. Agora aumente para o tamanho do problema da sua colega: sessenta regras, cada uma errando de verdade 20% do e-mail, independentes umas das outras, e 200 mensagens de teste. O Python calcula exatamente o que a vencedora anuncia em média (no Python, os decimais levam ponto no lugar da vírgula):

```python
from math import comb

def tail(k, n, p):
    """Chance that one rule makes k mistakes or more."""
    return sum(comb(n, i) * p**i * (1 - p)**(n - i)
               for i in range(k, n + 1))

n, p, r = 200, 0.2, 60
winner = sum(tail(k, n, p) ** r
             for k in range(1, n + 1)) / n
one_lucky = 1 - tail(34, n, p)
print(round(winner, 3))
print(round(one_lucky, 3),
      round(1 - (1 - one_lucky) ** r, 4))
```

Ele imprime `0.137` e depois `0.124 0.9996`. Os sessenta são todos filtros de 20%, mas o vencedor anuncia 13,7% em média. Um filtro sozinho faz 33 erros ou menos em só 12,4% das vezes. Entre sessenta, pelo menos um consegue isso em 99,96% das vezes.

A linha do `winner` funciona assim. A menor contagem é de pelo menos \(k\) só se **todas** as sessenta contagens forem de pelo menos \(k\), então essa chance é `tail` elevado a 60. Somar essas chances para todo \(k\) dá a média da menor contagem (o bloco dobrado logo abaixo mostra por quê).

::: /guess

Os sessenta filtros da sua colega passam longe de ser independentes, já que o filtro depois de 11 rodadas e o filtro depois de 12 têm onze stumps em comum. Por isso, no caso dela, o relatório engana menos, mas a engrenagem é a mesma. Aqui estão os sessenta:

[[diagram:winner]]

O melhor filtro de verdade é \(T = 9\), com risco verdadeiro 0,200. O conjunto de teste escolheu \(T = 11\) (que empatou com \(T = 23\), e a sua colega ficou com o filtro de menos rodadas). De \(T = 9\) em diante, os riscos verdadeiros ficam bem juntos, entre 0,200 e 0,249, enquanto os erros de teste desses mesmos filtros pulam entre 0,165 e 0,235.

Agora olhe mais de perto: **todos os sessenta** pontos cheios estão abaixo do risco verdadeiro, em 0,028 na média. Essas 200 mensagens por acaso eram fáceis para todos os filtros ao mesmo tempo, e essa é uma primeira dose de sorte. O filtro que a sua colega escolheu fica 0,043 abaixo da verdade: pegar o ponto mais baixo acrescenta uma segunda dose. Sortear um teste novo tira, na média, a primeira dose, mas nunca a segunda.

Será que foi só aquele conjunto de teste? Fique com os mesmos sessenta filtros, entregue a eles conjuntos de teste novos de 200 mensagens, milhares deles, e deixe o procedimento da sua colega escolher um vencedor em cada um. O vencedor anuncia 0,189 em média, o risco verdadeiro dele é, em média, 0,211, e a verdade está acima do anunciado em cerca de 78% dos sorteios. A segunda dose não é azar, é o procedimento.

::: fold Nove dos sessenta filtros, e como a média foi calculada
\(h_T\) é o filtro depois de \(T\) rodadas. O **risco empírico** \(L_S(h_T)\) é a fração das 100 mensagens de treino que ele erra, e \(L_{\mathcal D}(h_T)\) é o risco verdadeiro, em que \(\mathcal D\) é a distribuição de onde o e-mail que chega é sorteado.

| rodadas \(T\) | risco empírico \(L_S\) | erro de teste | risco verdadeiro \(L_{\mathcal D}\) |
|---|---|---|---|
| 1 | 0,27 | 0,355 | 0,375 |
| 4 | 0,23 | 0,290 | 0,300 |
| 8 | 0,14 | 0,225 | 0,238 |
| 9 | 0,12 | 0,180 | 0,200 |
| 11 | 0,15 | **0,165** | 0,208 |
| 16 | 0,13 | 0,205 | 0,231 |
| 23 | 0,13 | **0,165** | 0,227 |
| 32 | 0,13 | 0,220 | 0,239 |
| 60 | 0,15 | 0,220 | 0,247 |

**A identidade que o código usa.** Seja \(N\) uma contagem que assume os valores \(0, 1, \dots, n\). Então \(\mathbb E[N]\), a média dela no longo prazo, é igual a \(\sum_{k \ge 1} \mathbb P[N \ge k]\): some, para cada nível \(k\), a chance de chegar até ele. Uma contagem de 2 é alcançada no nível 1 e no nível 2, então é contada duas vezes, que é o peso que ela deve ter. Confira numa regra de risco 0,2 e duas mensagens: o número médio de erros é \(2 \times 0.2 = 0.4\). A chance de pelo menos um erro é \(1 - 0.8^2 = 0.36\), a chance de dois é \(0.2^2 = 0.04\), e \(0.36 + 0.04 = 0.4\).

Para a vencedora, \(N\) é a menor de 60 contagens independentes, e \(\mathbb P[N \ge k]\) é `tail(k, n, p) ** r`.
:::

O pombo da lição 1, que fique registrado, subiria esse filtro na hora. Agora é a sua vez de fazer o que a equipe fez.

[[lab]]

Então o conjunto de teste fez dois serviços de uma vez: escolheu o filtro e depois deu nota ao filtro que escolheu. Existem duas saídas. Você pode parar de medir e deixar um teorema escolher. Ou pode continuar medindo, mas em mensagens que não escolheram nada.

## Um teorema escolheria por você?

Será que a escada da lição 7a não poderia escolher \(T\) sem conjunto de teste nenhum? Ponha as votações de \(d\) stumps no degrau \(d\) e pegue a regra com a menor soma de **erro de treino mais folga**, em que degraus mais ricos pagam uma folga maior: é a **minimização do risco estrutural** (SRM). No papel funciona, só que, com 100 mensagens de treino e constantes generosas, a folga para 5 rodadas é de 0,58, mais do que uma moeda erra. A cota está certa, mas aqui não serve para nada.

::: fold A cota do SRM: enunciado, prova e os números de cima
**O cenário.** As classes são \(\mathcal H_1, \mathcal H_2, \mathcal H_3, \dots\). Para o filtro com boosting, \(\mathcal H_d\) é a classe das votações ponderadas de \(d\) stumps, que a lição 10b escreveu como \(L(B, d)\). (Para um polinômio ajustado a pontos, \(\mathcal H_d\) seriam os polinômios de grau no máximo \(d\).) A **convergência uniforme** da lição 4 diz que, com exemplos suficientes, seja qual for a distribuição \(\mathcal D\), toda \(h\) de uma classe tem \(|L_S(h) - L_{\mathcal D}(h)| \le \varepsilon\) ao mesmo tempo, a não ser com probabilidade no máximo \(\delta\). A quantidade de exemplos para isso é a **complexidade amostral** \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\).

A gente supõe que um número só, \(g(d)\), diz o quanto a classe \(d\) é rica, em que \(g: \mathbb N \to \mathbb R\) é crescente e \(\mathbb N = \{1, 2, 3, \dots\}\):

::: formula
\[ \part{need}{m^{\mathrm{UC}}_{\mathcal H_d}(\varepsilon, \delta)} \le \frac{\part{rich}{g(d)} \, \part{conf}{\log(1/\delta)}}{\part{acc}{\varepsilon^2}}. \]

```python
from math import log

g_d, eps, delta = 5, 0.1, 0.05
conf = <<conf|log(1 / delta)>>
ceiling = <<rich|g_d>> * <<conf|conf>> / <<acc|eps**2>>
print(round(conf, 1), <<need|round(ceiling)>>)
```

```text
3.0 1498
```

- conf: O preço da confiança, um logaritmo natural. O logaritmo cresce devagar.
  Here: \(\log 20 \approx 3.0\). Arriscar dez vezes menos soma só 2,3.
- rich: A riqueza da classe \(d\).
  Here: tome \(g(d) = 5\).
- acc: A acurácia, ao quadrado. Metade do \(\varepsilon\) custa quatro vezes mais exemplos.
  Here: \(0.1^2 = 0.01\).
- need: A quantidade de exemplos de que a classe \(d\) precisa. O \(\le\) diz que o lado direito é um teto: ela pode precisar de menos.
  Here: no máximo cerca de 1.498.
- all: A classe \(d\) fica certa a menos de \(\varepsilon\), a não ser com probabilidade \(\delta\), assim que tem essa quantidade de exemplos.
  Here: \(5 \times 3.0 / 0.01 \approx 1{,}498\).
:::

Para classificação binária e \(\delta \le 1/e\), dá para tomar \(g(d)\) como uma constante universal vezes \(\mathrm{VCdim}(\mathcal H_d) + 1\), pelo teorema fundamental da lição 6a. (Aí mantenha o \(\delta\) da cota abaixo menor que 0,6, para que a fatia de cada classe fique abaixo de \(1/e\).) Nas classes do boosting, \(g\) cresce com \(d\).

**Proposição (a cota da minimização do risco estrutural).** Sob essa premissa, para cada \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), para cada \(d \in \mathbb N\) e cada \(h \in \mathcal H_d\),

::: formula
\[ \begin{aligned} \part{true}{L_{\mathcal D}(h)} &\le \part{emp}{L_S(h)} \\ &\quad + \part{root}{\sqrt{\frac{\part{rich}{g(d)}\left(\part{conf}{\log(1/\delta)} + \part{rung}{2\log d} + \part{const}{\log(\pi^2/6)}\right)}{\part{m}{m}}}}. \end{aligned} \]

```python
from math import log, pi, sqrt

L_S, d, m, delta = 0.27, 1, 100, 0.05
g = d
conf = <<conf|log(1 / delta)>>
rung = <<rung|2 * log(d)>>
const = <<const|log(pi**2 / 6)>>
margin = <<root|sqrt(<<rich|g>> * (conf + rung + const) / <<m|m>>)>>
ceiling = <<emp|L_S>> + margin
print(round(margin, 2), <<true|round(ceiling, 2)>>)
```

```text
0.19 0.46
```

- conf: O preço da confiança que vem da premissa.
  Here: \(\log 20 \approx 3.0\).
- rung: O preço extra por a classe \(d\) receber uma fatia menor de \(\delta\).
  Here: \(2 \log 1 = 0\).
- const: Uma constante pequena que vem do jeito como as fatias se somam.
  Here: cerca de 0,5.
- rich: A riqueza da classe.
  Here: \(g(1) = 1\).
- m: A quantidade de exemplos de treino.
  Here: 100.
- root: A folga da classe \(d\), também chamada de **termo de complexidade**.
  Here: \(\sqrt{3.5/100} \approx 0.19\).
- emp: O risco empírico, a fração dos exemplos de treino que \(h\) erra.
  Here: um stump, 0,27.
- true: O risco verdadeiro, que a soma limita.
  Here: no máximo 0,46.
- all: Toda regra de toda classe tem um risco verdadeiro que não passa do risco empírico dela mais uma folga que cresce com a classe.
  Here: \(0.27 + 0.19 = 0.46\).
:::

*Prova.* Transforme a complexidade amostral em acurácia, dê a cada classe a própria fatia de \(\delta\) e some as fatias.

::: steps
**A acurácia de uma classe.** Fixe \(d\) e uma confiança \(\delta_d\), e faça \(\varepsilon_d = \sqrt{g(d)\log(1/\delta_d)/m}\). (Se \(\varepsilon_d \ge 1\), não há nada a provar para essa classe, já que as perdas ficam entre 0 e 1.) Reorganizando, \(g(d)\log(1/\delta_d)/\varepsilon_d^2 = m\), então \(m^{\mathrm{UC}}_{\mathcal H_d}(\varepsilon_d, \delta_d) \le m\). Chame de \(F_d\) o evento ruim em que alguma \(h \in \mathcal H_d\) tem \(|L_S(h) - L_{\mathcal D}(h)| > \varepsilon_d\). Então \(\mathbb P[F_d] \le \delta_d\).
Why: \(m\) exemplos bastam para a acurácia \(\varepsilon_d\), pela premissa.

**As fatias.** Tome \(\delta_d = w(d)\,\delta\), com pesos \(w(d) = \frac{6}{\pi^2 d^2}\). A classe 1 leva 0,0304 de \(\delta = 0.05\), a classe 2 leva 0,0076, a classe 3 leva 0,0034.
Why: são infinitas classes, então não dá para cada uma ficar com o \(\delta\) inteiro. Esses pesos somam exatamente 1, porque \(\sum_{d \ge 1} 1/d^2 = \pi^2/6\).

**Some tudo.** Com \(\bigcup_d F_d\) sendo o evento de pelo menos uma classe falhar,
\[ \mathbb P\Big[\bigcup_{d} F_d\Big] \le \sum_{d} \mathbb P[F_d] \le \sum_d w(d)\,\delta = \delta. \]
Tip: A chance de pelo menos uma classe dar errado não passa da soma das chances de todas, e as fatias de \(\delta\) foram escolhidas para o total dar \(\delta\).
Why: a cota da união da lição 2, depois \(\mathbb P[F_d] \le w(d)\,\delta\), depois os pesos somando 1.

**Escreva a folga por extenso.** Fora desse evento, toda classe \(d\) e toda \(h \in \mathcal H_d\) satisfazem \(L_{\mathcal D}(h) \le L_S(h) + \varepsilon_d\). Como \(1/\delta_d = \pi^2 d^2/(6\delta)\), sai \(\log(1/\delta_d) = \log(1/\delta) + 2\log d + \log(\pi^2/6)\).
Why: o logaritmo de um produto é a soma dos logaritmos.
:::

\(\blacksquare\)

O SRM escolhe o par \(d\), \(h \in \mathcal H_d\) com o menor lado direito:

[[diagram:srm]]

Aqui estão os termos de complexidade com \(g(d) = d\) e \(\delta = 0.05\):

```python
from math import log, pi, sqrt

def srm_term(d, m, delta=0.05):
    return sqrt(d * (log(1 / delta) + 2 * log(d)
                     + log(pi**2 / 6)) / m)

for m in (100, 1000):
    print(m, [round(srm_term(d, m), 2) for d in (1, 5, 10, 20)])
```

Ele imprime:

```
100 [0.19, 0.58, 0.9, 1.38]
1000 [0.06, 0.18, 0.28, 0.44]
```
:::

## E-mail que não escolheu nada

Então o jeito é medir, e a regra do jogo é curta: **para saber o quanto um filtro é bom, mostre a ele mensagens que não ajudaram a escolher o filtro, e conte.** Se a sua colega tivesse fixado o filtro de 11 rodadas, \(h_{11}\), antes de olhar qualquer mensagem de teste, os 33 erros em 200 seriam uma medida honesta.

Mensagens novas que você separa para isso formam um **conjunto de validação** \(V\), e a fração de erros que uma regra comete nelas é o **risco de validação** \(L_V(h)\). Na prática, você embaralha as mensagens rotuladas e separa algumas antes de treinar, por isso também se fala em **conjunto separado** (*hold-out set*). As 200 mensagens de teste dela estavam fazendo exatamente esse papel.

Até onde uma contagem dessas pode errar? Nesta lição, **folga** quer dizer sempre isto: o quanto o número medido pode estar longe da verdade. Para uma regra fixada de antemão, a desigualdade de Hoeffding da lição 4 responde: **com probabilidade de pelo menos \(1 - \delta\), o risco de validação dela fica a menos de \(\sqrt{\log(2/\delta)/(2m_v)}\) do risco verdadeiro**, em que \(m_v\) é a quantidade de mensagens de validação. Com 200 mensagens e \(\delta = 0.05\), a folga é de 0,096: cerca de dez pontos para cada lado.

Essa garantia vem com duas condições: a perda de cada mensagem fica entre 0 e 1 (a nossa é 1 para erro, 0 caso contrário), e \(V\) é sorteado **independentemente de \(h\)**. E repare no que não aparece: o aprendiz, a classe, o tamanho da sequência de treino. Uma votação de sessenta rodadas e uma tabela de consulta ganham a mesma folga.

A equipe quebrou justamente a segunda condição, porque \(h_{11}\) não estava fixado antes de \(V\), ele foi escolhido **por causa de** \(V\). Então aquelas 200 mensagens não são mais um sorteio novo para \(h_{11}\): são um sorteio em que se sabe que \(h_{11}\) se saiu pelo menos tão bem quanto cinquenta e nove rivais.

[[diagram:holdout]]

::: fold A definição exata, Hoeffding e a prova em seis passos
**Definição (conjunto de validação).** Um **conjunto de validação** é uma sequência \(V = ((x_1, y_1), \dots, (x_{m_v}, y_{m_v}))\) de \(m_v\) exemplos sorteados i.i.d. de \(\mathcal D\), independentemente da sequência de treino \(S\). (I.i.d.: cada um da mesma \(\mathcal D\), sem que um influencie o outro. Na verdade é uma sequência, mas todo mundo fala conjunto. Embaralhar um único monte i.i.d. de mensagens rotuladas e cortar em dois é o mesmo que sortear \(S\) e depois um \(V\) independente.) O **risco de validação** de uma hipótese é a perda média dela em \(V\):

::: formula
\[ \part{risk}{L_{\part{who}{V}}(h)} = \part{div}{\frac{1}{m_v}} \part{sum}{\sum_{i=1}^{m_v}} \part{loss}{\ell\big(h, (x_i, y_i)\big)}. \]

```python
<<who|V = [(0, 1)] * 33 + [(0, 0)] * 167>>
h = lambda x: 0
total = <<sum|sum(<<loss|h(x) != y>> for x, y in V)>>
L_V = <<div|total / len(V)>>
print(len(V), <<risk|L_V>>)
```

```text
200 0.165
```

- loss: O que \(h\) paga num exemplo. Com a perda 0-1 da lição 3, é 1 por um erro e 0 caso contrário.
  Here: \(h\) diz ok, e 33 das mensagens são spam.
- sum: Some as perdas em todos os exemplos de validação.
  Here: 33.
- div: Divida por quantos são.
  Here: \(33 / 200\).
- who: O índice diz em quais mensagens a nota é tirada. O código inventa 200 delas de modo que haja exatamente 33 erros.
  Here: \(V\), com \(m_v = 200\).
- risk: O risco de validação.
  Here: 0,165.
- all: A perda média de \(h\) nos exemplos separados.
  Here: 0,165.
:::

Usar o \(L_V\) da saída do aprendiz para estimar o risco verdadeiro dela se chama **validação**.

**Desigualdade de Hoeffding** (lição 4). A média de muitos números independentes e limitados raramente vai parar longe da esperança. Sejam \(\theta_1, \dots, \theta_n\) variáveis aleatórias i.i.d. com valores em \([a, b]\) e esperança \(\mu\). Então, para cada \(\varepsilon > 0\),

::: formula
\[ \part{prob}{\mathbb P}\Big[\part{miss}{\Big|\part{avg}{\frac{1}{n}\sum_{i=1}^n \theta_i} - \mu\Big| > \varepsilon}\Big] \le \part{bound}{2\exp\Big(\part{power}{-\frac{2n\varepsilon^2}{(b - a)^2}}\Big)}. \]

```python
from math import comb, exp

n, mu, eps, a, b = 200, 0.2, 0.1, 0, 1
power = <<power|-2 * n * eps**2 / (b - a)**2>>
bound = <<bound|2 * exp(power)>>
exact = <<prob|sum(comb(n, k) * mu**k * (1 - mu)**(n - k)
            for k in range(n + 1)
            if <<miss|abs(<<avg|k / n>> - mu) > eps>>)>>
print(round(bound, 4), f"{exact:.1e}")
```

```text
0.0366 3.2e-04
```

- avg: A média dos \(n\) números \(\theta_i\) (teta). Aqui cada um é a perda de uma mensagem de teste, 0 ou 1, então a média é o erro de teste.
  Here: \(k\) erros em 200 dão \(k/200\).
- miss: O evento ruim: a média erra \(\mu\) (mi), a esperança, por mais de \(\varepsilon\).
  Here: um erro de teste abaixo de 0,1 ou acima de 0,3, quando a verdade é 0,2.
- prob: A probabilidade dele. Para perdas 0 ou 1, o código consegue somar exatamente, com as chances binomiais.
  Here: 0,00032.
- power: Mais números ou um \(\varepsilon\) mais folgado deixam isto mais negativo.
  Here: \(-2 \times 200 \times 0.01 = -4\).
- bound: \(\exp(x)\) quer dizer \(e^x\). Este é o teto que Hoeffding dá.
  Here: \(2e^{-4} \approx 0.037\).
- all: A chance de se afastar mais de \(\varepsilon\) é no máximo isto, e encolhe exponencialmente com \(n\).
  Here: no máximo 0,037, na verdade muito menos.
:::

**Teorema (a garantia do conjunto separado).** Seja \(h\) uma hipótese e suponha que a perda tenha valores em \([0, 1]\). Seja \(V\) um conjunto de validação de tamanho \(m_v\), sorteado independentemente de \(h\). Então, para cada \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\) sobre a escolha de \(V\),

\[ |L_V(h) - L_{\mathcal D}(h)| \le \sqrt{\frac{\log(2/\delta)}{2 m_v}}. \]
Tip: O erro que você mede no conjunto de validação fica perto do erro em e-mail novo, e, quanto mais exemplos de validação, mais perto tem que ficar. Um conjunto de validação muito azarado pode furar isso, mas é raro.
Formal: Com probabilidade de pelo menos \(1 - \delta\) sobre \(V\), para uma hipótese escolhida sem olhar para \(V\) e uma perda em \([0, 1]\).

*Prova.* A hipótese geralmente sai de um aprendiz, \(h = A(S)\), então ela também é aleatória. A prova inteira é sobre tratar disso com cuidado.

::: steps
**Congele a hipótese.** Condicione na sequência de treino, \(S = s\) (e nos caras ou coroas que o aprendiz fizer).
Why: dado isso, \(h = A(s)\) é uma função fixa.

**O conjunto de validação nem percebe.** Dado \(S = s\), os exemplos de \(V\) continuam i.i.d. de \(\mathcal D\).
Why: \(V\) foi sorteado independentemente de \(S\). É o único lugar em que a independência é usada, e é o passo que mais importa.

**As perdas são i.i.d., com a média certa.** Faça \(\theta_i = \ell(h, (x_i, y_i))\). Elas são i.i.d., ficam em \([0, 1]\), e a média delas é \(L_V(h)\).
Why: com \(h\) fixa, \(\theta_i\) depende só do \(i\)-ésimo exemplo, e \(\mathbb E[\theta_i] = \mathbb E_{z \sim \mathcal D}[\ell(h, z)] = L_{\mathcal D}(h)\), a definição de risco verdadeiro.

**Hoeffding, condicionado.** Com \(a = 0\), \(b = 1\) e \(n = m_v\), e lendo a barra como “dado que”,
\[ \mathbb P\left[\,|L_V(h) - L_{\mathcal D}(h)| > \varepsilon \,\middle|\, S = s\right] \le 2 e^{-2 m_v \varepsilon^2}. \]
Tip: Com os dados de treino parados no lugar, é improvável que a nota de validação erre o erro verdadeiro por mais de \(\varepsilon\), e fica muito mais improvável a cada exemplo de validação que você acrescenta.
Formal: Desigualdade de Hoeffding, condicionada em \(S = s\).
Why: o passo 3 entrega exatamente o que Hoeffding pede.

**Descongele.** A mesma cota vale sem a condição.
Why: a cota não depende de \(s\). A probabilidade sem condição é a média das condicionadas sobre \(S\) (a lei da probabilidade total), e uma média de números que são todos no máximo \(2e^{-2m_v\varepsilon^2}\) é no máximo isso.

**Isole o \(\varepsilon\).** Fazendo \(2e^{-2m_v\varepsilon^2} = \delta\), sai \(\varepsilon = \sqrt{\log(2/\delta)/(2m_v)}\).
Why: essa é a folga que falha com probabilidade no máximo \(\delta\).
:::

\(\blacksquare\)
:::

::: fold Quão justa ela é, perto da chance exata e da lição 6a?
Para uma regra de risco verdadeiro 0,2 e 500 mensagens de validação, compare a folga com a chance binomial exata de errar por mais que ela:

```python
from math import comb, log, sqrt

L_D, m_v, delta = 0.2, 500, 0.05
eps = sqrt(log(2 / delta) / (2 * m_v))
fail = sum(comb(m_v, k) * L_D**k * (1 - L_D)**(m_v - k)
           for k in range(m_v + 1)
           if abs(k / m_v - L_D) > eps)
print(round(eps, 4), round(fail, 4))
```

Ele imprime `0.0607 0.0007`. O teorema admite uma chance de falha de 0,05, e a de verdade é 0,0007. Hoeffding é cauteloso, e nunca mente.

Agora contra os dados de treino. Digamos que \(h\) vem do ERM (lição 2: devolva uma regra da classe com o menor número de erros de treino) sobre uma classe de dimensão VC \(d\). A lição 6a dá \(L_{\mathcal D}(h) \le L_S(h) + C\sqrt{(d + \log(1/\delta))/m}\), para uma constante universal \(C\). A garantia do conjunto separado dá \(L_{\mathcal D}(h) \le L_V(h) + \sqrt{\log(2/\delta)/(2m_v)}\). Pegue 1.000 mensagens para cada um, semiespaços sobre as nossas 20 features (\(d = 21\), lição 9a) e, com muita generosidade, \(C = 1\):

```python
from math import log, sqrt

m, d, delta, C = 1000, 21, 0.05, 1
vc_term = C * sqrt((d + log(1 / delta)) / m)
holdout_term = sqrt(log(2 / delta) / (2 * m))
print(round(vc_term, 3), round(holdout_term, 3))
```

Ele imprime `0.155 0.043`. Com conjuntos de validação mais ou menos do tamanho da sequência de treino, a estimativa é mais precisa por um fator que cresce como a raiz quadrada da dimensão VC. O preço: são rótulos que os usuários deram e com os quais o aprendiz não pode treinar.
:::

## Pague por todo filtro que comparou

Agora vem a boa notícia: **escolher num conjunto de validação pode, sim**, desde que a lista de filtros que você compara esteja fixada antes de você olhar para ele. O que não podia era anunciar a nota do vencedor como se aquele filtro estivesse fixado de antemão, quando tinham comparado sessenta.

Chame os filtros que você compara de **candidatos**, \(h_1, \dots, h_r\). Cada um leva uma fatia igual, \(\delta/r\), da chance de falha, do mesmo jeito que os degraus levaram fatias na escada. A cota da união soma as fatias de volta até \(\delta\). Então, **com probabilidade de pelo menos \(1 - \delta\), todos os \(r\) riscos de validação ficam perto da verdade ao mesmo tempo**, e “perto” quer dizer isto:

::: formula
\[ \part{dist}{|L_{\mathcal D}(h) - L_V(h)|} \le \part{root}{\sqrt{\frac{\part{cost}{\log(\part{share}{2r/\delta})}}{\part{div}{2 m_v}}}}. \]

```python
from math import log, sqrt

r, delta, m_v = 60, 0.05, 200
share = <<share|2 * r / delta>>
cost = <<cost|log(share)>>
margin = <<root|sqrt(cost / <<div|(2 * m_v)>>)>>
print(round(share), round(cost, 2), round(margin, 3))
```

```text
2400 7.78 0.139
```

- share: A quantidade de candidatos \(r\), dividida pela chance de falha. O 2 é por errar para cima ou para baixo.
  Here: \(2 \times 60 / 0.05 = 2{,}400\).
- cost: O preço da confiança. Com \(r = 1\), volta a garantia do conjunto separado.
  Here: \(\log 2400 \approx 7.78\).
- div: As mensagens de validação que pagam por ele.
  Here: \(2 \times 200 = 400\).
- root: A folga.
  Here: \(\sqrt{7.78/400} \approx 0.139\).
- dist (no code): A distância entre o risco verdadeiro de um candidato e o que você mediu. Vale para todos os candidatos ao mesmo tempo, portanto vale para o que você escolher.
  Here: nenhum dos sessenta filtros erra por mais de 0,139, a não ser que o sorteio tenha sido ruim.
- all: O risco de validação de todo candidato fica a menos da folga do risco verdadeiro dele, com probabilidade de pelo menos \(1 - \delta\).
  Here: sessenta candidatos em 200 mensagens pagam 0,139.
:::

Então esta é a frase que a equipe poderia ter escrito com honestidade: “Com probabilidade de pelo menos 95%, o risco verdadeiro do filtro que escolhemos é no máximo \(0.165 + 0.139 = 0.304\).” A verdade era 0,208, bem lá dentro. Só que a nota pelada continua puxando para baixo, como toda nota de vencedor. O que dá para sustentar é a nota **mais** a folga para os sessenta.

::: guess
Um colega empolgado compara 1.000 filtros em vez de 60, nas mesmas 200 mensagens. O que acontece com a folga?

- Fica cerca de 17 vezes maior: São mesmo cerca de 17 vezes mais filtros, mas o \(r\) fica dentro de um logaritmo.
- Fica cerca de 4 vezes maior: Essa seria a raiz quadrada de 17. O logaritmo vem antes.
+ Fica um pouco maior: Isso. De 0,139 para 0,163.

---

Esta é a folga com \(\delta = 0.05\), para conjuntos de validação de 200 e de 2.000:

```python
from math import log, sqrt

def margin(r, m_v, delta=0.05):
    return sqrt(log(2 * r / delta) / (2 * m_v))

for r in (1, 7, 60, 1000):
    print(r, round(margin(r, 200), 3), round(margin(r, 2000), 3))
```

Ele imprime:

```
1 0.096 0.03
7 0.119 0.038
60 0.139 0.044
1000 0.163 0.051
```

Passar de um candidato para mil não chega a dobrar a folga, o que sai quase de graça, mas também é uma armadilha: teste coisa demais num conjunto de validação pequeno e lá vem overfitting de novo, agora em \(V\).
:::

Tem uma segunda promessa escondida na primeira. Como nenhum candidato erra por mais que a folga, o vencedor em \(V\) não pode ser muito pior que o melhor: **o candidato que você escolhe está a no máximo duas folgas do melhor candidato.** Uma folga pelo quanto a sorte favoreceu o vencedor, outra pelo quanto ela prejudicou o melhor.

::: fold O teorema, a prova e a conta das duas folgas
**Teorema (validação sobre um conjunto finito de candidatos).** Seja \(H = \{h_1, \dots, h_r\}\) um conjunto de hipóteses e suponha que a perda tenha valores em \([0, 1]\). Seja \(V\) um conjunto de validação de tamanho \(m_v\), sorteado independentemente de \(H\). Então, para cada \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\) sobre a escolha de \(V\),

\[ \forall h \in H: \quad |L_{\mathcal D}(h) - L_V(h)| \le \sqrt{\frac{\log(2|H|/\delta)}{2 m_v}}. \]
Tip: A nota de validação de cada candidato fica perto do erro dele em e-mail novo, todos ao mesmo tempo, a não ser em sorteios ruins, que são raros. Testar muito mais candidatos alarga a folga só devagar.
Formal: Um conjunto finito de candidatos, independente de \(V\), e uma perda em \([0, 1]\). Com probabilidade de pelo menos \(1 - \delta\) sobre \(V\).

Aqui, \(\forall h \in H\) se lê “para cada \(h\) em \(H\)”, e \(|H| = r\) conta os candidatos. Os candidatos podem vir de aprendizes treinados em \(S\): aí \(H\) depende de \(S\), e tudo bem, porque \(V\) não depende.

*Prova.* Condicione em \(H\), como nos dois primeiros passos da prova do conjunto separado: dado \(H\), os membros dele são funções fixas, e \(V\) continua i.i.d. de \(\mathcal D\). Faça \(\varepsilon = \sqrt{\log(2r/\delta)/(2m_v)}\) e seja \(B_j\) o evento \(|L_V(h_j) - L_{\mathcal D}(h_j)| > \varepsilon\). Hoeffding, para um \(j\) fixo, dá

\[ \mathbb P[B_j \mid H] \le 2e^{-2 m_v \varepsilon^2} = 2e^{-\log(2r/\delta)} = \frac{\delta}{r}. \]
Tip: A folga \(\varepsilon\) foi escolhida para que cada candidato, sozinho, fure a folga com chance de no máximo \(\delta\) dividido pelo número de candidatos.

Os eventos \(B_1, \dots, B_r\) passam longe de ser independentes, já que são todos sobre o mesmo \(V\), e a cota da união não liga:

\[ \mathbb P\Big[\bigcup_{j=1}^r B_j \,\Big|\, H\Big] \le \sum_{j=1}^r \frac{\delta}{r} = \delta. \]
Tip: A chance de pelo menos um candidato furar a folga é no máximo a soma das chances de cada um: \(r\) fatias de \(\delta / r\), que dão \(\delta\).
Formal: A cota da união, que não precisa de independência entre os eventos.

Fora dessa união, todo candidato fica a menos de \(\varepsilon\). A cota não depende de \(H\), então tirar a média em \(H\) mantém a cota. \(\blacksquare\)

**A sequência de desigualdades.** Escreva \(\hat h\) para o candidato com o menor risco de validação (isso é ERM sobre \(H\), em \(V\)) e \(h^\circ\) para o candidato com o menor risco verdadeiro. Quando o evento do teorema acontece,

\[ L_{\mathcal D}(\hat h) \le L_V(\hat h) + \varepsilon \le L_V(h^\circ) + \varepsilon \le L_{\mathcal D}(h^\circ) + 2\varepsilon. \]
Tip: Em e-mail novo, o candidato que ganhou no conjunto de validação é no máximo duas folgas pior que o melhor candidato.
Formal: Vale sempre que todo candidato fica a menos de \(\varepsilon\) em \(V\), portanto com probabilidade de pelo menos \(1 - \delta\).

O primeiro e o último passo são o teorema, aplicado a \(\hat h\) e a \(h^\circ\). O do meio vale porque \(\hat h\) tem o menor risco de validação. No caso da equipe, lendo o conjunto de teste deles como \(V\), \(\hat h = h_{11}\), \(h^\circ = h_9\), e cada número é pelo menos o anterior:

```python
from math import log, sqrt

eps = sqrt(log(2 * 60 / 0.05) / (2 * 200))
L_V = {11: 0.165, 9: 0.180}
L_D = {11: 0.208, 9: 0.200}
print(L_D[11], round(L_V[11] + eps, 3),
      round(L_V[9] + eps, 3), round(L_D[9] + 2 * eps, 3))
```

Ele imprime `0.208 0.304 0.319 0.479`.

A mesma figura com só sete candidatos, das rodadas 6 a 12. Faça de conta que esses sete eram tudo o que você pretendia testar: se você tivesse dado zoom ali depois de olhar, pagaria pelos sessenta.

[[diagram:union]]
:::

## Olhe a curva inteira

Antes de confiar em qualquer vencedor, olhe todos os candidatos de uma vez. A **curva de seleção de modelos** mostra, em função de \(T\), o risco empírico nas mensagens de treino e o risco de validação. A de baixo usa as 100 mensagens de treino da equipe e um conjunto de validação novo, de 1.000.

[[diagram:selection-curve]]

O risco empírico cai e depois estaciona, balançando um pouco. O risco de validação também cai, chega ao fundo por volta de \(T = 9\) e volta a subir: depois desse ponto, cada stump novo se ajusta a acidentes das 100 mensagens. Erro de treino parado ou caindo enquanto o erro de validação sobe é **overfitting**, pego no flagra.

A curva também diz se você procurou no lugar certo. A grade \(\{1, 30, 60\}\) escolhe \(T = 30\), com risco verdadeiro 0,242, e nunca fica sabendo que havia coisa muito melhor. Então comece com uma grade grossa, faça o gráfico e dê zoom onde a coisa acontece. Isso pesa ainda mais em ajustes que são números reais, que não dá para testar um por um.

Só que tem um porém: se você dá zoom depois de olhar \(V\), os candidatos passam a depender de \(V\), e o teorema não cobre isso. Aqui o conserto é fácil: todo filtro que você poderia ter comparado é um de \(h_1, \dots, h_{64}\), uma lista fixada só pelas mensagens de treino, antes de qualquer nota. Então pague pelos 64. **Pague por todo candidato que você poderia ter comparado**, e não só pelos da última grade.

::: fold Os números da curva, e três grades
| rodadas \(T\) | 1 | 2 | 4 | 8 | 9 | 10 | 11 | 16 | 32 | 64 |
|---|---|---|---|---|---|---|---|---|---|---|
| \(L_S\) | 0,27 | 0,27 | 0,23 | 0,14 | 0,12 | 0,14 | 0,15 | 0,13 | 0,13 | 0,15 |
| \(L_V\) | 0,351 | 0,351 | 0,284 | 0,237 | 0,191 | 0,205 | 0,194 | 0,206 | 0,221 | 0,231 |
| \(L_{\mathcal D}\) | 0,375 | 0,375 | 0,300 | 0,238 | 0,200 | 0,209 | 0,208 | 0,231 | 0,239 | 0,249 |

O risco empírico balança em vez de cair a cada rodada porque o boosting minimiza um substituto suave da perda 0-1, e não a perda 0-1 em si.

| Grade | Escolhe | Risco verdadeiro |
|---|---|---|
| 1, 30, 60 | \(T = 30\) | 0,242 |
| 1, 2, 4, 8, 16, 32, 64 | \(T = 16\) | 0,231 |
| 6, 7, …, 12 | \(T = 9\) | 0,200, o melhor dos 64 |
:::

## Três montes de rótulos

No trabalho de verdade, o mais comum é cortar as mensagens rotuladas em três montes:

1. uma **sequência de treino**, que treina todos os candidatos;
2. um **conjunto de validação**, que escolhe entre os candidatos;
3. um **conjunto de teste**, usado **uma vez**, no finzinho, para informar o risco verdadeiro do escolhido.

Parece luxo? O conjunto de validação acha que sim.

::: talk
**Validação:** Eu comparo todos os candidatos e escolho um. Se a lista inteira foi fixada antes de alguém ver uma nota, a minha folga cobre cada um deles, inclusive o vencedor. Você serve para quê?

**Teste:** Esse “se” é grande. Eu confiro um filtro só, então pago por um.

**Validação:** É só um logaritmo. Vale gastar um monte inteiro de rótulos para economizar isso?

**Teste:** E quando a lista vai crescendo? Uma feature acrescentada depois de uma nota ruim, um ajuste cutucado porque o último passou perto. Contar tudo depois não adianta: cada um foi moldado pelas notas que vieram antes.

**Validação:** E o seu monte fica lá parado, ninguém nem olha.

**Teste:** Uma vez. Olhe para mim duas vezes e eu viro um de vocês.
:::

Os dois têm razão. **Se a sua lista inteira de candidatos foi fixada antes de alguém ver uma nota, um conjunto só pode escolher e informar**, com a folga para todos. Reusar pode, desde que você pague: a equipe reusou e não pagou. O terceiro monte é para o dia em que as suas ideias vão atrás das suas notas, e a folga dele é barata: paga por um filtro.

Com três montes, então, você fica com duas promessas. Do conjunto de validação, desde que a lista tenha sido fixada antes: o seu escolhido está a no máximo duas folgas de validação do melhor candidato. Do conjunto de teste, não importa o que aconteceu antes, desde que ninguém tenha olhado: o número que você informa está a uma folga pequena da verdade. Cada uma pode falhar em 5% das vezes, então as duas valem juntas em pelo menos 90% das vezes.

::: fold As duas promessas em símbolos
O filtro escolhido \(\hat h\) está a no máximo \(2\varepsilon_v\) do melhor candidato, em que \(\varepsilon_v = \sqrt{\log(2r/\delta)/(2m_v)}\) é a folga para \(r\) candidatos, fixados de antemão, em \(m_v\) mensagens de validação. O conjunto de teste não participou do treino nem da escolha, então o erro nele, \(L_{\text{test}}(\hat h)\), está a menos de \(\varepsilon_t = \sqrt{\log(2/\delta)/(2m_t)}\) de \(L_{\mathcal D}(\hat h)\), em que \(m_t\) é o tamanho dele. Cada uma falha com probabilidade no máximo \(\delta\), então, pela cota da união, as duas valem com probabilidade de pelo menos \(1 - 2\delta\).
:::

Para planejar os rótulos, vire a folga do avesso. **Quantas mensagens compram uma folga de \(\varepsilon\) sobre \(r\) candidatos?**

::: formula
\[ \part{m}{m} \ge \frac{\part{cost}{\log(2r/\delta)}}{\part{acc}{2\varepsilon^2}}. \]

```python
from math import ceil, log

def size_for(margin, r, delta=0.05):
    cost = <<cost|log(2 * r / delta)>>
    return <<m|ceil(cost / <<acc|(2 * margin**2)>>)>>

print(size_for(0.1, 7))
```

```text
282
```

- cost: O mesmo preço da confiança de antes. Use \(r = 1\) para um conjunto de teste.
  Here: sete candidatos, \(\log 280 \approx 5.63\).
- acc: Duas vezes a folga ao quadrado. Metade da folga custa quatro vezes mais rótulos.
  Here: \(2 \times 0.1^2 = 0.02\).
- m: Os rótulos de que você precisa. Arredonde para cima, porque não dá para rotular um pedaço de mensagem.
  Here: \(5.63/0.02\), então 282.
- all: O preço da confiança, dividido por duas vezes o quadrado da folga, é uma quantidade de rótulos que basta.
  Here: 282 mensagens para uma folga de 0,1 sobre sete candidatos.
:::

## Conserte o bug

A sua chefe leu sobre os 21%, e desta vez ela quer um número que possa cobrar de você.

E a equipe estava aprontando de novo: alguém via uma nota no monte rápido, tirava uma feature ou mudava um ajuste, e tentava outra vez. Ninguém anotava, e a lição 10b terminou exatamente aí: escolha que ninguém anotou não tem como ser paga. Anotar depois também não adiantaria, porque cada tentativa veio atrás de uma nota.

Desta vez quem está no teclado é você. O monte rápido de 30 da equipe é um conjunto de validação. Qualquer coisa que você trancar antes de começar é um conjunto de teste: abre uma vez só.

[[lab-act2]]

## No ar

::: recap
- Um conjunto que **escolheu** um filtro puxa o saco dele. A melhor nota entre muitas é parte mérito, parte sorte.
- Se você mede uma regra em mensagens que não ajudaram a escolher essa regra, a medida fica a no máximo \(\sqrt{\log(2/\delta)/(2m)}\) da verdade, a não ser com probabilidade \(\delta\).
- Comparar \(r\) candidatos num conjunto custa \(\log(2r/\delta)\) no lugar de \(\log(2/\delta)\), e o vencedor fica a no máximo o dobro dessa folga do melhor candidato.
- Escolher só pelo erro de treino favorece o candidato mais rico, então alguma outra coisa tem que decidir.
- Treine num monte, escolha num segundo. Só informe o número do segundo se a sua lista inteira de candidatos foi fixada antes de alguém olhar para ele, e você pagar por todos. Senão, informe uma vez num terceiro.
:::

## A curva que não desce

A sua colega voltou, e desta vez trouxe um gráfico. É o filtro de semiespaço da lição 9a, aquele que pesa contagens de palavras, e a sua colega andou vigiando o erro de treino, que está alto e não sai de lá.

“Deixei rodando mais tempo, reiniciei, não desce. E o problema não é o e-mail: há motivo de sobra para achar que existe um semiespaço muito melhor.”

Então ou a classe não é o que a sua colega pensa, ou o aprendiz não está fazendo ERM, e não está mesmo. Nenhum corte reto separa este e-mail perfeitamente, e achar o semiespaço com o **menor** número de erros de treino é computacionalmente difícil, então o código da sua colega pega um atalho e torce.

E se, em vez de contar erros, o aprendiz minimizasse uma coisa em forma de tigela, em que dá para descer até o fundo e **conferir** que chegou lá? Essa é a próxima lição: convexidade.

**Aqui acaba esta.** O que vem agora é para o dia em que os rótulos acabarem, ou em que o número voltar ruim: duas historinhas, leia as duas ou nenhuma.

## Se não sobra rótulo

Três montes pressupõem que dá para bancar três montes, mas quando rótulo é artigo raro, separar um quinto deles significa treinar com um quinto a menos. A **validação cruzada com k partes** (*k-fold cross validation*) consegue uma estimativa sem abrir mão de nenhum.

Corte a sequência de treino \(S\), de \(m\) exemplos, em \(k\) partes iguais \(S_1, \dots, S_k\), chamadas **folds** (suponha que \(k\) divide \(m\)). Para cada fold \(i\), treine com todos os outros e conte os erros no fold \(i\). Depois tire a média dos \(k\) erros. O caso extremo, em que cada fold é uma mensagem só (\(k = m\)), se chama **leave-one-out** (deixar um de fora).

[[diagram:kfold]]

Para escolher um ajuste, digamos o número de rodadas, faça isso com cada ajuste que está considerando, pegue o de menor média e **treine de novo com o \(S\) inteiro**.

::: fold O procedimento em pseudocódigo
\(\Theta\) é a lista de ajustes, \(A(S'; \theta)\) é o aprendiz rodando nas mensagens \(S'\) com o ajuste \(\theta\), e \(S \setminus S_i\) é “\(S\) sem o fold \(i\)”. \(\operatorname{argmin}\) devolve o ajuste com o menor erro, e não o erro.

```
KFoldSelect(S, Θ, A, k):
  divida S em S_1, S_2, ..., S_k
  para cada θ em Θ:
    para i = 1..k:
      h_{i,θ} ← A(S \ S_i; θ)
    erro(θ) ← (1/k) · Σ_{i=1..k} L_{S_i}(h_{i,θ})
  θ* ← argmin_{θ em Θ} erro(θ)
  devolve θ*, A(S; θ*)
```
:::

Veja funcionar em 100 mensagens de uma sala de correio mais simples, em que uma mensagem é spam quando a feature 1 está presente e 10% dos rótulos vêm trocados. Competem dois aprendizes da lição 1: o ERM sobre as vinte regras de uma feature e o memorizador. Com cinco folds, cada um tem 20 mensagens e cada treino usa as outras 80.

```python
import random

rng = random.Random(2)
S = []
for _ in range(100):
    x = tuple(rng.randint(0, 1) for _ in range(20))
    S.append((x, x[0] ^ (rng.random() < 0.1)))
def risk(h, T):
    return sum(h(x) != y for x, y in T) / len(T)
def one_feature(T):
    j = min(range(20), key=lambda j: risk(lambda x: x[j], T))
    return lambda x: x[j]
def memorize(T):
    return lambda x, table=dict(T): table.get(x, 0)

k = 5
folds = [S[i * 20:(i + 1) * 20] for i in range(k)]
for A in (one_feature, memorize):
    errs = []
    for f in folds:
        rest = [z for g in folds if g is not f for z in g]
        errs.append(risk(A(rest), f))
    print(A.__name__, [round(e, 2) for e in errs],
          round(sum(errs) / k, 2))
```

Ele imprime:

```
one_feature [0.05, 0.05, 0.15, 0.15, 0.0] 0.08
memorize [0.55, 0.4, 0.45, 0.5, 0.65] 0.51
```

O aprendiz de uma feature ganha, como devia. O risco verdadeiro desse aprendiz é 0,10, então 0,08 está perto, e cada mensagem foi bem aproveitada: quatro vezes no treino e uma no teste.

Tem garantia? Cada fold sozinho é uma medida honesta de conjunto separado, porque aquela regra nunca viu aquele fold. Só que cada fold mede uma regra treinada com menos mensagens, e a que você coloca no ar é outra, \(A(S; \theta^*)\). A validação cruzada costuma funcionar bem na prática, e em geral pode falhar: o primeiro problema lá embaixo constrói um aprendiz cuja estimativa leave-one-out erra por exatamente \(1/2\), todas as vezes. Ainda não se entende direito quando a validação cruzada funciona. Sabe-se que dá boas estimativas para regras locais, como vizinhos mais próximos (um resultado de Rogers e Wagner), e para aprendizes estáveis, cuja saída quase não muda quando um exemplo muda. Os dois aparecem mais adiante.

## Se o número honesto é ruim

Digamos que você fez tudo certo: ajustou num conjunto de validação e informou o número de um conjunto de teste intocado. Mas o número é ruim. Antes de mexer em qualquer coisa, faça um desenho. Treine com fatias cada vez maiores das mensagens de treino (os primeiros 10%, depois 20%, e assim por diante) e, para cada fatia, marque dois números: o erro na fatia e o risco de validação. São as **curvas de aprendizado**. Qual delas é a sua?

[[diagram:learning-curves]]

Primeiro, o memorizador: erro de treino 0 e risco de validação perto de \(1/2\) em todo tamanho. O memorizador não está aprendendo nada. Segundo, a regra que escolhe uma feature, numa sala de correio mais simples em que uma feature guarda a resposta: com 25 mensagens a regra já achou a feature, e de 100 em diante os dois números ficam em 0,10, que nenhuma regra da classe consegue melhorar.

Dois nomes para as duas coisas que podem estar erradas, ambos da lição 5. O **erro de aproximação** é o que até a melhor regra da classe erra: culpa da classe. O **erro de estimação** é o quanto a escolha do aprendiz é pior que essa melhor regra: culpa dos dados. Mais mensagens encolhem o segundo e não fazem nada com o primeiro. Uma classe maior encolhe o primeiro e costuma engordar o segundo.

Então, nesta ordem:

1. Tem ajuste para acertar? Faça primeiro a curva de seleção de modelos e confira se procurou na região certa.
2. **Erro de treino alto?** Mais mensagens não vão ajudar. Aumente a classe, troque de classe ou descreva as mensagens com features melhores.
3. **Erro de treino baixo, de validação alto?** Olhe as curvas de aprendizado. Se a validação ainda está caindo, arrume mais mensagens, ou use uma classe mais simples se não der.
4. Se a validação está empacada perto de \(1/2\), você não tem evidência de que a classe contenha alguma coisa boa. Mais dados acabariam resolvendo a dúvida, mas rótulo é caro: tente antes uma classe mais simples.
5. Se as duas curvas vão para o mesmo número e esse número ainda é alto demais, esse é o erro de aproximação: mude a classe ou as features.

E confira uma coisa que não é nem dados nem classe: o algoritmo de otimização. Tudo isso pressupõe que o seu aprendiz devolve de fato uma regra com o menor número de erros de treino (ERM, lição 2). Um bug, ou um atalho numa busca difícil, quebra isso. Alguns problemas vêm com uma condição que dá para conferir e que certifica que o otimizador chegou ao mínimo. Quando a resposta depende de um ponto de partida aleatório, reiniciar de vários é um teste barato.

No geral, quando o erro de aproximação é maior que zero, conte com o erro de treino **subindo** com mais mensagens, já que fica mais difícil explicar todas de uma vez, e com o risco de validação **caindo**. Com dimensão VC finita e cada vez mais mensagens, os dois vão para o erro de aproximação, então, prolongando as duas curvas, dá para chutar quanto ele é, ou pelo menos cercá-lo.

::: fold Os dois erros em símbolos, e três pedaços que dá para medir
Escreva \(h^*\) para uma regra com o menor risco verdadeiro da classe \(\mathcal H\), ou seja, \(h^* \in \operatorname{argmin}_{h \in \mathcal H} L_{\mathcal D}(h)\), e \(h_S\) para o que o seu aprendiz devolveu. O erro de aproximação é \(L_{\mathcal D}(h^*)\), e o erro de estimação é \(L_{\mathcal D}(h_S) - L_{\mathcal D}(h^*)\). Na sala de correio mais simples, \(h^*\) é a feature 1, com risco verdadeiro 0,10. Se o aprendiz escolhe a feature 3, um cara ou coroa, a classe tem culpa de 0,10 e os dados, do outro 0,4.

O problema é que você nunca vê \(h^*\) nem \(\mathcal D\). Então divida o risco verdadeiro em pedaços que **dá** para medir, aqui para o filtro de 11 rodadas com as 1.000 mensagens de validação da curva acima:

::: formula
\[ \begin{aligned} \part{true}{L_{\mathcal D}(h_S)} &= \part{top}{\big(L_{\mathcal D}(h_S) - L_V(h_S)\big)} \\ &\quad + \part{gap}{\big(L_V(h_S) - L_S(h_S)\big)} \\ &\quad + \part{emp}{L_S(h_S)}. \end{aligned} \]

```python
L_S, L_V, L_D = 0.15, 0.194, 0.208
top = <<top|L_D - L_V>>
gap = <<gap|L_V - L_S>>
total = top + gap + <<emp|L_S>>
print(round(top, 3), round(gap, 3), <<true|round(total, 3)>>)
```

```text
0.014 0.044 0.208
```

- emp: O risco empírico. Quando é grande, o aprendiz está em **underfitting**.
  Here: o filtro de 11 rodadas, 0,15.
- gap: Risco de validação menos risco empírico. Quando é grande, o aprendiz está em **overfitting**.
  Here: \(0.194 - 0.15 = 0.044\).
- top: Verdadeiro menos validação. A garantia do conjunto separado segura este pedaço pequeno, desde que \(V\) não tenha escolhido \(h_S\).
  Here: 0,014.
- true: Os termos se cancelam aos pares, então os três somam de volta o risco verdadeiro. É só somar e subtrair as mesmas coisas.
  Here: 0,208.
- all: Risco verdadeiro = um pequeno erro de medida + a diferença do overfitting + o erro de treino.
  Here: \(0.014 + 0.044 + 0.15 = 0.208\).
:::

[[diagram:decomposition]]

Um stump sofre de underfitting: só o risco empírico dele já é 0,27. Sessenta e quatro rodadas sofrem de overfitting: não são melhores que 11 rodadas nas mensagens de treino, com quase o dobro da diferença (0,081 contra 0,044).

Mas cuidado. Esses pedaços mensuráveis **não** são os erros de estimação e de aproximação, e podem ser bem diferentes deles. Pegue uma classe de dimensão VC \(d\) com erro de aproximação \(1/4\), e menos de \(d\) mensagens de treino que a classe consegue rotular de todos os jeitos possíveis. O ERM chega a \(L_S(h_S) = 0\), e o erro de aproximação continua sendo \(1/4\).
:::

::: fold Erro de treino grande prova alguma coisa (a proposição)
**Proposição (um risco empírico grande quer dizer um erro de aproximação grande).** Se \(h_S\) é uma hipótese de ERM sobre \(\mathcal H\) e a perda fica em \([0, 1]\), então, com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\),

::: formula
\[ \part{approx}{L_{\mathcal D}(h^*)} \ge \part{emp}{L_S(h_S)} - \part{margin}{\sqrt{\frac{\log(2/\delta)}{2m}}}. \]

```python
import random
from math import log, sqrt

rng = random.Random(1)
m, delta = 400, 0.05
ys = [rng.randint(0, 1) ^ (rng.random() < 0.1) for _ in range(m)]
emp = <<emp|min(sum(ys), m - sum(ys)) / m>>
margin = <<margin|sqrt(log(2 / delta) / (2 * m))>>
floor = emp - margin
print(round(emp, 3), round(margin, 3), <<approx|round(floor, 3)>>)
```

```text
0.485 0.068 0.417
```

- emp: O erro de treino da melhor regra da classe. A classe aqui tem só duas regras, “sempre spam” e “sempre ok”, num e-mail que é metade spam.
  Here: 0,485.
- margin: A folga de uma regra, com o tamanho de treino \(m\).
  Here: 0,068 para 400 mensagens.
- approx: Um piso para o erro de aproximação.
  Here: pelo menos 0,417. (A verdade é 0,5.)
- all: O erro de aproximação é pelo menos o risco empírico menos a folga de uma regra.
  Here: não há quantidade de dados que salve esta classe.
:::

*Prova.* Divida mais uma vez, em torno de \(h^*\):

\[ \begin{aligned} L_S(h_S) &= \big(L_S(h_S) - L_S(h^*)\big) \\ &\quad + \big(L_S(h^*) - L_{\mathcal D}(h^*)\big) + L_{\mathcal D}(h^*). \end{aligned} \]
Tip: O erro de treino da regra do aprendiz, cortado em três pedaços somando e subtraindo os mesmos números: a vantagem dela sobre a melhor regra da classe no e-mail de treino, a distância entre a nota de treino dessa melhor regra e o erro de verdade dela, e esse erro de verdade.

O primeiro parêntese é no máximo 0, porque o ERM devolve uma regra com o menor risco empírico e \(h^*\) está na classe. No segundo, \(h^*\) é definida só por \(\mathcal D\) e \(\mathcal H\), então não depende de \(S\): para ela, as mensagens de treino fazem o papel de um conjunto de validação. A garantia do conjunto separado dá \(L_S(h^*) - L_{\mathcal D}(h^*) \le \sqrt{\log(2/\delta)/(2m)}\) com probabilidade de pelo menos \(1 - \delta\). Logo, \(L_S(h_S) \le \sqrt{\log(2/\delta)/(2m)} + L_{\mathcal D}(h^*)\). \(\blacksquare\)

O furo está na palavra ERM. Se o seu aprendiz não devolve de verdade um ERM, por causa de um bug, ou porque achar um é computacionalmente difícil e ele roda uma heurística, então um \(L_S\) grande não diz nada sobre a classe. Às vezes dá para saber: alguns problemas vêm com uma condição que dá para conferir e que certifica que o otimizador chegou ao mínimo. Quando a resposta depende de um ponto de partida aleatório, reiniciar de vários e procurar soluções melhores é um teste barato.
:::

::: fold Por que um erro de treino pequeno não prova nada
Imagine o ERM sobre uma classe de dimensão VC \(d\), com \(L_S(h_S) = 0\), duas vezes. Numa, com menos de \(d\) exemplos que a classe consegue rotular de todos os jeitos, e um erro de aproximação alto. Na outra, com mais de \(2d\) exemplos e um erro de aproximação zero. O erro de treino é 0 nas duas. Só as curvas de aprendizado, ou mais dados, separam uma da outra.
:::

::: fold Rode você as curvas de aprendizado
De novo a sala de correio mais simples, com 2.000 mensagens de validação. A classe do memorizador (todo jeito de rotular as \(2^{20}\) mensagens) tem dimensão VC \(2^{20}\). A classe de uma feature tem 20 regras, então a dimensão VC dela é no máximo 4. Cada par é (risco empírico, risco de validação).

```python
import random

rng = random.Random(0)
def draw(m):
    xs = [[rng.randint(0, 1) for _ in range(20)]
          for _ in range(m)]
    return [(tuple(x), x[0] ^ (rng.random() < 0.1)) for x in xs]
def risk(h, S):
    return sum(h(x) != y for x, y in S) / len(S)
def memorize(S):
    return lambda x, table=dict(S): table.get(x, 0)
def one_feature(S):
    j = min(range(20), key=lambda j: risk(lambda x: x[j], S))
    return lambda x: x[j]

V = draw(2000)
for m in (25, 100, 400, 1600):
    S = draw(m)
    hs = [memorize(S), one_feature(S)]
    print(m, [(round(risk(h, S), 2), round(risk(h, V), 2))
              for h in hs])
```

Ele imprime:

```
25 [(0.0, 0.48), (0.16, 0.1)]
100 [(0.0, 0.48), (0.1, 0.1)]
400 [(0.0, 0.48), (0.1, 0.1)]
1600 [(0.0, 0.48), (0.1, 0.1)]
```
:::

## Miudezas

::: fold Um orçamento de 2.500 rótulos para uma lista de candidatos fixada de antemão
Digamos que o número informado tem que estar a 0,05 da verdade, e o filtro escolhido, a 0,1 do melhor candidato (uma folga de seleção de 0,05), com conjunto de validação e de teste separados.

```python
from math import ceil, log

def size_for(margin, r, delta=0.05):
    return ceil(log(2 * r / delta) / (2 * margin**2))

m_t = size_for(0.05, 1)
for r in (7, 64):
    m_v = size_for(0.05, r)
    print(r, m_v, m_t, 2500 - m_v - m_t)
```

Ele imprime:

```
7 1127 738 635
64 1570 738 192
```

[[diagram:split]]
:::

::: fold Os procedimentos e quanto custam
Escreva \(\mathrm{Train}(n)\) para o tempo que o aprendiz leva com \(n\) exemplos e \(c\) para o tempo de avaliar uma regra num exemplo. \(|\Theta|\) é quantos ajustes você testa, e \(\lceil \cdot \rceil\) arredonda para cima.

```
HoldOutSelect(S, V, Θ, A):
  para cada θ em Θ:
    h_θ ← A(S; θ)
    err(θ) ← L_V(h_θ)
  θ̂ ← argmin_{θ em Θ} err(θ)
  devolve θ̂, h_θ̂, err(θ̂)

LearningCurve(S, V, A, fractions):
  para cada f em fractions:
    P ← os primeiros ⌈f·m⌉ exemplos de S
    h ← A(P)
    anote (|P|, L_P(h), L_V(h))
  devolve as anotações
```

O **HoldOutSelect** leva tempo \(O(|\Theta|(\mathrm{Train}(m) + m_v c))\), com espaço para um candidato de cada vez mais \(|\Theta|\) números. Alguns aprendizes entregam muitos candidatos pelo preço de um: o boosting com \(T_{\max}\) rodadas produz \(h_1, \dots, h_{T_{\max}}\) pelo caminho, e cada votação de validação pode ser atualizada um stump por vez, então todos os riscos de validação juntos custam \(O(T_{\max} m_v)\) avaliações de stump.

O **KFoldSelect** treina \(k\) vezes por ajuste com \(m(k-1)/k\) exemplos, avalia em \(m/k\) a cada vez e treina mais uma vez no fim: tempo \(O(|\Theta| k (\mathrm{Train}(m) + (m/k) c) + \mathrm{Train}(m))\). Três ajustes e cinco folds são quinze treinos mais um, e leave-one-out são \(m\) treinos por ajuste. O espaço é \(O(m)\) para os folds, mais uma regra por vez.

O **LearningCurve** com prefixos de 10%, 20%, …, 100% treina com \(0.1m + 0.2m + \dots + m = 5.5m\) exemplos ao todo, cerca de \(5.5\,\mathrm{Train}(m)\) para um aprendiz linear na entrada, e ainda avalia em cada prefixo e em \(V\).
:::

::: fold Mão na massa
Só a biblioteca padrão, na sala de correio mais simples:

```python
import random

def make_data(m, seed):
    rng = random.Random(seed)
    S = []
    for _ in range(m):
        x = tuple(rng.randint(0, 1) for _ in range(20))
        S.append((x, x[0] ^ (rng.random() < 0.1)))
    return S

S, V = make_data(200, 7), make_data(1000, 8)
THETAS = ("constant", "one_feature", "memorize")

def risk(h, T): ...
def A(S, theta): ...
def hold_out_select(S, V, thetas, A): ...
def k_fold_select(S, thetas, A, k): ...
def learning_curve(S, V, A, theta, fractions): ...

if __name__ == "__main__":
    best, h, err = hold_out_select(S, V, THETAS, A)
    assert best == "one_feature"
    errs = [round(err[t], 3) for t in THETAS]
    assert errs == [0.516, 0.114, 0.484]
    best, h, err = k_fold_select(S, THETAS, A, 5)
    assert best == "one_feature"
    errs = [round(err[t], 3) for t in THETAS]
    assert errs == [0.465, 0.13, 0.535]
    curve = learning_curve(S, V, A, "one_feature",
                           (0.1, 0.25, 0.5, 1.0))
    pairs = [(round(a, 3), round(b, 3)) for a, b in curve]
    assert pairs == [(0.15, 0.114), (0.16, 0.114),
                     (0.16, 0.114), (0.13, 0.114)]
    curve = learning_curve(S, V, A, "memorize", (0.1, 1.0))
    assert [round(a, 3) for a, _ in curve] == [0.0, 0.0]
```

1. `A(S, theta)` devolve uma hipótese: para `"constant"`, o rótulo da maioria de `S` (empate vai para 0); para `"one_feature"`, \(h_j(x) = x_j\) com o menor risco empírico, o menor \(j\) entre os empatados; para `"memorize"`, uma tabela de consulta montada com `dict(S)`, respondendo 0 para mensagens inéditas.
2. `hold_out_select` devolve o ajuste vencedor, a hipótese dele e um dicionário de riscos de validação; empates vão para a entrada que vem antes em `thetas`. `k_fold_select` devolve as mesmas três coisas, com os erros k-fold, usando os folds `S[i*n:(i+1)*n]` com `n = len(S) // k`, e treina o vencedor de novo com o `S` inteiro.
3. `learning_curve` devolve, para cada fração `f`, o par (risco empírico no prefixo de `round(f * len(S))` exemplos, risco de validação).
4. Rode `k_fold_select` com `k = len(S)`, que é o leave-one-out. Qual ajuste ganha, e como o erro dele se compara com o de cinco folds?
5. Estenda `learning_curve` ao filtro com boosting da lição 10a e reproduza o formato da curva de seleção de modelos.
:::

::: fold Respostas das tarefas 4 e 5
4. `one_feature` continua ganhando. Os três erros leave-one-out são 0,465, 0,13 e 0,535 (constante, uma feature, memorizador), iguais aos de cinco folds aqui, ao preço de duzentos treinos por ajuste no lugar de cinco.
5. A curva de seleção de modelos põe o número de rodadas no eixo horizontal, então treine uma vez com o `S` inteiro e anote os dois erros depois de cada rodada. Na sala de correio mais simples, um stump já é a regra verdadeira, então as rodadas seguintes não têm mais nada para achar além de rótulos trocados. Com 200 mensagens de treino e 1.000 de validação, o erro de treino quase não se mexe (0,13 depois de 1 rodada, 0,125 depois de 64), enquanto o risco de validação sobe de 0,114 para 0,154.
:::

::: questions
**O conjunto de teste não está limpo, se a gente nunca treinou com ele?** Escolher é um tipo de treino. Depois que um conjunto escolheu entre candidatos, a nota do vencedor nele puxa para baixo, e a folga de uma regra só não vale mais.

**Testar mais candidatos só pode ajudar?** Não. Cada um alarga a folga, \(\log(2r/\delta)\) cresce com \(r\), e tentativas demais num conjunto de validação pequeno acabam em overfitting nele.

**O erro da validação cruzada é o risco verdadeiro do que eu coloco no ar?** Cada fold mede uma regra treinada com menos mensagens, e não a final. Em geral as duas ficam perto, mas nada garante.

**O meu risco empírico é zero. A minha classe é rica o bastante?** Uma classe que consegue rotular perfeitamente qualquer sequência de treino pequena tira 0 seja qual for o erro de aproximação dela. Só as curvas de aprendizado, ou mais dados, respondem.
:::

## Teste o que ficou

1. Alguém da equipe compara 1.000 filtros candidatos num conjunto de validação de 500 mensagens e informa o risco de validação do vencedor. Com \(\delta = 0.05\), que folga dá para colar nesse número com honestidade? Quantas mensagens de validação dariam uma folga de 0,03? E quantas se houvesse um candidato só, fixado antes de ver qualquer dado?
2. Cada termo \(L_{S_i}(h_{i,\theta})\) da estimativa k-fold é uma medida de conjunto separado. De qual hipótese, exatamente? Por que cada termo sozinho tem garantia, e por que a média não dá a garantia do conjunto separado para \(A(S; \theta^*)\), a regra que você coloca no ar?
3. Dois filtros, cada um treinado por ERM, cada um com curvas de aprendizado em 200, 400, 800 e 1.600 exemplos. Filtro X: risco empírico 0,00 em todo tamanho, risco de validação 0,49, 0,50, 0,48, 0,50. Filtro Y: risco empírico 0,31, 0,33, 0,34, 0,34, risco de validação 0,37, 0,36, 0,35, 0,35. Qual é o problema provável de cada um, e o que você tentaria primeiro? Para o Y, que piso para o erro de aproximação dá para provar com 95% de confiança a partir do último ponto?

::: fold Confira as respostas
1. \(\sqrt{\log(2 \times 1000/0.05)/(2 \times 500)} = \sqrt{10.60/1000} \approx 0.103\). Para 0,03, são \(10.60/(2 \times 0.03^2)\), arredondado para cima: 5.888 mensagens. Com um candidato, \(\log 40/(2 \times 0.03^2)\), arredondado para cima: 2.050.
2. De \(h_{i,\theta} = A(S \setminus S_i; \theta)\). Para um \(\theta\) fixo, essa regra não depende do fold \(S_i\), então a prova do conjunto separado vale com \(S_i\) no papel de conjunto de validação. A média fala de \(k\) regras diferentes, nenhuma delas a que você coloca no ar. E \(\theta^*\) foi escolhido usando todos os folds, enquanto a regra no ar treinou com o \(S\) inteiro: não sobrou mensagem que não tenha metido a mão nela.
3. O X está decorando: nada sugere que o erro de aproximação dele seja pequeno, então tente uma classe bem mais simples, ou outras features. O Y sofre de underfitting: os dois números se encontraram por volta de 0,35, então troque ou aumente a classe, ou as features. Pela proposição, com \(m = 1600\), o erro de aproximação da classe do Y é de pelo menos \(0.34 - \sqrt{\log 40/3200} \approx 0.34 - 0.034 = 0.306\).
:::

Mais dois, mais difíceis, se você quiser.

**Problema 1 (quando o leave-one-out falha).** Os rótulos são puro cara ou coroa: seja qual for a mensagem, \(\mathbb P[y = 1] = \mathbb P[y = 0] = 1/2\). Um aprendiz olha só os rótulos da sequência de treino: se a soma deles é ímpar, devolve a regra que sempre diz 1, e, se é par, a regra que sempre diz 0. Prove que a estimativa leave-one-out e o risco verdadeiro da saída do aprendiz sempre diferem em exatamente \(1/2\).

::: fold Uma solução do problema 1
O que o aprendiz devolve é sempre uma constante, e uma constante erra metade dos rótulos de cara ou coroa: o risco verdadeiro dela é \(1/2\). Agora deixe o exemplo \(i\) de fora. A regra treinada no resto diz 1 exatamente quando a soma dos outros rótulos é ímpar, ou seja, essa regra diz a paridade de (soma total menos \(y_i\)).

Se a soma total é ímpar: quando \(y_i = 1\), o resto é par, então ela diz 0, e erra. Quando \(y_i = 0\), o resto é ímpar, então ela diz 1, e erra de novo. Todo exemplo deixado de fora é um erro: a estimativa é 1.

Se a soma total é par: quando \(y_i = 1\), o resto é ímpar, então ela diz 1, e acerta. Quando \(y_i = 0\), o resto é par, então ela diz 0, e acerta. A estimativa é 0.

Nos dois casos, a estimativa fica a \(1/2\) da verdade.
:::

**Problema 2 (uma classe grande ou várias pequenas?).** Você tem as classes \(\mathcal H_1, \dots, \mathcal H_k\) e \(m\) exemplos i.i.d., e quer aprender a união delas. Pode rodar ERM sobre a união com os \(m\) exemplos. Ou pode treinar com \((1 - \alpha)m\) deles, para algum \(\alpha\) entre 0 e 1, rodar ERM em cada \(\mathcal H_i\) e escolher entre os \(k\) resultados com ERM nos \(\alpha m\) restantes. Descreva uma situação em que o primeiro é melhor, e uma em que o segundo é melhor.

::: fold Um jeito de responder o problema 2
**A união ganha** quando cada classe é minúscula e há muitas delas. No extremo, cada \(\mathcal H_i\) tem uma regra só: treinar com \((1 - \alpha)m\) exemplos não escolhe nada, e a escolha entre as \(k\) regras é feita com só \(\alpha m\) exemplos, enquanto o ERM na união usa os \(m\) para a mesma escolha.

**Separar ganha** quando as classes são muito diferentes em riqueza e uma simples já tem uma regra muito boa. Digamos que \(\mathcal H_1\) é pequena e contém uma regra quase perfeita, e \(\mathcal H_2\) é enorme. O ERM na união pode ser enganado pelas muitas regras de \(\mathcal H_2\) que se ajustam aos exemplos por sorte, e a garantia do ERM na união paga pela riqueza da união inteira. Separando, o ERM em \(\mathcal H_1\) acha uma regra boa, e escolher entre \(k\) resultados custa só cerca de \(\sqrt{\log k/(\alpha m)}\).
:::
