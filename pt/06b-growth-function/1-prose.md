# A função de crescimento

## Cinco milhões de cliques distraídos

A equipe de produto pôs um botão “é spam” em toda caixa de entrada, e de repente você ficou rico em rótulos. Antes, cada um custava a tarde de um revisor, e agora chegam cinco milhões de cliques por semana, de graça.

Só que são cliques distraídos, e cerca de um em cada vinte está errado: uma newsletter marcada como spam na pressa, um golpe que ficou na caixa de entrada por engano. E o marketing dobrou as newsletters, que agora ocupam todo score de spam acima de 0,8. Ou seja, o que os usuários consideram spam de verdade é uma faixa, os scores de 0,55 a 0,8, e os cliques concordam com essa faixa 95% das vezes. Os scores continuam espalhados por igual de 0 a 1, então a fatia das mensagens que cai num trecho é simplesmente a largura dele.

Você entregou os cliques ao ERM para intervalos, a varredura da lição 6a. (O ERM é um aprendiz, ou seja, um programa que aprende com os exemplos: o ERM devolve a regra que menos erra nos exemplos.) O intervalo que ele devolveu caiu quase exatamente em \([0.55, 0.8]\). Uma beleza, e você levou a boa notícia ao revisor.

“Certificado como?”

Do jeito antigo, não dá. O argumento das tiras da lição 6a precisa que todo rótulo esteja certo, e um clique apressado numa newsletter em 0,97 arrasta o intervalo mais justo até lá em cima. Ah, mas existe o teorema fundamental: intervalos têm dimensão VC 2, então o ERM aprende intervalos até com rótulos ruidosos. “Você provou essa parte?”, perguntou o revisor. Justo a parte que interessa, não. Essa parte depende de uma coisa, que é uma dimensão VC finita garantir convergência uniforme (a nota de treino de toda regra perto do risco verdadeiro da regra), e a lição 6a pediu que você aceitasse isso no fiado. “Então prove. E me diga com quantos cliques o risco verdadeiro fica no máximo 10 pontos percentuais acima do risco do melhor intervalo, com 90% de confiança. Você recebe cinco milhões por semana.”

São duas perguntas na sua mesa: **Dá para certificar uma classe com infinitas regras com rótulos que às vezes vêm errados? E os cliques de uma semana dão conta?**

Você vai responder às duas. Primeiro vai contar uma coisa que se conta nos dedos, depois vai ver por que uma contagem curta basta para fazer uma promessa, e no fim volta ao revisor com um número.

::: fold As palavras da lição 6a, uma linha cada
- Um **limiar** \(h_t(x) = \mathbb 1[x > t]\) diz spam (1) quando o score de spam \(x\) passa do corte \(t\), e ok (0) nos outros casos. A **indicadora** \(\mathbb 1[\cdot]\) transforma “sim” em 1 e “não” em 0. Todos os limiares juntos formam a classe \(\mathcal H_{\mathrm{thr}}\). Uma regra de **intervalo** \(h_{a,b}\) diz spam quando \(a \le x \le b\). As **uniões de intervalos**, \(\mathcal H_{\cup}\), dizem spam dentro de qualquer uma de uma quantidade finita de faixas.
- A **restrição** \(\mathcal H_C\) de uma classe \(\mathcal H\) a um conjunto finito de pontos \(C\) é o conjunto dos vetores de rótulos diferentes, as **rotulagens**, que a classe produz em \(C\). Os limiares nos scores \(\{0.3, 0.7\}\) produzem \((0, 0)\), \((0, 1)\) e \((1, 1)\), nunca \((1, 0)\).
- Uma classe **fragmenta** \(C\) quando produz todas as \(2^{|C|}\) rotulagens, em que \(|C|\) é quantos pontos \(C\) tem. Os limiares fragmentam \(\{0.3\}\), mas não \(\{0.3, 0.7\}\).
- A **dimensão VC** \(\mathrm{VCdim}(\mathcal H)\) é o tamanho do maior conjunto que a classe fragmenta: 1 para limiares, 2 para intervalos, infinita para uniões de intervalos.
- O **risco verdadeiro** \(L_{\mathcal D}(h)\) é a chance de \(h\) rotular errado uma mensagem nova sorteada de \(\mathcal D\), a distribuição das mensagens que chegam. O **risco empírico** \(L_S(h)\) é a fração da sequência de treino \(S\) que \(h\) erra. \(S \sim \mathcal D^m\) quer dizer que os \(m\) exemplos de \(S\) são sorteados de forma i.i.d., independentes e cada um de \(\mathcal D\). A **perda 0-1** cobra 1 por um rótulo errado e 0 por um certo. O ERM devolve uma regra \(h_S\) com o menor número de erros no treino.
- Uma sequência de treino é **\(\varepsilon\)-representativa** quando a diferença entre o risco de treino e o verdadeiro, \(|L_S(h) - L_{\mathcal D}(h)|\), é de no máximo \(\varepsilon\) para toda regra. Uma classe tem a **propriedade de convergência uniforme** quando existe uma quantidade de exemplos, \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\), tal que, para toda \(\mathcal D\), pelo menos essa quantidade forma uma sequência \(\varepsilon\)-representativa com probabilidade de pelo menos \(1 - \delta\). Aqui \(\delta\) é a chance de falha que você tolera.
- Uma classe é **PAC aprendível agnosticamente** quando, sem supor que alguma regra seja perfeita, algum aprendiz fica no máximo \(\varepsilon\) acima da melhor regra da classe, \(\min_{h \in \mathcal H} L_{\mathcal D}(h)\), com probabilidade de pelo menos \(1 - \delta\).
- **O teorema fundamental** diz que seis propriedades de uma classe são uma só: 1, convergência uniforme; 2, qualquer regra ERM é um aprendiz PAC agnóstico bem-sucedido; 3, PAC aprendível agnosticamente; 4, PAC aprendível; 5, qualquer regra ERM é um aprendiz PAC bem-sucedido; 6, dimensão VC finita. A lição 6a provou todas as setas, menos a de 6 para 1.
- A seta de 1 para 2 vem da lição 4: numa sequência de treino \(\varepsilon/2\)-representativa, o risco verdadeiro do ERM fica no máximo \(\varepsilon\) acima do melhor da classe.
- A **cota da união**: a chance de acontecer pelo menos um de vários eventos ruins é no máximo a soma das chances desses eventos.

O plano para provar que a propriedade 6 leva à 1 tem duas partes. O **lema de Sauer**: uma classe de dimensão VC \(d\), por maior que seja, só produz uma quantidade polinomial de rotulagens em \(m\) pontos, mais ou menos \(m^d\) em vez de \(2^m\). Depois, uma generalização da lição 4: vale a convergência uniforme sempre que a classe tem poucas rotulagens nesse sentido, um **tamanho efetivo** pequeno.
:::

## Conte antes de provar

Esqueça os cinco milhões por um instante. Pegue três mensagens, com scores de spam 0,2, 0,5 e 0,8. Existem infinitos intervalos, mas nessas três mensagens um intervalo não consegue *fazer* muita coisa: cada mensagem leva spam (1) ou ok (0). Escreva as respostas na ordem dos scores, de modo que 011 quer dizer ok, spam, spam. Isso é uma **rotulagem**.

Três mensagens têm \(2^3 = 8\) rotulagens no papel, mas um intervalo só consegue produzir sete. A que falta é a sua velha conhecida da lição 6a, a 101: spam nas duas pontas, ok no meio, e uma faixa só não pula ninguém.

[[diagram:three-scores]]

Ou seja, uma classe infinita, vista através de três mensagens, é uma lista de sete. Um limiar, nas mesmas três, só faz quatro: 000, 001, 011, 111.

::: guess
Acrescente uma quarta mensagem. Das 16 rotulagens no papel, quantas um intervalo consegue produzir?

- 8: Aí é pão-durismo. Um intervalo pode pegar qualquer bloco de vizinhos, ou nada. Conte os blocos.
+ 11: Isso. Nada (1), uma mensagem (4), dois vizinhos (3), três vizinhos (2), as quatro (1).
- 14: Conte as que têm um buraco no spam, como 1010 ou 1101. São mais de duas.
- 15: Com três mensagens era uma rotulagem proibida só, mas com quatro os buracos têm mais lugar para se esconder.

---

O spam tem que ser um bloco inteiriço, então é só contar os blocos: \(1 + 4 + 3 + 2 + 1 = 11\), de 16. Com três mensagens, faltava à classe uma rotulagem, mas com quatro já faltam cinco. Fique de olho nisso.
:::

O número que a gente procura é essa contagem, “quantas rotulagens de \(m\) pontos”. Algumas classes são mais jeitosas num conjunto de pontos que em outro, então a gente fica com o conjunto em que a classe mais se exibe.

**Definição (função de crescimento).** A **função de crescimento** (*growth function*) de \(\mathcal H\) é \(\tau_{\mathcal H}: \mathbb N \to \mathbb N\), de uma quantidade de pontos para uma quantidade de rotulagens, dada por

::: formula
\[ \part{tau}{\tau_{\mathcal H}(m)} = \part{max}{\max_{C \subset \mathcal X : |C| = m}} \part{count}{|\mathcal H_C|}. \]

```python
from itertools import combinations

scores = [0.1, 0.3, 0.5, 0.7, 0.9]
cuts = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0]
H = [lambda x, a=a, b=b: a < x < b
     for a in cuts for b in cuts if a < b]

def labellings(C):
    return {tuple(h(x) for x in C) for h in H}

<<tau|tau_3>> = <<max|max(<<count|len(labellings(C))>>
            for C in combinations(scores, 3))>>
print(tau_3)
```

```text
7
```

- count: Quantas rotulagens diferentes a classe produz num conjunto \(C\). O conjunto \(\{\dots\}\) do código descarta as repetidas, como o \(\mathcal H_C\).
  Here: intervalos em três scores dão 7.
- max: Experimente todo conjunto \(C\) de \(m\) pontos do domínio \(\mathcal X\) (os dois-pontos se leem “tal que \(C\) tem \(m\) pontos”) e fique com a maior contagem. O código só experimenta os conjuntos de três scores entre cinco, o que aqui basta: numa reta, só a ordem dos pontos importa.
  Here: quaisquer três scores dão 7, então o maior é 7.
- tau: \(\tau\) é a letra grega tau. \(\tau_{\mathcal H}(m)\) é a resposta para \(m\) pontos.
  Here: \(\tau_{\mathrm{int}}(3) = 7\), e você acabou de ver \(\tau_{\mathrm{int}}(4) = 11\).
- all: O maior número de jeitos com que a classe rotula \(m\) pontos quaisquer.
  Here: `7`.
:::

Em português claro: **\(\tau_{\mathcal H}(m)\) é o maior número de rotulagens diferentes que \(\mathcal H\) produz num conjunto de \(m\) pontos.** Ele nunca passa de \(2^m\). E, enquanto \(m\) não passa da dimensão VC, algum conjunto de \(m\) pontos é fragmentado, então \(\tau_{\mathcal H}(m) = 2^m\) cravado. (Para os limiares, \(\tau(1) = 2\), mas já \(\tau(2) = 3\).)

O mistério é o que acontece *depois* da dimensão VC. A contagem não pode mais ser tudo, mas “não é tudo” ainda poderia querer dizer “tudo menos um”, o que seria enorme. Qual dos dois é?

## Plante a sua árvore

É agora que você descobre. Primeiro vem um palpite sobre intervalos em 20 scores, e dá para chegar lá raciocinando, porque você já tem os casos pequenos. Depois o laboratório faz crescer uma árvore, uma mensagem de cada vez: cada caminho por ela é uma rotulagem, e um galho só se divide onde a classe consegue ir para os dois lados.

[[lab]]

Agora ponha as contagens lado a lado. O programa abaixo ainda imprime uma coluna a mais, montada com o **coeficiente binomial** \(\binom{m}{i}\), que se lê “\(m\) escolhe \(i\)”: o número de jeitos de escolher \(i\) entre \(m\) pontos. De quatro mensagens dá para escolher duas de \(\binom{4}{2} = 6\) jeitos. `sauer(m, d)` soma os jeitos de escolher nenhum, um, e assim por diante até \(d\).

```python
from math import comb

def tau(H, m):
    C = list(range(m))
    return len({tuple(h(c) for c in C) for h in H})

def sauer(m, d):
    return sum(comb(m, i) for i in range(d + 1))

for m in range(1, 9):
    cuts = [c - 0.5 for c in range(m + 2)]
    thr = [lambda x, t=t: x > t for t in cuts]
    itv = [lambda x, a=a, b=b: a < x < b
           for a in cuts for b in cuts if a < b]
    print(m, tau(thr, m), sauer(m, 1),
          tau(itv, m), sauer(m, 2), 2 ** m)
```

O programa imprime

```
1 2 2 2 2 2
2 3 3 4 4 4
3 4 4 7 7 8
4 5 5 11 11 16
5 6 6 16 16 32
6 7 7 22 22 64
7 8 8 29 29 128
8 9 9 37 37 256
```

As colunas são \(m\), depois os limiares e a soma deles com \(d = 1\), depois os intervalos e a soma deles com \(d = 2\), e por fim \(2^m\). Os limiares dão \(m + 1\): o lugar onde o ok vira spam pode ficar em \(m + 1\) posições. Os intervalos dão \(\binom{m}{2} + m + 1\): um bloco escolhido pelas duas pontas, ou uma mensagem sozinha, ou nada. Passada a dimensão VC, as duas contagens se arrastam como um polinômio enquanto \(2^m\) sai em disparada.

[[diagram:growth]]

Olhe a tabela mais uma vez. Nas duas classes, a contagem e a soma de binomiais batem em *todas as linhas*, com a dimensão VC no lugar de \(d\), e não é coincidência.

## O lema de Sauer

É isto que a tabela está mostrando. **Uma classe que não fragmenta mais que \(d\) pontos não consegue rotular \(m\) pontos de mais jeitos do que há jeitos de escolher no máximo \(d\) deles.** Quando uma classe deixa de fragmentar qualquer coisa de tamanho \(d + 1\), ela não perde só uma ou outra rotulagem, é a contagem inteira que desaba para um polinômio.

**Lema de Sauer.** Seja \(\mathcal H\) uma classe com \(\mathrm{VCdim}(\mathcal H) \le d < \infty\). Então, para todo \(m\),

::: formula
\[ \part{tau}{\tau_{\mathcal H}(m)} \part{le}{\le} \part{sum}{\sum_{i=0}^{d}} \part{pick}{\binom{m}{i}}. \]

```python
from math import comb

m, d = 8, 2
C = range(m)
cuts = [c - 0.5 for c in range(m + 2)]
<<tau|count = len({tuple(a < c < b for c in C)
             for a in cuts for b in cuts if a < b})>>
ceiling = <<sum|sum(<<pick|comb(m, i)>> for i in range(d + 1))>>
print(count, ceiling, <<le|count <= ceiling>>)
```

```text
37 37 True
```

- pick: O número de jeitos de escolher exatamente \(i\) dos \(m\) pontos.
  Here: com \(m = 8\): 1 jeito de não escolher nenhum, 8 de escolher um, 28 de escolher dois.
- sum: \(\sum_{i=0}^{d}\) soma esses números para \(i = 0, 1, \dots, d\): o número de jeitos de escolher *no máximo* \(d\) pontos.
  Here: \(1 + 8 + 28 = 37\).
- tau: A função de crescimento da classe, a maior contagem de rotulagens dela.
  Here: intervalos em 8 pontos, \(\tau(8) = 37\).
- le: No máximo. Uma classe pode rotular de menos jeitos que isso, nunca de mais.
  Here: os intervalos batem exatamente no teto.
- all: As rotulagens de \(m\) pontos são no máximo os jeitos de escolher \(d\) deles ou menos.
  Here: `37 37 True`, contra \(2^8 = 256\) no papel.
:::

Quer ver o teto por cima das suas próprias árvores? Aperte “Mostrar o teto de Sauer” no laboratório aí em cima. (O botão aparece depois que você mudar a classe ou o número de pontos.)

Existe uma versão mais simples, para guardar de cabeça. Se \(1 \le d \le m\), então

\[ \tau_{\mathcal H}(m) \le \left(\frac{em}{d}\right)^d, \]
Tip: O número de rotulagens que a classe consegue fazer em \(m\) pontos cresce no máximo como \(m\) elevado à dimensão VC, vezes uma constante.
Formal: Para \(d = \mathrm{VCdim}(\mathcal H)\) com \(1 \le d \le m\).

com \(e \approx 2.718\) de novo. É \(m\) elevado à potência fixa \(d\), vezes uma constante. Com \(m = 8\) e \(d = 2\), essa cota dá \((4e)^2 \approx 118\), mais folgada que 37 e ainda muito abaixo de 256. A distância fica ridícula bem depressa: com \(m = 1{,}000\), uma classe de dimensão VC 2 tem no máximo 500.501 rotulagens, enquanto \(2^{1000}\) é um número de 302 dígitos.

É comum chamar o lema de Sauer-Shelah-Perles: ele foi descoberto mais de uma vez, de forma independente, por Sauer, por Shelah com Perles e por Vapnik e Chervonenkis.

Por que isso seria verdade? O truque da prova é provar uma coisa *mais forte*, o que parece um péssimo plano, mas é um ótimo. Em vez de comparar as rotulagens com uma fórmula, compare com os subconjuntos fragmentados. Mas antes tente você.

::: pencil
Os intervalos fazem sete rotulagens nos scores \(\{0.2, 0.5, 0.8\}\). O conjunto tem oito subconjuntos, contando o conjunto vazio \(\emptyset\), o que não tem ponto nenhum (o vazio só tem a rotulagem vazia, que qualquer regra produz, então conta como fragmentado). Quantos dos oito subconjuntos os intervalos fragmentam?

:::: answer Confira
Sete: o vazio, os três pontos sozinhos e os três pares. Só o trio completo escapa, por causa da 101. Sete rotulagens, sete subconjuntos fragmentados.
::::
:::

Ponha o seu número ao lado do número de rotulagens. Agora a afirmação, testada no menor caso da lição 6a, limiares em dois scores.

**Afirmação mais forte.** Para toda classe não vazia \(\mathcal H\) e todo conjunto finito \(C = \{c_1, \dots, c_m\}\),

::: formula
\[ \part{left}{|\mathcal H_C|} \le \part{right}{\left| \part{set}{\{ B \subseteq C : \part{sh}{\mathcal H \text{ fragmenta } B} \}} \right|}. \]

```python
from itertools import combinations

C = [0.3, 0.7]
H = [lambda x, t=t: x > t for t in (0.0, 0.5, 1.0)]

def labels(B):
    return {tuple(h(x) for x in B) for h in H}

<<sh|def shatters(B):
    return len(labels(B)) == 2 ** len(B)>>

shattered = <<set|[B for k in range(len(C) + 1)
             for B in combinations(C, k) if shatters(B)]>>
print(<<left|len(labels(C))>>, <<right|len(shattered)>>)
```

```text
3 3
```

- sh: A classe fragmenta \(B\) quando produz todas as \(2^{|B|}\) rotulagens de \(B\).
  Here: ela fragmenta cada score sozinho, mas não o par.
- set: Todo subconjunto \(B\) de \(C\) (\(\subseteq\) deixa \(B\) ser vazio, ou o \(C\) inteiro) que a classe fragmenta.
  Here: o vazio e os dois unitários.
- right: As barras de fora contam esses subconjuntos.
  Here: 3.
- left: Quantas rotulagens do próprio \(C\) a classe produz.
  Here: 3.
- all: Uma classe rotula um conjunto de no máximo tantos jeitos quantos são os subconjuntos fragmentados dele.
  Here: `3 3`.
:::

*Por que a afirmação mais forte dá o lema de Sauer.* Se \(\mathrm{VCdim}(\mathcal H) \le d\), nenhum subconjunto com mais de \(d\) pontos é fragmentado. Então os subconjuntos fragmentados de \(C\) estão entre os que têm no máximo \(d\) pontos, e desses há exatamente \(\sum_{i=0}^{d} \binom{m}{i}\). Aplique isso ao conjunto \(C\) em que a contagem é a maior, e pronto.

E por que a própria afirmação mais forte seria verdadeira? Aqui estão cinco rotulagens de três mensagens: 000, 100, 001, 101, 011. **Tampe o primeiro dígito.** Sobram três caudas diferentes: 00, 01 e 11. Duas delas, 00 e 01, vieram tanto com um 0 quanto com um 1 na frente. Então conte cada cauda uma vez, e essas duas mais uma: \(3 + 2 = 5\), nada de fora e nada contado duas vezes. Chame o monte com todas as caudas de \(Y_0\) e o monte das repetidas de \(Y_1\).

[[diagram:sauer-split]]

Agora os conjuntos fragmentados têm que dar conta dos dois montes. Chame as três mensagens de \(c_1, c_2, c_3\). Cada monte é um problema menor, só sobre \(c_2\) e \(c_3\), então você pode tomar a afirmação como verdadeira para cada monte (é a indução). As 3 caudas são cobertas por três conjuntos fragmentados que deixam \(c_1\) de fora: \(\emptyset\), \(\{c_2\}\) e \(\{c_3\}\).

As 2 caudas repetidas são a parte boa. Elas vêm de regras que têm uma **gêmea**: igual em \(c_2\) e \(c_3\), o contrário em \(c_1\). Essas regras fragmentam dois conjuntos, \(\emptyset\) e \(\{c_3\}\). E, seja o que for que elas fragmentem, você pode jogar \(c_1\) lá dentro que o conjunto *continua* fragmentado, porque entre uma regra e a gêmea dela você tem as duas respostas ali. Então as repetidas são cobertas por \(\{c_1\}\) e \(\{c_1, c_3\}\). São cinco rotulagens, e \(3 + 2 = 5\) conjuntos fragmentados para cobrir todas, sem usar nenhum duas vezes. Essa é a prova inteira num caso pequeno.

O laboratório desenha esses montes em qualquer árvore: depois de “Mostrar o teto de Sauer”, aparece um segundo botão, “Separar c1”.

::: fold A prova completa da afirmação mais forte e da cota mais simples
*Prova da afirmação mais forte,* por indução em \(m\), para todas as classes de uma vez.

*Caso base, \(m = 1\).* Ou todas as hipóteses dão o mesmo rótulo a \(c_1\), de modo que \(|\mathcal H_C| = 1\) e o único subconjunto fragmentado é \(\emptyset\); ou os dois rótulos aparecem, de modo que \(|\mathcal H_C| = 2\) e tanto \(\emptyset\) quanto \(\{c_1\}\) são fragmentados. Igualdade nos dois casos.

*Passo de indução.* Suponha que a afirmação valha para toda classe e todo conjunto com menos de \(m\) pontos. Fixe \(\mathcal H\) e \(C = \{c_1, \dots, c_m\}\), e seja \(C' = \{c_2, \dots, c_m\}\), o conjunto sem o primeiro ponto. Separe as rotulagens de \(\mathcal H_C\) pela cauda, os rótulos em \(C'\). O exemplo que vai com a gente são os limiares em \(\{0.3, 0.7\}\), com \(c_1 = 0.3\) e os cortes 0,0, 0,5 e 1,0, um por vão. As rotulagens são \((1, 1)\), \((0, 1)\) e \((0, 0)\). Escreva uma cauda como \(\vec y = (y_2, \dots, y_m)\), e \((0, \vec y)\) para a rotulagem que põe um 0 na frente dela. Defina dois montes de caudas:

::: formula
\[ \begin{aligned}
\part{yz}{Y_0} &= \{ \vec y : \part{zero}{(0, \vec y) \in \mathcal H_C} \part{or}{\text{ ou }} \part{one}{(1, \vec y) \in \mathcal H_C} \}, \\
\part{yo}{Y_1} &= \{ \vec y : \part{zero}{(0, \vec y) \in \mathcal H_C} \part{and}{\text{ e }} \part{one}{(1, \vec y) \in \mathcal H_C} \}.
\end{aligned} \]

```python
HC = {(0, 0), (0, 1), (1, 1)}
tails = {v[1:] for v in HC}
<<yz|Y0>> = {t for t in tails
      if <<zero|(0,) + t in HC>> <<or|or>> <<one|(1,) + t in HC>>}
<<yo|Y1>> = {t for t in tails
      if <<zero|(0,) + t in HC>> <<and|and>> <<one|(1,) + t in HC>>}
print(sorted(Y0), sorted(Y1), len(Y0) + len(Y1))
```

```text
[(0,), (1,)] [(1,)] 3
```

- zero: Esta cauda, com um 0 na frente, é uma das rotulagens.
  Here: \((0, 1)\) e \((0, 0)\) são.
- one: A mesma cauda com um 1 na frente é uma delas.
  Here: só \((1, 1)\).
- or: \(Y_0\) pede pelo menos uma das duas.
  Here: as caudas \((0)\) e \((1)\) passam.
- and: \(Y_1\) pede as duas.
  Here: só a cauda \((1)\), vinda de \((0, 1)\) e \((1, 1)\).
- yz: Então \(Y_0\) é toda cauda que aparece.
  Here: duas caudas.
- yo: E \(Y_1\) são as caudas que aparecem com os dois rótulos em \(c_1\).
  Here: uma cauda.
- all: Todas as caudas, e depois as repetidas.
  Here: \(2 + 1 = 3\), o número de rotulagens.
:::

*Passo 1: \(|\mathcal H_C| = |Y_0| + |Y_1|\).* Agrupe as rotulagens de \(\mathcal H_C\) pela cauda. Uma cauda que está em \(Y_0\), mas não em \(Y_1\), aparece com um rótulo só em \(c_1\), então responde por uma rotulagem. Uma cauda em \(Y_1\) responde por duas. Como \(Y_1 \subseteq Y_0\), o total é \(|Y_0 \setminus Y_1| + 2|Y_1| = |Y_0| + |Y_1|\), em que \(Y_0 \setminus Y_1\) (“\(Y_0\) menos \(Y_1\)”) são as caudas que estão em \(Y_0\) e não em \(Y_1\).

*Passo 2: limitar \(Y_0\).* \(Y_0\) é exatamente a restrição de \(\mathcal H\) a \(C'\): as caudas que aparecem são as rotulagens de \(C'\). Pela hipótese de indução em \(C'\),

\[ \begin{aligned} |Y_0| = |\mathcal H_{C'}| &\le |\{ B \subseteq C' : \mathcal H \text{ fragmenta } B \}| \\ &= |\{ B \subseteq C : c_1 \notin B,\ \mathcal H \text{ fragmenta } B \}|. \end{aligned} \]
Tip: Não há mais caudas do que conjuntos que a classe fragmenta sem usar o primeiro ponto, porque a afirmação já vale para o grupo menor de pontos, que deixa o primeiro de fora.
Formal: Hipótese de indução em \(C' = C \setminus \{c_1\}\).

A última igualdade só troca o nome dos subconjuntos de \(C'\) para subconjuntos de \(C\) que deixam \(c_1\) de fora (\(\notin\) se lê “não está em”). No exemplo, \(C' = \{0.7\}\) tem dois subconjuntos fragmentados, \(\emptyset\) e \(\{0.7\}\), contra \(|Y_0| = 2\).

*Passo 3: limitar \(Y_1\) usando uma classe menor.* Seja \(\mathcal H'\) o conjunto das hipóteses que têm uma **gêmea**: outra hipótese de \(\mathcal H\) que concorda com ela em \(C'\) e discorda em \(c_1\).

::: formula
\[ \begin{aligned} \part{sub}{\mathcal H'} = \{ h \in \mathcal H : {} & \part{some}{\exists h' \in \mathcal H,} \\ & \part{flip}{h'(c_1) = 1 - h(c_1)}, \\ & \part{same}{h'(c_i) = h(c_i) \text{ para } i \ge 2} \}. \end{aligned} \]

```python
C = [0.3, 0.7]
ts = (0.0, 0.5, 1.0)
lab = {t: tuple(int(c > t) for c in C) for t in ts}

H1 = [t for t in ts
      if <<some|any(>><<flip|lab[u][0] == 1 - lab[t][0]>>
             and <<same|lab[u][1:] == lab[t][1:]>>
             <<some|for u in ts)>>]
<<sub|print(H1, {lab[t][1:] for t in H1})>>
```

```text
[0.0, 0.5] {(1,)}
```

- flip: \(h'\) dá a \(c_1\) o outro rótulo, já que \(1 - 0 = 1\) e \(1 - 1 = 0\).
  Here: 0,0 diz spam em 0,3, e 0,5 diz ok.
- same: E copia \(h\) em todos os outros pontos.
  Here: os dois dizem spam em 0,7.
- some: \(\exists h'\) se lê “existe algum \(h'\) na classe” que faz as duas coisas. É o `any`.
  Here: 0,0 e 0,5 são gêmeos um do outro. O corte 1,0 rotula \((0, 0)\), e nada rotula \((1, 0)\), então o corte 1,0 não tem gêmeo.
- sub: \(\mathcal H'\) são as regras que têm uma gêmea diferente só em \(c_1\). O programa imprime essas regras e as caudas delas.
  Here: dois cortes, cujas caudas formam exatamente \(Y_1\).
- all: Fique só com as regras que vêm em duplas que só trocam o rótulo do primeiro ponto.
  Here: `[0.0, 0.5] {(1,)}`.
:::

Uma cauda está em \(Y_1\) exatamente quando é a cauda de uma hipótese que tem gêmea, então \(Y_1 = \mathcal H'_{C'}\). Se nenhuma hipótese tem gêmea, \(Y_1\) é vazio e não há o que limitar. Caso contrário, pela hipótese de indução, agora aplicada à classe \(\mathcal H'\) em \(C'\),

\[ |Y_1| = |\mathcal H'_{C'}| \le |\{ B \subseteq C' : \mathcal H' \text{ fragmenta } B \}|. \]
Tip: As caudas que aparecem com os dois rótulos são contadas pela mesma afirmação, aplicada desta vez à classe menor das hipóteses que têm gêmea.
Formal: Hipótese de indução para \(\mathcal H'\) em \(C'\), quando \(\mathcal H'\) não é vazio.

No exemplo, \(\mathcal H'\) só rotula 0,7 como spam, então fragmenta só \(\emptyset\): um subconjunto, contra \(|Y_1| = 1\).

*Passo 4: cada conjunto fragmentado por \(\mathcal H'\) ganha o \(c_1\).* Suponha que \(\mathcal H'\) fragmente \(B \subseteq C'\). Pegue uma rotulagem qualquer de \(B \cup \{c_1\}\), o conjunto \(B\) com o ponto \(c_1\) acrescentado (\(\cup\) se lê “junto com”). Algum \(g \in \mathcal H'\) produz a parte dela em \(B\). A gêmea \(g'\) de \(g\) concorda com \(g\) em todo o \(C'\), portanto em \(B\), e dá a \(c_1\) o outro rótulo; e o próprio \(g'\) está em \(\mathcal H'\), com \(g\) como gêmea. Um de \(g, g'\) dá a \(c_1\) o rótulo que a gente quer. Então \(\mathcal H'\) fragmenta \(B \cup \{c_1\}\) e, como \(\mathcal H' \subseteq \mathcal H\), \(\mathcal H\) também fragmenta. A aplicação \(B \mapsto B \cup \{c_1\}\), que leva cada \(B\) ao conjunto maior, é injetora dos subconjuntos de \(C'\) nos subconjuntos de \(C\) que contêm \(c_1\), então

\[ |Y_1| \le |\{ B \subseteq C : c_1 \in B,\ \mathcal H \text{ fragmenta } B \}|. \]
Tip: Acrescentar o primeiro ponto a cada conjunto que a classe das gêmeas fragmenta dá um conjunto diferente que a classe inteira fragmenta, então há pelo menos tantos desses quantas são as caudas repetidas.

No exemplo, \(\mathcal H'\) fragmenta \(\emptyset\), que cresce e vira \(\{0.3\}\), e os limiares fragmentam mesmo \(\{0.3\}\).

*Passo 5: somar.* Os subconjuntos fragmentados de \(C\) se dividem nos que não têm \(c_1\) (Passo 2) e nos que têm (Passo 4), então

\[ |\mathcal H_C| = |Y_0| + |Y_1| \le |\{ B \subseteq C : \mathcal H \text{ fragmenta } B \}|. \qquad \blacksquare \]
Tip: Junte as duas contagens: a classe não faz nesses pontos mais rotulagens do que o número de subconjuntos desses pontos que a classe fragmenta.

No exemplo, isso é \(3 = 2 + 1 \le 2 + 1 = 3\).

Por que o Passo 3 troca para \(\mathcal H'\) em vez de usar \(\mathcal H\) de novo? Porque \(\mathcal H\) pode fragmentar conjuntos dentro de \(C'\) que não consegue estender com \(c_1\). A classe das gêmeas guarda só as hipóteses que vêm em duplas que só trocam o rótulo de \(c_1\), e essas sempre conseguem estender.

A afirmação mais forte fala de qualquer conjunto de rotulagens, e não só das classes arrumadinhas, então dá para testar essa afirmação em uns conjuntos ao acaso. Cada tentativa sorteia um conjunto de rotulagens de cinco pontos e confere o Passo 1 e a afirmação:

```python
from itertools import combinations, product
import random

def shattered(HC, B):
    patterns = {tuple(v[i] for i in B) for v in HC}
    return len(patterns) == 2 ** len(B)

rng, cube = random.Random(1), list(product([0, 1], repeat=5))
for trial in range(2000):
    HC = set(rng.sample(cube, rng.randint(1, 32)))
    Y0 = {v[1:] for v in HC}
    Y1 = {v[1:] for v in HC if (1 - v[0],) + v[1:] in HC}
    n_sh = sum(shattered(HC, B) for k in range(6)
               for B in combinations(range(5), k))
    assert len(HC) == len(Y0) + len(Y1) <= n_sh
print(len(HC), len(Y0), len(Y1), n_sh)
```

O programa imprime `23 14 9 26` na última tentativa: 23 rotulagens, divididas em 14 caudas mais 9 repetidas, contra 26 subconjuntos fragmentados. Todas as 2.000 asserções passam.

**A cota mais simples.** Falta mostrar que \(\sum_{i=0}^{d} \binom{m}{i} \le (em/d)^d\) quando \(1 \le d \le m\). Como \(d/m \le 1\), uma potência menor dele é maior, então \((d/m)^d \le (d/m)^i\) para todo \(i \le d\). Portanto

\[ \begin{aligned} \left(\frac{d}{m}\right)^d \sum_{i=0}^{d} \binom{m}{i} &\le \sum_{i=0}^{d} \binom{m}{i} \left(\frac{d}{m}\right)^i \\ &\le \sum_{i=0}^{m} \binom{m}{i} \left(\frac{d}{m}\right)^i \\ &= \left(1 + \frac{d}{m}\right)^m \le e^d. \end{aligned} \]
Tip: A soma, encolhida por um fator comum, não é maior que uma soma mais comprida que se dobra numa potência só, e essa potência nunca passa de \(e^d\).
Formal: Usa \(d/m \le 1\), o binômio de Newton e \(1 + q \le e^q\).

Passo por passo, com \(q = d/m\). A primeira expressão é a soma de Sauer encolhida por \(q^d\). A segunda dá a cada termo o seu próprio fator \(q^i\), que é maior. A terceira deixa o \(i\) ir até \(m\), o que só acrescenta termos não negativos. O **binômio de Newton** diz que essa soma é exatamente \((1 + q)^m\): desenvolva o produto de \(m\) cópias de \(1 + q\), e há \(\binom{m}{i}\) jeitos de tirar o \(q\) de \(i\) dos parênteses. Por fim, \(1 + q \le e^q\), elevado à potência \(m\), dá \(e^{qm} = e^d\). Multiplique as duas pontas por \((m/d)^d\). \(\blacksquare\)

Com \(m = 8\) e \(d = 2\):

```python
from math import comb, e

m, d = 8, 2
q = d / m
left = q ** d * sum(comb(m, i) for i in range(d + 1))
mid = sum(comb(m, i) * q ** i for i in range(d + 1))
full = sum(comb(m, i) * q ** i for i in range(m + 1))
print(round(left, 4), mid, round(full, 4),
      round((1 + q) ** m, 4), round(e ** d, 4))
```

O programa imprime `2.3125 4.75 5.9605 5.9605 7.3891`: os passos em ordem, com o terceiro e o quarto iguais, como promete o binômio. E em todos os \(1 \le d \le m < 200\), com uma espiada nos tamanhos para \(d = 2\):

```python
from math import comb, e

def sauer(m, d):
    return sum(comb(m, i) for i in range(d + 1))

ratio = max(sauer(m, d) / (e * m / d) ** d
            for m in range(1, 200) for d in range(1, m + 1))
print(round(ratio, 4))
for m in (10, 100, 1000):
    poly = round((e * m / 2) ** 2)
    print(m, sauer(m, 2), poly, len(str(2 ** m)))
```

O programa imprime `0.7358`, ou seja, ali a soma nunca passa da cota, e depois `10 56 185 4`, `100 5051 18473 31`, `1000 500501 1847264 302`: \(m\), a soma, a cota e o número de dígitos de \(2^m\).
:::

## De uma lista curta a uma promessa

::: cauliflower
Este é o trecho mais arrastado da lição. Na primeira leitura, fique com as frases em negrito e a figura, deixe os blocos fechados, e você ainda acompanha tudo o que vem depois.
:::

A lição 4 deu uma promessa para classe finita: some uma chance de falha por regra com a cota da união e pague \(\log |\mathcal H|\) pela classe. Você tem infinitos intervalos, então essa conta é infinita. Mas acabou de ver que, num punhado qualquer de mensagens, infinitos intervalos desabam numa lista curta. O plano, então, é **pagar pelas rotulagens em vez das regras**: \(\log \tau_{\mathcal H}\) onde antes ficava \(\log |\mathcal H|\).

Como se compara uma nota de treino com um risco verdadeiro que ninguém consegue calcular? Em três lances.

**Primeiro lance: inventar uma segunda amostra.** Imagine mais \(m\) exemplos da mesma \(\mathcal D\), uma **amostra fantasma** que ninguém nunca vai coletar. O risco verdadeiro é o que a nota de um fantasma dá em média, então, se a nota real fica perto das notas fantasmas, ela fica perto da verdade. Agora os dois lados da comparação são notas numa lista de exemplos.

**Segundo lance: embaralhar reais e fantasmas.** As duas listas vêm do mesmo lugar, então, em qualquer posição, o exemplo real e o fantasma dele podiam ter trocado de lugar sem ninguém notar. Então deixe uma moeda decidir, posição por posição: fica ou troca. Para que esse trabalho? É que daqui a pouco você vai congelar todos os exemplos, para conseguir uma lista curta de rotulagens. Uma promessa precisa que sobre algum acaso, e esse acaso são as moedas. As moedas não mudam a chance de coisa nenhuma.

**Terceiro lance: contar.** Congele os \(2m\) exemplos, de modo que só as moedas continuam aleatórias. Agora uma regra só importa pelo jeito como rotula esses \(2m\) pontos, então as suas infinitas regras são no máximo \(\tau_{\mathcal H}(2m)\) regras diferentes. Para qualquer uma delas, é raro as moedas deixarem uma diferença grande entre as notas dos dois lados (é a desigualdade de Hoeffding), e a cota da união paga pela lista inteira.

[[diagram:ghost-sample]]

Tudo isso limita a pior diferença *na média*. O último passo é meio na força bruta: a desigualdade de Markov (uma diferença raramente chega a muitas vezes a própria média) transforma a média em “com probabilidade de pelo menos \(1 - \delta\)”, e é assim que o \(\delta\) vai parar no denominador.

Olha o que os três lances rendem. Antes, um aviso: agora \(\mathcal D\) é uma distribuição sobre exemplos \(z = (x, y)\), um score com o seu rótulo, e os rótulos podem ser distraídos. A perda \(\ell(h, z) = \mathbb 1[h(x) \ne y]\) é a perda 0-1: o exemplo \((0.55, \text{ok})\) custa 1 a uma regra que disser spam. A gente supõe também que o domínio tem pelo menos \(2m\) pontos, o que uma reta de scores tem de sobra. E não tente decifrar o quadro de uma vez: só uma coisa nele depende da sua classe, \(\tau_{\mathcal H}(2m)\).

**Teorema (convergência uniforme a partir de uma função de crescimento pequena).** Para toda classe \(\mathcal H\), toda distribuição \(\mathcal D\) e todo \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), todo \(h \in \mathcal H\) satisfaz

::: formula
\[ \part{gap}{|L_{\mathcal D}(h) - L_S(h)|} \le \frac{\part{top}{4 + 2\sqrt{\part{log}{\log \part{tau}{\tau_{\mathcal H}(2m)}}}}}{\part{bottom}{\delta \sqrt{2m}}}. \]

```python
from math import log, sqrt

m, delta = 200, 0.1
<<tau|tau = 2 * m + 1>>
bound = <<top|(4 + 2 * sqrt(<<log|log(tau)>>))>> / <<bottom|(delta * sqrt(2 * m))>>
<<gap|print(tau, round(bound, 4))>>
```

```text
401 4.4483
```

- tau: As rotulagens de \(2m\) pontos, o dobro do tamanho do treino. O dobro porque os fantasmas também precisam de rótulos.
  Here: os limiares dão \(\tau(400) = 401\).
- log: O logaritmo natural dessa contagem. É o preço da classe.
  Here: \(\log 401 \approx 5.99\).
- top: A raiz quadrada dele, dobrada, mais 4. O 4 e o 2 vêm da prova.
  Here: cerca de 8,9.
- bottom: Mais rótulos encolhem a cota, por meio de \(\sqrt{2m}\). Exigir mais certeza (um \(\delta\) menor) faz a cota inchar.
  Here: \(0.1 \times \sqrt{400} = 2\).
- gap: A diferença entre a nota de treino de uma regra e o risco verdadeiro dela. O “todo \(h\)” faz a cota valer para a pior de todas.
  Here: com 200 rótulos, no máximo 4,45.
- all: A nota de treino de toda regra fica perto do risco verdadeiro, com uma diferença limitada por um número que só enxerga a classe através de \(\tau\).
  Here: `401 4.4483`.
:::

Em português claro: **com probabilidade de pelo menos \(1 - \delta\), a nota de treino de nenhuma regra fica mais longe da verdade que um certo tanto, e a única coisa da classe que entra nesse tanto é de quantos jeitos ela rotula \(2m\) pontos.**

4,45? A diferença entre dois riscos nunca passa de 1, então, com 200 rótulos, isso não diz absolutamente nada, mas não jogue fora. Para os limiares, o numerador cresce como a raiz quadrada de um logaritmo e o denominador como \(\sqrt{m}\), então a cota encolhe, sim, e você tem milhões de cliques.

::: romanesco
O teorema dá um teto para a diferença, mas não a diferença. Um teto de 4,45 não quer dizer que alguma nota esteja errada em 4,45. Quer dizer que este argumento ainda não sabe responder.
:::

::: questions
**Não é trapaça usar uma amostra que a gente não tem?**
Você nunca precisa dessa amostra, porque ela só existe dentro da prova, como uma variável que você inventa para resolver uma equação. A cota do teorema só fala dos \(m\) rótulos reais.

**Para onde foi a classe infinita?**
A classe infinita nunca foi problema, depois de fixados os pontos. Intervalos em 400 scores dados são uma lista curta, mesmo que dê para escrever infinitos pares de pontas.

**Por que \(2m\) e não \(m\)?**
Os exemplos reais e os fantasmas precisam ser rotulados, e juntos cobrem até \(2m\) pontos.
:::

::: fold A prova completa, em sete passos
Mais dois símbolos da lição 2. \(\mathbb E[\cdot]\) é a **esperança** (ou valor esperado), a média de longo prazo de um número aleatório; o índice diz em qual sorteio é a média. \(\sup_{h \in \mathcal H}\), o **supremo**, é o maior valor entre todas as regras da classe ou, quando nenhuma regra chega nele, o valor do qual elas vão se encostando. Leia como “o pior caso na classe”.

A prova limita a média da pior diferença, \(\mathbb E_{S \sim \mathcal D^m}\left[\sup_{h \in \mathcal H} |L_{\mathcal D}(h) - L_S(h)|\right]\), por \((4 + 2\sqrt{\log \tau_{\mathcal H}(2m)})/\sqrt{2m}\), e depois transforma essa média numa probabilidade.

*Passo 1: da média para a probabilidade.* Seja \(Z = \sup_{h} |L_{\mathcal D}(h) - L_S(h)|\), um número aleatório não negativo. A **desigualdade de Markov** diz que, para um \(Z\) assim e qualquer \(a > 0\), \(\mathbb P[Z \ge a] \le \mathbb E[Z]/a\). (Prova: \(a \cdot \mathbb 1[Z \ge a] \le Z\) sempre; tire a média.) Com \(a = \mathbb E[Z]/\delta\), a chance de \(Z \ge \mathbb E[Z]/\delta\) é de no máximo \(\delta\). Então uma cota para \(\mathbb E[Z]\), dividida por \(\delta\), vale com probabilidade de pelo menos \(1 - \delta\). (Se \(\mathbb E[Z] = 0\), então \(Z = 0\) com probabilidade 1 e não há nada a provar.) Falta limitar \(\mathbb E[Z]\).

Markov em uma frase: um número não negativo raramente chega a ser muitas vezes a própria média. Veja a diferença de uma regra só, o limiar \(h_{0.5}\) quando a verdade corta em \(t^\star = 0.6\) (risco verdadeiro 0,1), em 20.000 sequências de treino de 30 scores uniformes:

```python
import random

rng, m, delta = random.Random(0), 30, 0.1
Z = [abs(sum(0.5 < rng.random() <= 0.6 for _ in range(m)) / m
         - 0.1) for _ in range(20_000)]
EZ = sum(Z) / len(Z)
share = sum(z >= EZ / delta for z in Z) / len(Z)
print(round(EZ, 4), round(EZ / delta, 4), share)
```

O programa imprime `0.0427 0.4273 0.0`. A diferença é de 0,043 em média, Markov deixa que ela chegue a dez vezes isso no máximo 10% das vezes, e aqui nunca chegou, ou seja, a cota é segura e generosa.

*Passo 2: a amostra fantasma.* Seja \(S' = (z'_1, \dots, z'_m) \sim \mathcal D^m\), independente de \(S\). Cada \(\ell(h, z'_i)\) tem média \(L_{\mathcal D}(h)\), então, pela linearidade da esperança, \(L_{\mathcal D}(h) = \mathbb E_{S'}[L_{S'}(h)]\). Daí

\[ \begin{aligned} |L_{\mathcal D}(h) - L_S(h)| &= \left| \mathbb E_{S'}\left[ L_{S'}(h) - L_S(h) \right] \right| \\ &\le \mathbb E_{S'}\left| L_{S'}(h) - L_S(h) \right| \\ &\le \mathbb E_{S'}\left[ \sup_{h' \in \mathcal H} |L_{S'}(h') - L_S(h')| \right]. \end{aligned} \]
Tip: A sua nota erra o risco verdadeiro em no máximo isto: sorteie uma segunda amostra, imaginária, pegue a maior diferença que alguma hipótese mostra entre as duas notas, e tire a média em todas as segundas amostras que poderiam sair.
Formal: A amostra fantasma \(S'\) é i.i.d. de \(\mathcal D\) e independente de \(S\).

Da esquerda para a direita: a diferença que interessa; o risco verdadeiro reescrito como a nota fantasma média; “o tamanho de uma média é no máximo a média dos tamanhos”; e o que está dentro só pode crescer quando trocado pelo pior caso na classe (o \(h'\) é só um nome para essa pior regra). O lado direito já não depende de \(h\), então limita também o supremo do lado esquerdo. Para o limiar \(h_{0.5}\) e uma amostra real de 30 scores:

```python
import random

rng, m = random.Random(0), 30
wrong = lambda x: 0.5 < x <= 0.6
L = lambda xs: sum(map(wrong, xs)) / m
S = [rng.random() for _ in range(m)]
ghosts = [L([rng.random() for _ in range(m)])
          for _ in range(20_000)]
mean = sum(ghosts) / len(ghosts)
spread = sum(abs(g - L(S)) for g in ghosts) / len(ghosts)
print(L(S), round(mean, 4), round(abs(mean - L(S)), 4),
      round(spread, 4))
```

O programa imprime `0.1 0.1001 0.0001 0.0427`. As notas fantasmas têm como média o risco verdadeiro, como prometido. Essa amostra real, por acaso, não tem diferença nenhuma, e a distância média até um fantasma, 0,043, é maior, como a primeira desigualdade permite.

Tirando \(\mathbb E_S\) dos dois lados e escrevendo cada nota como uma média de perdas,

\[ \begin{aligned} \Delta_i(h) &= \ell(h, z'_i) - \ell(h, z_i), \\ \mathbb E_S[Z] &\le \mathbb E_{S, S'}\left[ \sup_{h \in \mathcal H} \left| \frac{1}{m} \sum_{i=1}^{m} \Delta_i(h) \right| \right]. \end{aligned} \]
Tip: Em média, a maior diferença entre uma nota e o risco verdadeiro é no máximo a maior diferença entre as notas em duas amostras do mesmo tamanho.
Formal: Aqui \(Z = \sup_{h \in \mathcal H} |L_{\mathcal D}(h) - L_S(h)|\).

Aqui \(\Delta_i(h)\) (Delta) é só um apelido para a perda fantasma menos a perda real na posição \(i\), de modo que o que está dentro é \(L_{S'}(h) - L_S(h)\) escrito posição por posição, e \(\mathbb E_{S, S'}\) tira a média nas duas amostras.

*Passo 3: sinais aleatórios.* Os \(2m\) exemplos \(z_1, \dots, z_m, z'_1, \dots, z'_m\) são i.i.d. Então trocar \(z_i\) por \(z'_i\) em alguns índices \(i\) não muda a distribuição conjunta deles, nem a média de função nenhuma deles. Uma troca na posição \(i\) vira o sinal do \(i\)-ésimo termo. Portanto, para todo vetor de sinais \(\sigma \in \{\pm 1\}^m\),

\[ \begin{aligned} & \mathbb E_{S, S'}\left[ \sup_{h} \left| \frac{1}{m} \sum_{i} \Delta_i(h) \right| \right] \\ &\quad = \mathbb E_{S, S'}\left[ \sup_{h} \left| \frac{1}{m} \sum_{i} \sigma_i \Delta_i(h) \right| \right]. \end{aligned} \]
Tip: Virar o sinal de algumas diferenças não muda nada depois que você tira a média em todas as amostras possíveis, porque virar é o mesmo que trocar um exemplo real pelo fantasma dele, e os dois vieram da mesma fonte.
Formal: Vale para cada \(\sigma\) fixo, já que os \(2m\) exemplos são i.i.d.

Aqui \(\sigma\) (sigma) é uma lista de \(m\) sinais, cada um \(+1\) ou \(-1\); \(\{\pm 1\}^m\) é o conjunto de todas as \(2^m\) listas desse tipo; e \(\sigma_i = -1\) quer dizer “troque a posição \(i\)”. Um mundo pequeno o bastante para tirar a média exata: scores 0,55, 0,65 ou 0,9, igualmente prováveis, \(t^\star = 0.6\), duas regras (\(t = 0.5\) e \(t = 0.7\)) e \(m = 2\), o que dá quatro vetores de sinais:

```python
from itertools import product

pts, t_star, m = (0.55, 0.65, 0.9), 0.6, 2
H = [lambda x, t=t: (x > t) != (x > t_star) for t in (0.5, 0.7)]

def value(sigma):
    total = 0
    for z in product(pts, repeat=2 * m):
        S, G = z[:m], z[m:]
        total += max(abs(sum(s * (h(g) - h(x))
                             for s, x, g in zip(sigma, S, G))) / m
                     for h in H)
    return round(total / len(pts) ** (2 * m), 4)

print([value(s) for s in product((1, -1), repeat=m)])
```

O programa imprime `[0.4938, 0.4938, 0.4938, 0.4938]`: o mesmo valor para todo vetor de sinais. Cada `h` devolve a própria perda, `max` é o supremo nas duas regras, e o loop por todos os \(3^4\) sorteios igualmente prováveis é o \(\mathbb E_{S, S'}\).

Como todos os \(2^m\) vetores de sinais dão o mesmo valor, a média deles também dá. Sorteie cada \(\sigma_i\) como uma moeda honesta \(\pm 1\), independente, e troque a ordem das duas médias (há uma quantidade finita de \(\sigma\), então a linearidade permite):

\[ \mathbb E_S[Z] \le \mathbb E_{S, S'}\, \mathbb E_{\sigma}\left[ \sup_{h \in \mathcal H} \left| \frac{1}{m} \sum_{i=1}^{m} \sigma_i \Delta_i(h) \right| \right]. \]
Tip: Como qualquer escolha fixa de sinais dá a mesma média, você pode escolher os sinais no cara ou coroa e tirar a média nos lançamentos também.

\(\mathbb E_\sigma\) é a média nas moedas, tirada dentro da média nas amostras.

*Passo 4: a classe infinita fica finita.* Agora fixe \(S\) e \(S'\), e seja \(C\) o conjunto das instâncias (scores) que aparecem nelas, no máximo \(2m\) pontos. Cada perda \(\ell(h, z_i)\) só depende de \(h\) pelos rótulos que \(h\) dá em \(C\). Então o supremo na classe infinita é um máximo entre no máximo \(|\mathcal H_C|\) valores diferentes. Quão grande pode ser \(|\mathcal H_C|\)? Se \(C\) tem menos de \(2m\) pontos, acrescente pontos de \(\mathcal X\) até chegar a um conjunto \(C^+\) com exatamente \(2m\). Cada rotulagem de \(C\) é um pedaço de alguma rotulagem de \(C^+\), então \(|\mathcal H_C| \le |\mathcal H_{C^+}| \le \tau_{\mathcal H}(2m)\). É aqui que entra a função de crescimento.

*Passo 5: Hoeffding e a cota da união.* Para cada rotulagem, escolha uma hipótese \(h\) que a produz e escreva \(c_i = \ell(h, z'_i) - \ell(h, z_i)\), que vale 1 se \(h\) erra no fantasma e acerta no exemplo real, \(-1\) no caso contrário e 0 se faz a mesma coisa nos dois. Então

::: formula
\[ \part{theta}{\theta_h} = \part{avg}{\frac{1}{m} \sum_{i=1}^{m}} \part{term}{\part{sign}{\sigma_i}\, \part{diff}{c_i}}. \]

```python
c = (1, 0, -1, 1)
sigma = (1, -1, -1, 1)
<<theta|theta>> = <<avg|sum(<<term|<<sign|s>> * <<diff|ci>>>> for s, ci in zip(sigma, c)) / len(c)>>
print(theta)
```

```text
0.75
```

- diff: A perda fantasma menos a perda real na posição \(i\).
  Here: \(c = (1, 0, -1, 1)\).
- sign: A moeda da posição \(i\).
  Here: \((+1, -1, -1, +1)\).
- term: A moeda decide qual dos dois exemplos vale como fantasma.
  Here: \(1, 0, 1, 1\).
- avg: A média nas \(m\) posições.
  Here: \(3/4\).
- theta: \(\theta_h\) (teta) é a diferença fantasma-menos-real de \(h\) depois que as moedas embaralharam.
  Here: 0,75.
- all: A diferença com sinal de uma regra.
  Here: `0.75`.
:::

Com \(S\) e \(S'\) fixas, os \(c_i\) são números fixos e só os sinais são aleatórios. Os termos \(\sigma_i c_i\) são independentes, cada um tem média 0 e cada um fica em \([-1, 1]\). A **desigualdade de Hoeffding**, da lição 4, diz que a média de \(m\) variáveis independentes, cada uma presa numa faixa de largura \(w\), se afasta da própria média mais que \(\rho\) (rô, um nível que você escolhe) com probabilidade de no máximo \(2\exp(-2m\rho^2/w^2)\), em que \(\exp(u)\) é \(e^u\). A lição 4 enunciou a desigualdade para variáveis identicamente distribuídas, mas a prova multiplica uma cota por variável e nunca usa que elas têm a mesma distribuição. Aqui a largura é \(w = 2\), e \(2\rho^2/4 = \rho^2/2\), então

\[ \mathbb P_\sigma\left[ |\theta_h| > \rho \right] \le 2 \exp\left( -\frac{m \rho^2}{2} \right). \]
Tip: Para uma regra, com as duas amostras paradas, os sinais aleatórios raramente empurram a diferença média para longe de zero, e essa chance cai muito depressa conforme o número de exemplos cresce.
Formal: Desigualdade de Hoeffding para termos independentes em \([-1, 1]\) com média 0, para todo \(\rho > 0\).

O índice diz que só as moedas são aleatórias, e isso vale para todo \(\rho > 0\). Uma cota da união sobre as no máximo \(|\mathcal H_C|\) hipóteses escolhidas dá

\[ \mathbb P_\sigma\left[ \max_{h} |\theta_h| > \rho \right] \le 2 |\mathcal H_C| \exp\left( -\frac{m \rho^2}{2} \right). \]
Tip: A chance de alguma das regras ir longe demais é no máximo a soma das chances de todas as regras que se comportam de jeitos diferentes nesses pontos.
Formal: Cota da união sobre no máximo \(|\mathcal H_C|\) regras.

Para limiares em 400 scores, \(|\mathcal H_C| = 401\), com \(m = 200\), no caso em que as moedas mais balançam, com todo \(c_i = 1\):

```python
import math
import random

rng, m, n_labellings = random.Random(0), 200, 401
c = [1] * m
theta = lambda: sum(rng.choice((-1, 1)) * ci for ci in c) / m
draws = [abs(theta()) for _ in range(20_000)]
for rho in (0.2, 0.35):
    one = 2 * math.exp(-m * rho ** 2 / 2)
    seen = sum(x > rho for x in draws) / len(draws)
    print(rho, seen, f"{one:.2g}", f"{n_labellings * one:.2g}")
```

O programa imprime `0.2 0.0032 0.037 15` e depois `0.35 0.0 9.6e-06 0.0038`. Com \(\rho = 0.2\), uma regra sozinha estoura 0,3% das vezes, abaixo dos 3,7% de Hoeffding, mas 401 vezes esse teto dá 15, o que não diz nada. Com \(\rho = 0.35\), a cota da união já caiu para 0,4%. Pagar por 401 rotulagens só custa um nível um pouco mais alto, porque a exponencial cai muito depressa.

*Passo 6: de uma cota de cauda para uma média.* Precisamos de \(\mathbb E_\sigma[\max_h |\theta_h|]\). Uma **cota de cauda** diz quão raramente um número passa de cada nível \(\rho\). Se essa chance desaba depois de um certo ponto, a média do número não tem como ser muito maior que esse ponto. O próximo bloco prova isso:

**Lema da cauda.** Seja \(X \ge 0\) uma variável aleatória, e suponha que \(\mathbb P[X > \rho] \le 2b\, e^{-\rho^2/a^2}\) para todo \(\rho \ge 0\), com \(a > 0\) e \(b \ge e\). Então \(\mathbb E[X] \le a(1 + \sqrt{\log b})\).

Aplique com \(a^2 = 2/m\) e \(b = \max(|\mathcal H_C|, e)\); a cota de cauda do Passo 5 continua valendo com esse \(b\), que pode ser maior. Então \(\sqrt{\log b} \le 1 + \sqrt{\log |\mathcal H_C|}\), e \(a = \sqrt{2/m} = 2/\sqrt{2m}\), de modo que

\[ \begin{aligned} \mathbb E_\sigma\left[ \max_h |\theta_h| \right] &\le \frac{2}{\sqrt{2m}} \left( 2 + \sqrt{\log |\mathcal H_C|} \right) \\ &\le \frac{4 + 2\sqrt{\log \tau_{\mathcal H}(2m)}}{\sqrt{2m}}. \end{aligned} \]
Tip: Em média sobre os lançamentos de moeda, a pior diferença é pequena quando há muitos exemplos, e ter mais rotulagens diferentes só levanta o limite bem devagar.
Formal: O lema da cauda, e depois \(|\mathcal H_C| \le \tau_{\mathcal H}(2m)\).

O segundo \(\le\) é o \(|\mathcal H_C| \le \tau_{\mathcal H}(2m)\) do Passo 4.

*Passo 7: juntar tudo.* A cota do Passo 6 vale para quaisquer \(S, S'\) fixas, então continua valendo quando se tira a média maior, a do Passo 3: \(\mathbb E_S[Z] \le (4 + 2\sqrt{\log \tau_{\mathcal H}(2m)})/\sqrt{2m}\). O Passo 1 divide por \(\delta\). \(\blacksquare\)
:::

::: fold O lema da cauda e a prova dele
Para uma variável não negativa, \(\mathbb E[X] = \int_0^\infty \mathbb P[X > \rho]\, d\rho\). O sinal de integral \(\int_0^\infty \dots d\rho\) é a área embaixo da curva de \(\mathbb P[X > \rho]\) quando \(\rho\) vai de 0 para cima: você soma a chance de passar de cada degrauzinho de nível. Um dado mostra por que isso dá a média. O dado passa do nível 0 com certeza, do nível 1 com chance \(5/6\), e assim por diante, e \(1 + 5/6 + 4/6 + 3/6 + 2/6 + 1/6 = 3.5\), o resultado médio.

*Prova.* Corte em \(\rho_0 = a\sqrt{\log b}\). Abaixo de \(\rho_0\), limite a probabilidade por 1, o que contribui com \(\rho_0\). Acima de \(\rho_0\), use a cota de cauda junto com \(1 \le \rho/\rho_0\):

\[ \begin{aligned} \int_{\rho_0}^\infty 2b\, e^{-\rho^2/a^2}\, d\rho &\le \frac{2b}{\rho_0} \int_{\rho_0}^\infty \rho\, e^{-\rho^2/a^2}\, d\rho \\ &= \frac{2b}{\rho_0} \cdot \frac{a^2}{2} e^{-\rho_0^2/a^2} \\ &= \frac{2b}{\rho_0} \cdot \frac{a^2}{2b} = \frac{a}{\sqrt{\log b}} \le a, \end{aligned} \]
Tip: O que sobra da área depois do ponto de corte é no máximo \(a\). O truque é enfiar um fator que nunca é menor que 1, e aí sai uma área que dá para calcular exatamente.
Formal: Usa \(\rho/\rho_0 \ge 1\) e depois \(\log b \ge 1\).

em que o último passo usa \(\log b \ge 1\). Somando as duas partes, sai \(a\sqrt{\log b} + a\). \(\blacksquare\)

Passo por passo: o fator extra \(\rho/\rho_0 \ge 1\) deixa calcular a área exatamente; \(-\tfrac{a^2}{2} e^{-\rho^2/a^2}\) tem inclinação \(\rho\, e^{-\rho^2/a^2}\) e vai sumindo até 0 conforme \(\rho\) cresce, o que dá a área; e \(e^{-\rho_0^2/a^2} = e^{-\log b} = 1/b\). Ou seja, depois de \(\rho_0\) sobra tão pouca chance que a área inteira é no máximo \(a\). Com \(a = 0.1\) e \(b = 401\), somando fatias finas:

```python
from math import exp, log, sqrt

a, b, step = 0.1, 401, 1e-5
rho0 = a * sqrt(log(b))
tail = sum(2 * b * exp(-((rho0 + k * step) / a) ** 2) * step
           for k in range(100_000))
print(round(rho0, 4), round(tail, 4), round(a / sqrt(log(b)), 4),
      round(rho0 + a, 4))
```

O programa imprime `0.2448 0.0381 0.0408 0.3448`: o ponto de corte, a área depois dele, o teto \(a/\sqrt{\log b}\) dessa área e o \(\rho_0 + a\) do lema para a média inteira.
:::

::: fold Veja os Passos 4 a 6 rodando em 400 scores
Sorteie 400 scores uniformes, rotule com \(t^\star = 0.6\), divida em \(S\) e \(S'\) e estime \(\mathbb E_\sigma[\max_h |\theta_h|]\) com sinais aleatórios:

```python
import math
import random

rng, m, t_star = random.Random(0), 200, 0.6
x = [rng.random() for _ in range(2 * m)]
loss_at = lambda t: [int((xi > t) != (xi > t_star)) for xi in x]
HC = {tuple(loss_at(t)) for t in sorted(x) + [-1.0]}

def max_theta(sigma):
    return max(abs(sum(s * (v[m + i] - v[i])
                       for i, s in enumerate(sigma))) / m
               for v in HC)

draws = [max_theta([rng.choice((-1, 1)) for _ in range(m)])
         for _ in range(300)]
bound = math.sqrt(2 / m) * (2 + math.sqrt(math.log(len(HC))))
mean = sum(draws) / len(draws)
print(len(HC), round(mean, 4), round(bound, 4))
```

O programa imprime `401 0.0845 0.4448`. Uma classe infinita, e nesses scores só \(401 = \tau_{\mathrm{thr}}(400)\) vetores de perda diferentes, como o Passo 4 prometeu. O maior \(|\theta_h|\) fica em média por volta de 0,085, com folga abaixo do teto de 0,445.
:::

## Existe uma quantidade de cliques que baste?

Agora encaixe as duas metades. Digamos que \(\mathrm{VCdim}(\mathcal H) = d\), com \(d \ge 1\). O lema de Sauer diz que a contagem em \(2m\) pontos é no máximo \((2em/d)^d\) (quando \(2m \ge d\)). O teorema quer o log dessa contagem, e o log de uma potência \(d\)-ésima é \(d\) vezes um log:

::: formula
\[ \part{gap}{|L_S(h) - L_{\mathcal D}(h)|} \le \frac{4 + 2\sqrt{\part{logtau}{d \log(2em/d)}}}{\part{bottom}{\delta \sqrt{2m}}}. \]

```python
from math import e, log, sqrt

d, delta = 1, 0.1
for m in (200, 20_000, 2_000_000):
    top = 4 + 2 * sqrt(<<logtau|d * log(2 * e * m / d)>>)
    bound = top / <<bottom|(delta * sqrt(2 * m))>>
    <<gap|print(m, round(bound, 4))>>
```

```text
200 4.6441
20000 0.5405
2000000 0.0603
```

- logtau: A parte de Sauer: \(d\) cópias de \(\log(2em/d)\). Cresce, mas muito devagar.
  Here: limiares, \(d = 1\), então é só \(\log(2em)\).
- bottom: Cresce como a raiz quadrada de \(m\), que ganha de qualquer logaritmo.
  Here: 100 vezes mais rótulos, 10 vezes maior.
- gap: Então o teto da diferença de toda regra vai afundando na direção de 0.
  Here: 4,64, depois 0,54, depois 0,06.
- all: Com probabilidade de pelo menos \(1 - \delta\), para todas as regras de uma vez, a diferença é no máximo esta.
  Here: um pouco acima dos 4,45 que você viu com 200, porque a contagem simplificada de Sauer é mais folgada que a exata.
:::

Escolha a tolerância que quiser: passado algum \(m\), o teto fica abaixo dela. **Uma dimensão VC finita dá convergência uniforme.** (O caso \(d = 0\) sai de brinde: nada é fragmentado, nem um ponto sequer, então todas as regras concordam em todo lugar, a classe é uma função só, e a lição 4 dá conta. Um domínio com uma quantidade finita de pontos só tem uma quantidade finita de regras diferentes, então a lição 4 também dá conta, e o “pelo menos \(2m\) pontos” do teorema não custa nada.)

Essa era a seta que você estava devendo. O círculo do teorema fundamental se fechou, com rótulos ruidosos e tudo, porque nada aqui pediu uma regra perfeita. Então, sim, revisor: **existe, sim, uma quantidade de cliques que basta.**

::: fold Quantos rótulos a prova pede, exatamente
Escreva \(u = d \log(2em/d)\). Quando \(u \ge 4\), temos \(4 \le 2\sqrt u\), então o numerador é no máximo \(4\sqrt u\) e a cota é no máximo \(\frac{1}{\delta}\sqrt{8u/m}\). Isso é no máximo \(\varepsilon\) quando

\[ \begin{aligned} m &\ge \frac{8 d \log(2em/d)}{(\delta\varepsilon)^2} \\ &= \alpha \log m + \alpha \log(2e/d), \quad \alpha = \frac{8d}{(\delta\varepsilon)^2}. \end{aligned} \]
Tip: Os rótulos bastam quando a quantidade deles é pelo menos um múltiplo do próprio logaritmo, mais uma constante.
Formal: Uma condição suficiente, deduzida para \(u = d \log(2em/d) \ge 4\).

O lado esquerdo é “\(\sqrt{8u/m}/\delta \le \varepsilon\)”, elevado ao quadrado e resolvido para \(m\); \(\alpha\) (alfa) é só um nome para o coeficiente. Então ter rótulos suficientes quer dizer que \(m\) ganha de um múltiplo do próprio logaritmo mais uma constante. A incógnita está dos dois lados, e uma pequena desigualdade desfaz o nó.

**O lema do log.** Se \(\alpha \ge 1\) e \(\beta \ge 0\), então \(m \ge 4\alpha \log(2\alpha) + 2\beta\) implica \(m \ge \alpha \log m + \beta\). (\(\beta\), beta, faz o papel do termo constante.) Com \(\alpha = 2\) e \(\beta = 1\): \(8 \log 4 + 2 \approx 13.1\), e de fato \(13.1 \ge 2 \log 13.1 + 1 \approx 6.1\).

*Prova.* Primeiro, para qualquer \(\gamma > 0\), \(x \ge 2\gamma \log \gamma\) (com \(x > 0\)) implica \(x \ge \gamma \log x\). Se \(\gamma \le e\), então \(x - \gamma \log x\) é mínimo em \(x = \gamma\), onde vale \(\gamma(1 - \log \gamma) \ge 0\), e a conclusão vale para todo \(x > 0\). Se \(\gamma > e\), então \(x - \gamma \log x\) é crescente para \(x > \gamma\), e \(2\gamma\log\gamma > \gamma\). Em \(x = 2\gamma \log \gamma\) ele vale \(\gamma(\log \gamma - \log(2\log\gamma)) \ge 0\), porque \(\gamma \ge 2 \log \gamma\) para todo \(\gamma > 0\). Agora aplique isso com \(\gamma = 2\alpha\): \(m \ge 4\alpha \log(2\alpha)\) dá \(m \ge 2\alpha \log m\), ou seja, \(m/2 \ge \alpha \log m\). Além disso \(m \ge 2\beta\), porque \(4\alpha\log(2\alpha) \ge 0\) quando \(\alpha \ge 1\); ou seja, \(m/2 \ge \beta\). Some as duas metades. \(\blacksquare\)

Tome \(\beta = \alpha \log(2e/d)\) quando \(d \le 5\), e \(\beta = 0\) quando \(d \ge 6\) (aí \(\log(2e/d) < 0\), e esse termo só ajuda). O resultado:

::: formula
\[ \begin{aligned} \part{need}{m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)} \le {} & \part{main}{\frac{32 d}{(\delta\varepsilon)^2} \log\left( \frac{16 d}{(\delta\varepsilon)^2} \right)} \\ & + \part{extra}{\frac{16 d}{(\delta\varepsilon)^2} \part{pos}{\max\left\{ \log\tfrac{2e}{d},\, 0 \right\}}}. \end{aligned} \]

```python
from math import e, log, sqrt

d, eps, delta = 1, 0.1, 0.1

def bound(m):
    u = d * log(2 * e * m / d)
    return (4 + 2 * sqrt(u)) / (delta * sqrt(2 * m))

alpha = 8 * d / (delta * eps) ** 2
<<main|main = 4 * alpha * log(2 * alpha)>>
<<extra|extra = 2 * alpha * <<pos|max(log(2 * e / d), 0)>>>>
<<need|m = main + extra>>
print(round(alpha), round(m), round(bound(m), 4))
```

```text
80000 4105441 0.0427
```

- main: \(4\alpha \log(2\alpha)\) por extenso: \(4\alpha = 32d/(\delta\varepsilon)^2\).
  Here: \(\alpha = 80{,}000\).
- pos: Fique com o log quando ele for positivo, senão use 0.
  Here: \(\log(2e) \approx 1.69\).
- extra: Duas vezes \(\beta\).
  Here: cerca de 271.000.
- need: Então essa quantidade de rótulos sempre basta para a convergência uniforme.
  Here: cerca de 4,1 milhões, onde a cota já caiu para 0,043, abaixo de \(\varepsilon = 0.1\).
- all: Cerca de \(d \log(d/(\delta\varepsilon)^2)/(\delta\varepsilon)^2\) rótulos, vezes uma constante.
  Here: `80000 4105441 0.0427`.
:::

Duas pontas soltas, com \(\varepsilon\) e \(\delta\) abaixo de 1. Um \(m\) desses é muito maior que \(d\), então vale \(2m \ge d\). E \(m/d \ge 32 \log 16 > 88\), de modo que \(2em/d > 478\), \(\log(2em/d) > 6\), e vale \(u \ge 4\) também. Portanto \(6 \Rightarrow 1\), com número e tudo. \(\blacksquare\)
:::

E esse número presta na prática? Os limiares são um bom teste, já que você sabe a contagem deles exatamente, \(\tau(2m) = 2m + 1\). O menor \(m\) em que o teto do teorema cai até \(\varepsilon = 0.1\), com \(\delta = 0.1\), é **662.296**. Com rótulos limpos e um limiar como verdade, o ERM não erra nada no treino, então esse teto é também um teto para o risco verdadeiro do ERM. O argumento das duas tiras da lição 6a faz o mesmo serviço com 30 rótulos.

::: fold A busca que acha 662.296
```python
from math import log, sqrt

def theorem_bound(m, delta, tau_2m):
    return (4 + 2 * sqrt(log(tau_2m))) / (delta * sqrt(2 * m))

eps = delta = 0.1
m = 1
while theorem_bound(m, delta, 2 * m + 1) > eps:
    m *= 2
lo, hi = m // 2, m
while hi - lo > 1:
    mid = (lo + hi) // 2
    ok = theorem_bound(mid, delta, 2 * mid + 1) <= eps
    lo, hi = (lo, mid) if ok else (mid, hi)
print(hi)
```

O programa imprime `662296`. Vá dobrando até o teto ficar baixo o bastante, depois vá cortando a distância ao meio até fechar.
:::

::: talk
**Colega:** Seiscentos mil rótulos para um limiar? A gente tem uma prova para trinta desde a semana passada.

**Revisor:** Uma prova que começa com “se todo rótulo estiver certo”. Os seus estão?

**Colega:** São cliques, mas o número grande é ridículo. O filtro fica bom muito antes disso, eu vi.

**Revisor:** Deve ficar mesmo. O que você viu foi uma rodada. O que eu assino é uma afirmação sobre toda distribuição, antes da rodada.

**Colega:** Então o seu número é de quantos rótulos a gente precisa.

**Revisor:** Não, é de quantos esta prova precisa para dizer sim. Uma prova mais afiada poderia dizer sim mais cedo.
:::

A prova paga duas vezes pela generalidade: Markov põe \(1/\delta\) onde um \(\log(1/\delta)\) daria conta, e a amostra fantasma e as moedas jogam fora fatores constantes. A versão quantitativa e mais afiada do teorema fundamental, enunciada na lição 6a, é provada mais adiante. Esta aqui já responde sim ou não e, com paciência, até dá um número, então é hora de achar o seu.

## Conserte o bug

Primeiro, quanto custa de verdade uma regra quando os cliques são distraídos? Digamos que a regra discorda do que os usuários consideram spam, \([0.55, 0.8]\), numa fração \(w\) das mensagens que chegam. Onde concorda, a regra só erra quando o clique está errado. Onde discorda, erra sempre que o clique está certo:

::: formula
\[ \part{risk}{L_{\mathcal D}(h)} = \part{agree}{0.05\,(1 - w)} + \part{differ}{0.95\, w} = \part{short}{0.05 + 0.9\, w}. \]

```python
def risk(w):
    <<risk|return>> <<agree|0.05 * (1 - w)>> + <<differ|0.95 * w>>

for w in (0.0, 0.2, 0.25):
    print(w, round(risk(w), 4), <<short|round(0.05 + 0.9 * w, 4)>>)
```

```text
0.0 0.05 0.05
0.2 0.23 0.23
0.25 0.275 0.275
```

- agree: Na fração \(1 - w\), em que a regra e os usuários concordam, o clique contradiz a regra 5% das vezes.
  Here: com \(w = 0.2\), dá \(0.04\).
- differ: Na fração \(w\), em que os dois discordam, o clique contradiz a regra 95% das vezes.
  Here: \(0.19\).
- short: Junte os termos: \(0.05 - 0.05w + 0.95w\).
  Here: \(0.05 + 0.18\).
- risk: A chance de um clique novo contradizer a regra.
  Here: 0,23.
- all: 5% pelos cliques distraídos, mais 0,9 para cada unidade de \(w\).
  Here: as três linhas são três tipos de regra, desenhados abaixo.
:::

O melhor intervalo é o próprio \([0.55, 0.8]\): \(w = 0\), risco verdadeiro 0,05. O melhor limiar diz spam acima de 0,55 e tropeça nas newsletters, \(w = 0.2\). Nenhum limiar faz melhor: com o corte abaixo de 0,8, ele chama toda newsletter de spam (\(w \ge 0.2\)), e com o corte em 0,8 ou acima, deixa passar o \([0.55, 0.8]\) inteiro (\(w \ge 0.25\)). E um ERM para uniões de intervalos pode embrulhar cada clique de spam numa faixinha e deixar passar todo o resto. Nenhum erro no treino, mas esse ERM discorda de quase a faixa inteira, \(w = 0.25\). Outras uniões se sairiam melhor. Mas um certificado tem que cobrir a regra que o ERM entregar, seja qual for, inclusive essa.

[[diagram:noisy-clicks]]

Então a meta do revisor, que é ficar no máximo \(\varepsilon = 0.1\) acima do melhor intervalo, quer dizer risco verdadeiro de no máximo 0,15, com confiança \(1 - \delta = 90\%\).

E é assim que se certifica isso. Traga o teto do teorema para \(\varepsilon/2 = 0.05\). Aí os cliques formam uma sequência 0,05-representativa, e a lição 4 faz o resto: o ERM fica no máximo 0,1 acima da melhor regra da classe. Metade da tolerância, porque o ERM pode perdê-la duas vezes: uma quando a nota da regra escolhida sai boa demais, outra quando a nota da melhor regra sai ruim demais. Para os intervalos:

::: formula
\[ \frac{\part{top}{4 + 2\sqrt{\log \part{tau}{\left(\binom{2m}{2} + 2m + 1\right)}}}}{\part{bottom}{\delta \sqrt{2m}}} \part{half}{\le \frac{\varepsilon}{2}} \]

```python
from math import comb, log, sqrt

m, eps, delta = 10_000, 0.1, 0.1
<<tau|tau = comb(2 * m, 2) + 2 * m + 1>>
bound = <<top|(4 + 2 * sqrt(log(tau)))>> / <<bottom|(delta * sqrt(2 * m))>>
print(round(bound, 4), <<half|bound <= eps / 2>>)
```

```text
0.9011 False
```

- tau: A contagem de intervalos da tabela, \(\binom{m}{2} + m + 1\), com \(2m\) pontos no lugar de \(m\).
  Here: cerca de 200 milhões de rotulagens de 20.000 pontos.
- top: O numerador do teorema.
  Here: cerca de 12,7.
- bottom: O denominador.
  Here: \(0.1 \times \sqrt{20{,}000} \approx 14.1\).
- half: O teste: o teto tem que ser no máximo metade da tolerância.
  Here: 0,9 não chega nem perto de 0,05.
- all: Um número de cliques está certificado quando o teto, com a contagem exata dos intervalos, é no máximo \(\varepsilon/2\).
  Here: dez mil cliques não bastam.
:::

Agora é sua vez. O revisor está esperando, o log recebe cinco milhões de cliques por semana, e você escolhe a classe e o número de cliques. Uma regra do jogo: o lançamento espera por cada clique que você pedir, então o revisor só assina se você pedir no máximo 10% a mais que o mínimo que dá o certificado. Perder primeiro está liberado.

[[lab-act2]]

Experimente um milhão de cliques. Aí \(2m = 2{,}000{,}000\), a contagem dos intervalos é \(2{,}000{,}001{,}000{,}001\), o log dela é cerca de 28,32 e a raiz quadrada disso, cerca de 5,32, então o numerador é \(4 + 10.64 = 14.64\). O denominador é \(0.1 \times \sqrt{2{,}000{,}000} \approx 141.42\). O teto fica em cerca de 0,1035, o dobro do que você precisa. Um programa pode procurar o menor número certificado, para os limiares (cuja contagem em \(n\) pontos é \(n + 1\)) e para os intervalos:

```python
from math import comb, log, sqrt

def bound(m, delta, tau_2m):
    return (4 + 2 * sqrt(log(tau_2m))) / (delta * sqrt(2 * m))

tau = {"thresholds": lambda n: n + 1,
       "intervals": lambda n: comb(n, 2) + n + 1}
eps = delta = 0.1
m = 10 ** 6
print(round(bound(m, delta, tau["intervals"](2 * m)), 4))
for name, t in tau.items():
    lo, hi = 1, 2 ** 23
    while hi - lo > 1:
        mid = (lo + hi) // 2
        ok = bound(mid, delta, t(2 * mid)) <= eps / 2
        lo, hi = (lo, mid) if ok else (mid, hi)
    print(name, hi)
print(round(2 * sqrt(log(2)) / delta, 4))
```

O programa imprime `0.1035`, depois `thresholds 2825554`, `intervals 4623683` e `16.6511`. Esse último número é das uniões de intervalos. Elas fragmentam todo conjunto, então \(\tau_{\cup}(2m) = 2^{2m}\) e o log é \(2m \log 2\). Ponha isso na cota e o \(\sqrt{2m}\) se cancela na segunda parte: sobra \(4/(\delta\sqrt{2m}) + 2\sqrt{\log 2}/\delta\), e o segundo termo sozinho vale 16,65, seja qual for o \(m\).

::: broccoli
O seu número não bate? Confira duas coisas: o logaritmo é o natural, e a contagem é tirada em \(2m\) pontos, enquanto a raiz lá embaixo é \(\sqrt{2m}\), e não \(\sqrt{m}\).
:::

Então as três classes se separam sozinhas, do jeito que a dimensão VC de cada uma já avisava.

- **Uniões de intervalos**, infinita: certificado por este teorema, nunca. E o ERM que embrulha faixinhas fica com risco verdadeiro 0,275.
- **Limiares**, 1: certificados com 2.825.554 cliques. Certificados *do quê*? De que o ERM fica no máximo 0,1 acima do melhor limiar, cujo risco é 0,23, portanto no máximo 0,33. Uma classe que não contém a verdade continua errada, por mais bem certificada que esteja, como na lição 1.
- **Intervalos**, 2: certificados com 4.623.683 cliques, dentro dos cinco milhões da semana. Com probabilidade de pelo menos 90%, o risco verdadeiro do ERM é de no máximo \(0.05 + 0.1 = 0.15\).

::: fold Uma rodada do ERM no tamanho certificado
O ERM para intervalos é a varredura do subvetor máximo da lição 6a: um clique de spam pesa \(+1\), um clique ok pesa \(-1\), e ganha o melhor bloco de vizinhos. Ordenar custa tempo \(O(m \log m)\), a varredura \(O(m)\), e os cliques ocupam espaço \(O(m)\). Um clique diz spam quando “está dentro de \([0.55, 0.8]\)” e “foi distraído” discordam, que é o que o `!=` diz.

```python
import random

rng, m, a, b, flip = random.Random(0), 4_623_683, 0.55, 0.8, 0.05
xs = sorted(rng.random() for _ in range(m))
best, lo, hi, run, start = 0, None, None, 0, 0.0
for x in xs:
    w = 1 if (a <= x <= b) != (rng.random() < flip) else -1
    run, start = (run + w, start) if run > 0 else (w, x)
    if run > best:
        best, lo, hi = run, start, x
w = abs(lo - a) + abs(hi - b)
print(f"{lo:.6f} {hi:.6f} {0.05 + 0.9 * w:.6f}")
```

O programa imprime `0.550000 0.800000 0.050000`: as pontas aprendidas batem com as verdadeiras até a sexta casa decimal.

E com só mil cliques? Rode 2.000 vezes e olhe a rodada do meio, a pior, e quantas terminam acima de 0,06:

```python
import random

def true_risk(seed, m=1000, a=0.55, b=0.8):
    rng = random.Random(seed)
    xs = sorted(rng.random() for _ in range(m))
    best, lo, hi, run, start = 0, a, b, 0, 0.0
    for x in xs:
        w = 1 if (a <= x <= b) != (rng.random() < 0.05) else -1
        run, start = (run + w, start) if run > 0 else (w, x)
        if run > best:
            best, lo, hi = run, start, x
    return 0.05 + 0.9 * (abs(lo - a) + abs(hi - b))

risks = sorted(true_risk(seed) for seed in range(2000))
print(round(risks[1000], 3), round(risks[-1], 3),
      sum(r > 0.06 for r in risks))
```

O programa imprime `0.052 0.065 6`.
:::

O certificado promete no máximo 0,15, e uma rodada dessas se sai muito melhor, mesmo com mil cliques: em 2.000 rodadas desse tamanho, o pior risco verdadeiro foi 0,065. Mas uma rodada boa não é um certificado. Você pede 4.623.683 cliques porque é isso que esta prova consegue bancar, e desta vez o revisor assina.

## Resumindo, e o próximo bug

::: recap
- A **função de crescimento** \(\tau_{\mathcal H}(m)\) conta o maior número de rotulagens que uma classe produz em \(m\) pontos. A função vale \(2^m\) até a dimensão VC, e depois os limiares dão \(m + 1\) e os intervalos \(\binom{m}{2} + m + 1\).
- **Lema de Sauer**: dimensão VC \(d\) quer dizer \(\tau_{\mathcal H}(m) \le \sum_{i \le d} \binom{m}{i}\), um polinômio. O motivo: as rotulagens nunca são mais que os subconjuntos fragmentados.
- Uma lista curta basta para fazer uma promessa: com probabilidade de pelo menos \(1 - \delta\), a diferença de toda regra é no máximo \((4 + 2\sqrt{\log \tau_{\mathcal H}(2m)})/(\delta\sqrt{2m})\). O caminho: amostra fantasma, troca no cara ou coroa, contagem.
- Então uma dimensão VC finita dá convergência uniforme, e o círculo do teorema fundamental está fechado.
- No log de cliques, os intervalos conseguem o certificado que você queria, dentro de uma semana de cliques. O certificado dos limiares só garante que você fica perto do melhor limiar, que já erra muito, e as uniões não conseguem certificado nenhum. Os números são tetos generosos.
:::

A caixa de entrada está limpa e o certificado, assinado. Você mal sentou e a sua colega apareceu. “Abri um pull request.” A sua colega disse que score é uma coisa grosseira, e que o que vocês precisam é de **listas de decisão**: “se o score é maior que 0,9 e o remetente é desconhecido, spam; senão, se não tem link, ok; senão, se …; senão, ok”. Listas curtas para semanas tranquilas, compridas quando os spammers ficam espertos, e sem limite de tamanho.

Você confere. As listas de comprimento no máximo \(k\) têm dimensão VC finita, para cada \(k\). Mas a classe de *todas* as listas, de qualquer comprimento, fragmenta conjuntos de todos os tamanhos. Dimensão VC infinita: pelo teorema fundamental, nenhum aprendiz PAC aprende essa classe. E, no entanto, um aprendiz que prefere listas curtas, e só pega uma comprida quando os dados fazem questão, parece perfeitamente sensato. Uma classe dessas pode ser aprendida em algum sentido mais fraco, mas que ainda valha alguma coisa?

## Ainda com fôlego?

Daqui para baixo é tudo extra, na ordem que você quiser.

### Onde o pessoal escorrega

**“O número provado é quantos rótulos comprar.”** Não: é um número que funciona com certeza, e pode ser absurdamente mais que o suficiente: 662.296 para limiares, onde um argumento direto usa 30. Use o argumento direto quando tiver um.

**“Convergência uniforme precisa de classe finita.”** Não precisa, porque os limiares são infinitos. Em 400 scores fixos, os limiares deixam 401 vetores de perda, e a prova nunca precisa de mais que isso. O que uma classe custa é de quantos jeitos ela rotula \(2m\) pontos, e não quantas regras ela tem na lista.

### Teste o que ficou

Escreva alguma coisa antes de espiar, com o seu raciocínio.

**1. Os dois montes.** Por que contar cada cauda uma vez, e as repetidas mais uma, dá exatamente o número de rotulagens? E por que os conjuntos que cobrem as caudas repetidas têm que ser fragmentados pelas regras que têm uma gêmea (a prova chama essas regras de \(\mathcal H'\)), e não por quaisquer regras de \(\mathcal H\)?

::: fold Confira a resposta da pergunta 1
Uma cauda que aparece com um primeiro rótulo só dá uma rotulagem, uma cauda com os dois dá duas, e \(Y_1 \subseteq Y_0\), então o total é \(|Y_0| + |Y_1|\). Para fragmentar \(B \cup \{c_1\}\): pegue \(g \in \mathcal H'\) com os rótulos desejados em \(B\); a gêmea de \(g\) concorda com \(g\) em \(B\) e troca o rótulo de \(c_1\), e um dos dois é o que você quer. Com \(\mathcal H\), uma regra que serve em \(B\) pode não ter gêmea, e aí \(c_1\) fica travado. Para as rotulagens \(\{(0, 0), (0, 1)\}\), a classe fragmenta \(\{c_2\}\), mas não \(\{c_1, c_2\}\). Além disso, \(Y_1\) é a restrição de \(\mathcal H'\), e não de \(\mathcal H\), então a indução tem que rodar em \(\mathcal H'\).
:::

**2. Duas faixas.** Seja \(\mathcal H_2\) a classe “spam se o score está em um de no máximo dois intervalos”. A dimensão VC dessa classe é 4. Calcule \(\tau_{\mathcal H_2}(5)\) e \(\tau_{\mathcal H_2}(10)\), e compare com a soma de Sauer e com \((em/d)^d\).

::: fold Confira a resposta da pergunta 2
Em 5 pontos, sai toda rotulagem menos a 10101, então \(\tau(5) = 31\). Em 10 pontos, o spam são no máximo dois blocos, escolhidos pelas bordas entre 11 vãos: \(\tau(10) = 1 + \binom{11}{2} + \binom{11}{4} = 386\). A soma de Sauer \(\sum_{i \le 4} \binom{m}{i}\) dá 31 e 386, justa nas duas vezes. A cota redonda dá cerca de 133 e 2.133: válida, e bem mais folgada.
:::

**3. Um teto inútil.** Para as uniões de intervalos, o teto do teorema nunca desce abaixo de cerca de 16,65 com \(\delta = 0.1\). Isso prova que as uniões não têm convergência uniforme? Se não, o que prova?

::: fold Confira a resposta da pergunta 3
Não. Um teto que não diz nada não prova nada sobre a diferença de verdade. O que prova é que as uniões de intervalos têm dimensão VC infinita, então não são PAC aprendíveis (lição 6a) e, como a convergência uniforme faria delas PAC aprendíveis (pelo ERM, como na lição 6a), as uniões também não têm convergência uniforme.
:::

### Mais uma charada: quando as contagens são justas?

Para um conjunto finito \(A\), você viu uma corrente de duas desigualdades: o número de rotulagens \(|\mathcal H_A|\) é no máximo o número de subconjuntos de \(A\) que \(\mathcal H\) fragmenta, que é no máximo \(\sum_{i \le d} \binom{|A|}{i}\), com \(d\) a dimensão VC. Ache uma classe para cada um dos quatro casos: as duas igualdades, só a primeira estrita, só a segunda estrita, as duas estritas.

::: fold Duas dicas
Pode tomar o próprio \(A\) como domínio e escrever uma classe como um conjunto de vetores de 0 e 1. Para a primeira desigualdade ser estrita, tente duas rotulagens que discordam nos dois de dois pontos. Para a segunda ser estrita, tente um ponto que nunca é rotulado como spam.
:::

::: fold Uma resposta para cada caso
Em cada caso, os três números são as rotulagens, os subconjuntos fragmentados e a soma de Sauer.

- As duas iguais: limiares em três pontos, \(\{000, 001, 011, 111\}\): 4, 4, 4.
- Só a primeira estrita: \(\{00, 11\}\): 2, 3, 3.
- Só a segunda estrita: \(\{00, 10\}\): 2, 2, 3.
- As duas estritas: \(\{000, 110\}\): 2, 3, 4.
:::
