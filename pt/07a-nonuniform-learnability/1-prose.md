# Aprendizado não uniforme

## Regra comprida paga mais

“Abri um pull request.”

A sua colega está toda satisfeita. A ideia que você ouviu no fim da [lição 6b](../../06b-growth-function/3-page/3-page.html) agora é código. Até hoje, todo filtro ficou preso numa classe que você escolheu de antemão, e todo spam que escapou teria sido pego, segundo ela, com uma pergunta a mais. Por isso o filtro que ela fez aprende uma **lista de decisão**: uma fila de perguntas, lida de cima para baixo. Cada pergunta olha uma feature da mensagem e, se a feature está lá, dá um rótulo na hora. Se nenhuma dispara, vale um rótulo padrão. Assim:

```
se o remetente é desconhecido:            spam
senão, se o assunto diz FREE:             ok
senão, se tem um link:                    spam
em qualquer outro caso:                   ok
```

Quantas perguntas a lista deve ter? Ninguém sabe se são três ou doze, então a sua colega não diz. As listas podem ser do tamanho que quiserem, sobre qualquer feature do catálogo, e o catálogo cresce quase toda semana. Seja qual for a cara do spam, tem sempre uma lista que dá conta de descrever.

O revisor leu o pull request e digitou duas palavras: “Certificado como?”

E o revisor tem um bom argumento. Pegue três mensagens, cada uma com exatamente uma feature presente: \(e_1\) só tem a feature 1, \(e_2\) só a feature 2, \(e_3\) só a feature 3. Rotule como quiser, digamos ok, spam, spam. A lista “feature 1, ok; feature 2, spam; feature 3, spam” acerta as três, porque cada mensagem passa direto pelas perguntas sobre features que não tem e para na pergunta da própria feature. Qualquer uma das 8 rotulagens funciona do mesmo jeito, e nada obriga você a parar em três.

Nas palavras da [lição 6a](../../06a-vc-dimension/3-page/3-page.html), listas de qualquer comprimento **fragmentam** conjuntos de todos os tamanhos: conseguem produzir todas as rotulagens desses conjuntos. Então a **dimensão VC** das listas, o tamanho do maior conjunto que fragmentam, é infinita. E o teorema fundamental não faz rodeio: a classe das listas não é **PAC aprendível**: não existe um número de rótulos, fixado antes de você ver qualquer dado, que deixe um aprendiz (o programa que aprende com os exemplos) quase tão bom quanto a melhor lista, com alta probabilidade, seja qual for a cara do e-mail. Veredito do revisor: pedir mudanças.

Mas a sua colega também não está errada, e é aí que está o bug. Uma lista de três perguntas que acerta mil mensagens rotuladas merece a sua confiança, mas uma lista de quarenta perguntas que acerta todas as trinta mensagens rotuladas não merece nenhuma. Em lista curta devia ser fácil confiar, lista comprida devia exigir mais provas, e nada devia ficar proibido para sempre. Só que o aprendizado PAC pede um número de rótulos só, para a classe inteira, e esse número não existe.

O preço de uma garantia pode depender da lista que você põe em produção? Dá para aprender uma classe de dimensão VC infinita, em algum sentido que ainda valha alguma coisa?

## Uma sala de correio onde as features não acabam

Vamos montar o mundo. As features são numeradas na ordem em que a equipe foi acrescentando. As quatro primeiras você conhece da lição 1: a feature 1 é F (o assunto diz “FREE”), a 2 é L (tem um link), a 3 é U (o remetente é desconhecido), a 4 é N (enviada à noite). Depois vêm a 5, A (tem um anexo), e a 6, R (resposta numa conversa que você começou). A lista de features não tem fim.

Então uma mensagem é uma fileira sem fim de bits, \(x = (x_1, x_2, x_3, \dots)\), com \(x_j = 1\) quando a feature \(j\) está presente, e só uma quantidade finita de bits ligados. O conjunto \(\mathcal X\) de todas as mensagens é infinito, mas mesmo assim dá para listar uma atrás da outra.

Uma lista com \(k\) perguntas se escreve \(h = ((j_1, b_1), \dots, (j_k, b_k); b_0)\): cada par é um número de feature e um rótulo (1 para spam, 0 para ok), e \(b_0\) é o padrão. A lista do pull request é \(((3, 1), (1, 0), (2, 1); 0)\).

::: formula
\[ h(x) = \part{cases}{\begin{cases} \part{label}{b_i} & \text{se } i \text{ é a primeira pergunta com } \part{fires}{x_{j_i} = 1}, \\ \part{default}{b_0} & \text{se nenhuma dispara.} \end{cases}} \]

```python
h = [(3, 1), (1, 0), (2, 1)]

def predict(tests, default, x):
    <<cases|for j, b in tests:
        <<fires|if x[j - 1]:>>
            <<label|return b>>
    <<default|return default>>>>

print(predict(h, 0, (1, 1, 0)))
```

```text
0
```

- fires: A pergunta número \(i\) olha a feature \(j_i\) da mensagem. “\(x_{j_i} = 1\)” diz que essa feature está presente. O Python conta a partir de 0, daí o `x[j - 1]`.
  Here: a mensagem diz FREE e tem um link, de um remetente conhecido. A pergunta 1 é sobre o remetente, \(x_3 = 0\), e fica quieta.
- label: A primeira pergunta que dispara entrega o rótulo \(b_i\) dela, e a lista acabou.
  Here: a pergunta 2 é sobre o FREE, \(x_1 = 1\). A pergunta dispara com rótulo 0.
- default: Se todas as perguntas ficaram quietas, quem responde é o padrão.
  Here: não se chega lá. A pergunta do link, logo abaixo, nem é feita.
- cases: A chave grandona separa dois casos: a linha de cima quando a condição dela vale, a de baixo nos outros. No código, o loop é a linha de cima e a última linha é a de baixo.
  Here: a saída é 0.
- all: Desça pelas perguntas. A primeira cuja feature está presente decide. Se nenhuma está, o padrão decide.
  Here: ok.
:::

[[diagram:decision-list]]

Agora separe as listas pelo tamanho. Seja \(\mathcal H_n\) o conjunto das listas com no máximo \(n\) perguntas, cada uma sobre uma feature diferente entre as features \(1, \dots, n\). O **tamanho** de uma lista é o primeiro \(n\) cujo \(\mathcal H_n\) a contém. Cuidado: o tamanho não é o comprimento, é o alcance da lista no catálogo.

**O tamanho de uma lista é o número mais alto entre as features sobre as quais ela pergunta, e no mínimo 1.** (As perguntas usam features diferentes, então uma lista nunca tem mais perguntas que esse número.) O exemplo do pull request tem tamanho 3. A lista de uma pergunta só, “feature 7 presente, spam; senão, ok”, tem tamanho 7: para pegar essa única feature, foi preciso ir sete posições catálogo adentro. “Tudo é spam”, sem pergunta nenhuma, tem tamanho 1.

Por que contar o alcance, e não só as perguntas? Porque o catálogo não acaba nunca, e sem esse limite até as listas de uma pergunta fragmentariam conjuntos, por maiores que fossem. Então “lista comprida paga mais” quer dizer, na verdade: lista que vai mais longe no catálogo paga mais.

Quantas listas há em \(\mathcal H_1\)? Ou nenhuma pergunta e um padrão (2 listas), ou uma pergunta sobre a feature 1, com um rótulo e um padrão (4 listas). São 6. Para um \(n\) qualquer:

::: formula
\[ \part{size}{|\mathcal H_n|} = \part{default}{2} \part{sum}{\sum_{k=0}^{n}} \part{labels}{2^k} \, \part{pick}{\frac{n!}{(n-k)!}} \]

```python
import math

n = 2
<<size|size>> = <<default|2>> * <<sum|sum(<<labels|2**k>> * <<pick|math.perm(n, k)>>
               for k in range(n + 1))>>
print(size)
```

```text
26
```

- pick: Com \(k\) perguntas, você escolhe \(k\) features diferentes, em ordem: \(n\) opções para a primeira, \(n-1\) para a segunda, e assim por diante. O \(!\) é o fatorial, \(n! = 1 \times 2 \times \cdots \times n\).
  Here: \(n = 2\) dá 1 jeito sem pergunta, 2 com uma pergunta, 2 com duas.
- labels: Cada uma das \(k\) perguntas diz spam ou ok.
  Here: vezes 1, 2 e 4, o que dá 1, 4 e 8.
- sum: Some isso em todas as quantidades de perguntas, de 0 a \(n\).
  Here: \(1 + 4 + 8 = 13\).
- default: E o rótulo padrão dobra tudo.
  Here: 26.
- size: As barras querem dizer “quantos elementos”, então isto é o número de listas.
  Here: \(|\mathcal H_2| = 26\).
- all: Para cada quantidade de perguntas, conte as features em ordem vezes os rótulos, some tudo e dobre por causa do padrão.
  Here: 26 listas de tamanho no máximo 2.
:::

Cresce depressa: 6, 26, 158, 1.266, 12.662 e depois 151.946 listas de tamanho no máximo 6. Mas cada \(\mathcal H_n\) é finito e fica dentro do seguinte. A classe da sua colega junta todos esses conjuntos,

\[ \mathcal H = \bigcup_{n \in \mathbb N} \mathcal H_n, \]
Tip: A classe da sua colega são todas as listas de todos os tamanhos finitos, todas as classes menores despejadas numa só.

em que o U grandão \(\bigcup\) quer dizer “junte tudo o que está em qualquer um destes conjuntos”, um para cada \(n\) em \(\mathbb N = \{1, 2, 3, \dots\}\). **Uma lista está na classe da sua colega quando tem algum tamanho finito.**

[[diagram:ladder]]

Para fragmentar \(d\) mensagens são precisas pelo menos \(2^d\) listas diferentes, então \(\mathcal H_n\) tem dimensão VC no máximo \(\log_2 |\mathcal H_n|\), em que \(\log_2\) pergunta “2 elevado a quanto?”. Cada degrau é finito e dá para aprender. A escada inteira, não, e esse é o argumento do revisor posto em termos exatos.

**A união tem dimensão VC infinita.** *Prova.* Fixe um \(k\) qualquer, e seja \(e_i\) a mensagem que só tem a feature \(i\), para \(i = 1, \dots, k\). Pegue rótulos quaisquer \(y_1, \dots, y_k\). A lista \(((1, y_1), \dots, (k, y_k); 0)\) está em \(\mathcal H_k\). Em \(e_i\), as perguntas de 1 a \(i - 1\) não disparam e a pergunta \(i\) dispara, então a resposta é \(y_i\). Toda rotulagem sai, então \(\mathcal H\) fragmenta \(k\) mensagens, para todo \(k\). \(\blacksquare\)

::: fold Veja as listas acertarem as 32 rotulagens, e por que uma pergunta só já seria demais
Cada um dos 32 jeitos de rotular \(e_1, \dots, e_5\) ganha a sua própria lista:

```python
import itertools

def predict(tests, default, x):
    for j, b in tests:
        if x[j - 1]:
            return b
    return default

k = 5
E = [tuple(int(i == j) for i in range(k)) for j in range(k)]
hits = 0
for y in itertools.product((0, 1), repeat=k):
    tests = list(zip(range(1, k + 1), y))
    hits += all(predict(tests, 0, x) == t for x, t in zip(E, y))
print(hits, 2**k)
```

O programa imprime `32 32`.

Por que as listas de uma pergunta seriam um caso perdido sem um limite no número da feature? O catálogo não tem fim e uma mensagem pode carregar muitas features. Então, para quaisquer \(k\) mensagens, e qualquer subconjunto delas, pode existir uma feature que exatamente esse subconjunto tem, e a única pergunta “essa feature está presente, spam” separa o subconjunto. Amarrar as features ao tamanho mantém cada \(\mathcal H_n\) finito.
:::

## Trinta rótulos, seis tamanhos

Dimensão VC infinita soa como ponto final, mas vamos ver que cara esse problema tem no e-mail de verdade.

Este é o fluxo de mensagens que a gente vai usar a lição inteira. Cada uma das features de 1 a 6 está presente com probabilidade 1/2, independentemente. Da 7 em diante, por acaso, nenhuma aparece nunca, só que o aprendiz não sabe disso. O que os usuários consideram spam segue o exemplo do pull request, com duas perguntas a mais:

\[ f = ((3, 1), (1, 0), (2, 1), (5, 0), (4, 1); 0). \]
Tip: Esta é a lista que define o que é spam de verdade aqui: ela pergunta sobre cinco features, em ordem, e a primeira que estiver presente decide o rótulo. Se nenhuma estiver, a mensagem é ok.

Remetente desconhecido, spam; “FREE”, ok; link, spam; anexo, ok; enviada à noite, spam; no resto, ok. E, como na [lição 3](../../03-a-formal-learning-model/3-page/3-page.html), os usuários nem sempre concordam: 10% dos rótulos saem trocados.

Por isso o **risco verdadeiro** \(L_{\mathcal D}(h)\), a chance de \(h\) rotular errado a próxima mensagem desse fluxo \(\mathcal D\), não tem como ficar abaixo de 0,10, e \(f\) chega lá. Uma lista que discorda de \(f\) numa fração \(p\) das mensagens erra com chance 0,1 onde as duas concordam e 0,9 onde não concordam, o que soma \(0.1 + 0.8p\). “Tudo é spam” discorda de \(f\) em 22 das 64 combinações das features de 1 a 6, então o risco verdadeiro dessa regra é 0,375.

Agora os usuários rotulam \(m = 30\) mensagens, sorteadas de forma **i.i.d.** (independentes, todas de \(\mathcal D\)). Para cada tamanho máximo \(n\), você roda o **ERM**: vasculha \(\mathcal H_n\) inteiro atrás das listas com o menor **risco empírico** \(L_S(h)\), a fração das 30 mensagens rotuladas \(S\) que uma lista erra.

::: guess
O que acontece conforme o tamanho máximo vai de 1 a 6?

- A nota nos rótulos e o risco verdadeiro caem juntos: A nota nos rótulos só pode cair, já que cada classe contém a anterior. O risco verdadeiro não prometeu nada disso.
- O ajuste melhora e a verdade estaciona: É o que a gente torce para acontecer, mas precisa de rótulos suficientes para separar lista boa de lista sortuda.
+ O ajuste melhora e a verdade fica instável: Isso. Mais listas quer dizer mais chances de parecer boa por acidente.
- Nada muda, os dados são os mesmos: São os mesmos, mas as listas que disputam esses dados vão de 6 a 151.946.

---

Aqui está um sorteio de 30 rótulos, com todas as listas vasculhadas.

| máximo \(n\) | listas | menor \(L_S\) | listas empatadas nele | riscos verdadeiros delas |
|---|---|---|---|---|
| 1 | 6 | 0,267 | 2 | 0,375 |
| 2 | 26 | 0,267 | 5 | 0,375 |
| 3 | 158 | 0,167 | 3 | 0,125 a 0,175 |
| 4 | 1.266 | 0,133 | 6 | 0,225 a 0,275 |
| 5 | 12.662 | 0,133 | 127 | 0,100 a 0,425 |
| 6 | 151.946 | 0,133 | 720 | 0,100 a 0,425 |
:::

Com o tamanho máximo em 3, o ERM se sai bem, mas com o máximo em 4 ele ajusta melhor os rótulos e atende pior os usuários. Com o máximo em 6, **720 listas empatam em primeiro lugar**, e vão da melhor possível, 0,100, até 0,425, que é pior do que jogar tudo no spam. Trinta rótulos não separam uma lista da outra, e é a multidão de regras consistentes da lição 1, de volta num palco bem maior.

::: /guess

Fique de olho nesses empates, porque é ali que a encrenca se esconde. Então quanto os rótulos conseguem certificar, para um tamanho? A [lição 4](../../04-uniform-convergence/3-page/3-page.html) respondeu isso para uma classe finita. **Com probabilidade de pelo menos \(1 - \delta\), todas as listas de \(\mathcal H_n\) de uma vez têm o risco verdadeiro a uma certa distância, no máximo, do risco empírico.** Essa distância a gente vai chamar de **folga**. Aqui \(\delta\) é a chance que você admite de a promessa falhar, digamos 0,05.

::: formula
\[ \part{off}{|L_{\mathcal D}(h) - L_S(h)|} \le \part{root}{\sqrt{\part{half}{\frac{\part{log}{\log(\part{top}{2|\mathcal H_n|/\delta})}}{2m}}}} \]

```python
import math

size, delta, m = 158, 0.05, 300
top = <<top|2 * size / delta>>
<<root|gap = math.sqrt(<<half|<<log|math.log(top)>> / (2 * m)>>)>>
print(round(top), round(math.log(top), 3), round(gap, 3))
```

```text
6320 8.751 0.121
```

- top: Duas vezes o número de listas, dividido pela chance de falha. Mais listas ou mais certeza fazem isto crescer.
  Here: \(\mathcal H_3\) tem 158 listas e \(\delta = 0.05\), então 6.320.
- log: O logaritmo natural (base \(e \approx 2.718\)) transforma esse número grande num pequeno.
  Here: 8,751.
- half: Dividir por \(2m\) encolhe isto conforme os rótulos chegam.
  Here: 300 rótulos, então divida por 600.
- root: A raiz quadrada põe o resultado na mesma escala de um risco.
  Here: a folga é 0,121.
- off (no code): O lado esquerdo: quão longe da verdade está a nota nos seus rótulos, para qualquer um dos dois lados.
  Here: no máximo 0,121 para cada uma das 158 listas, a não ser que o sorteio tenha sido um dos 5% azarados.
- all: A nota de nenhuma lista nos rótulos erra por mais que a folga.
  Here: com 300 rótulos, o tamanho 3 fica no máximo 0,121 longe da verdade.
:::

Com 300 rótulos, as folgas de \(n = 1\) a 6 saem 0,096, 0,108, 0,121, 0,134, 0,148 e 0,161. As folgas crescem devagar, só com o logaritmo do tamanho da classe, mas não param nunca de crescer. Uma promessa para a união inteira precisaria da folga de \(n = \infty\), e esse número não existe. Por isso o teorema disse não.

Antes de tirar você dessa, cutuque o bug. O laboratório abaixo roda o mesmo fluxo com todas as listas vasculhadas.

[[lab]]

## Dois tamanhos, um orçamento só

Vá devagar aqui, porque esta é a parte difícil, mas é uma ideia só. Entenda esta seção e as duas seguintes e a lição é sua. As provas ficam dobradas e podem esperar.

Olhe a folga de novo. Aquele \(\delta\) é um **orçamento**: a probabilidade total que você pode gastar sendo enganado. A lição 4 gastou o orçamento inteiro numa classe só, mas ninguém disse que tem que ser assim.

Esqueça por um momento a escada sem fim e fique com dois degraus, o tamanho 1 (6 listas) e o tamanho 3 (158 listas). Divida os 0,05 ao meio. Rode a cota da lição 4 no tamanho 1 com chance de falha 0,025, e no tamanho 3 com os outros 0,025. A chance de **alguma** das duas promessas falhar é no máximo a soma, 0,05. É a **cota da união** (*union bound*), da [lição 2](../../02-a-gentle-start/3-page/3-page.html). Então as duas valem ao mesmo tempo, com o orçamento que você já tinha.

::: pencil
O que o tamanho 3 perdeu por ficar com a metade? Calcule a folga dele com 300 rótulos e chance de falha 0,025 em vez de 0,05.

:::: answer Confira
\(2 \times 158 / 0.025 = 12{,}640\), o logaritmo disso é 9,445, dividido por 600 dá 0,01574, e a raiz quadrada é **0,125**. Era 0,121. Metade do orçamento custou menos de meio ponto percentual, porque o logaritmo mal nota um fator 2. (O tamanho 1 fica com 0,101.)
::::
:::

Ou seja, dividir sai barato. Dá para cortar a parte de um tamanho até virar uma lasquinha, e a folga dele só sobe um pouquinho. Isso abre a porta para dar uma fatia a *cada* tamanho, para sempre, contanto que as fatias somem no máximo \(\delta\).

Existe uma regra sobre a hora de cortar as fatias, e é fácil errar nela.

::: guess
A sua colega sorteou 1.000 rótulos com o orçamento inteiro no tamanho 1, viu que uma lista de tamanho 5 era a que melhor ajustava, mudou o orçamento inteiro para o tamanho 5 e refez a conta nos mesmos rótulos. A cota deu 0,183, abaixo dos 0,20 do revisor. O revisor pode assinar?

- Pode, 0,183 é menos que 0,20: A conta está certa, mas pergunte: os 95% eram uma promessa sobre o quê?
- Pode, se o risco verdadeiro da lista for baixo: O revisor nunca vê o risco verdadeiro. Um certificado tem que parar em pé só com os rótulos.
+ Não, as fatias foram escolhidas depois de ver os rótulos: Isso. A fatia foi atrás da sorte do sorteio, e não há orçamento que cubra isso.
- Não, um tamanho não pode levar o orçamento inteiro: Pode, sim. Tudo num tamanho soma 1, e isso vale, desde que decidido antes.

---

A cota da união somou as chances de falha de promessas fixadas **antes de os rótulos chegarem**. Se os rótulos tivessem saído de outro jeito, a sua colega teria apostado em outro tamanho, então, na prática, ela usou um orçamento cheio em cada tamanho que podia ter escolhido. **Primeiro se escolhem as fatias, depois se sorteiam os rótulos.**
:::

## Uma fatia para cada tamanho

Escreva a fatia do tamanho \(n\) como \(w(n)\,\delta\), em que \(w(n)\) é a fração do orçamento que o tamanho \(n\) recebe. A função \(w\) se chama **função de pesos**, e ela recebe um tamanho e devolve um número de 0 a 1, e todos os pesos juntos têm que somar no máximo 1:

\[ w(1) + w(2) + w(3) + \cdots \le 1. \]
Tip: Por mais tamanhos que existam, as frações do orçamento que você distribui entre eles nunca podem somar mais que o orçamento inteiro.
Formal: \(\sum_{n=1}^{\infty} w(n) \le 1\) com \(0 \le w(n) \le 1\).

Com dez tamanhos, dava para dar um décimo a cada um, sem favoritos. Com infinitos, não dá: fatias positivas e iguais somam infinito. **Você é obrigado a puxar para algum lado**, e puxar para as listas curtas já era o que você queria. Duas escolhas clássicas:

\[ w(n) = \frac{6}{\pi^2 n^2} \qquad \text{e} \qquad w(n) = 2^{-n}. \]
Tip: Dois jeitos de repartir o orçamento entre todos os tamanhos: um encolhe com o quadrado do tamanho, o outro cai pela metade a cada passo, e os dois somam exatamente 1.

A segunda cai pela metade a cada passo: 1/2, 1/4, 1/8, e isso soma 1. A primeira encolhe como \(1/n^2\). O \(6/\pi^2 \approx 0.608\), com essa cara esquisita, só está ali para a soma dar exatamente 1, já que \(1 + 1/4 + 1/9 + \cdots\) dá exatamente \(\pi^2/6\). A gente vai usar a primeira, que é mais gentil com as listas compridas: a segunda deixa para o tamanho 20 menos de um milionésimo.

Agora o tamanho \(n\) calcula a folga dele com a própria fatia:

::: formula
\[ \part{gap}{\text{folga}_n} = \sqrt{\frac{\log(2|\mathcal H_n| / (\part{share}{\part{w}{w(n)}\,\delta}))}{2m}} \]

```python
import math

n, size, delta, m = 3, 158, 0.05, 300
<<w|w>> = 6 / (math.pi**2 * n**2)
<<share|share = w * delta>>
<<gap|gap>> = math.sqrt(math.log(2 * size / share) / (2 * m))
print(round(w, 4), round(share, 5), round(gap, 4))
```

```text
0.0675 0.00338 0.1381
```

- w: O peso deste tamanho: a fração do orçamento que cabe a ele.
  Here: o tamanho 3 fica com \(0.608 / 9 = 0.0675\).
- share: Essa fração de \(\delta\) é a chance de falha que este tamanho pode usar.
  Here: \(0.0675 \times 0.05 = 0.0034\), cerca de um quinze avos do orçamento.
- gap: A mesma folga de antes, com a fatia onde ficava o \(\delta\). Dentro do logaritmo, isso soma \(\log(1/w(n))\).
  Here: 8,751 vira \(8.751 + 2.70\), e a folga vai de 0,121 para 0,138.
- all: A mesma cota, com uma chance de falha menor e uma folga um pouco maior.
  Here: 0,138 em vez de 0,121.
:::

Um quinze avos do orçamento, e a folga cresceu menos de dois pontos percentuais. Uma lista comprida tem uma fatia minúscula, então paga mais, e esse a mais são as provas que ela fica devendo.

[[diagram:budget]]

## Deixe a cota escolher

Agora toda lista, de todo tamanho, vem com uma promessa, que vale a não ser num sorteio azarado (chance no máximo \(\delta\)): **risco verdadeiro no máximo igual ao risco empírico mais a folga do tamanho dela**. Chame essa soma de **cota** da lista. (Cota aqui é um teto para o risco, e não a fatia do orçamento.) E ponha em produção a lista de menor cota. Esse aprendiz se chama **minimização do risco estrutural**, ou **SRM**.

Aqui está ele com \(m = 300\) rótulos, num sorteio do nosso fluxo. Listas mais compridas ajustam melhor, as folgas crescem, e a soma das duas coisas tem um fundo.

[[diagram:srm-curve]]

Os tamanhos 1 e 2 não dão conta dos dados. Os tamanhos 5 e 6 são os que melhor ajustam, e as folgas maiores comem a vantagem. **A menor cota está no tamanho 3, então o SRM põe em produção a lista de três perguntas** do pull request. O risco verdadeiro dela é 0,125.

Com 1.000 rótulos, o mesmo procedimento entrega a lista de cinco perguntas \(f\), risco verdadeiro 0,100, porque agora as provas pagam o comprimento. Com 30 rótulos, entrega “tudo é spam” com uma cota de 0,58, que é o jeito do SRM de dizer, com toda a honestidade, que trinta rótulos não certificam quase nada.

É o desejo da sua colega, com garantia: lista comprida pode, só tem que fazer por merecer.

E isso responde à pergunta do começo. Uma classe é **aprendível não uniformemente** quando, para cada regra dela, algum número de rótulos basta para o aprendiz se sair mais ou menos tão bem quanto essa regra. O número pode ser diferente para regras diferentes. Essa única concessão deixa que uma classe de dimensão VC infinita seja aprendida.

::: pencil
A chefe pergunta: “Quantos rótulos até o filtro ficar no máximo 0,1 acima da melhor lista de qualquer comprimento?” O seu aprendiz é não uniforme. Dá para dar um número à chefe?

:::: answer Confira
Não. Dá para dar um número para qualquer lista que ela nomear. “A melhor lista” é uma que você só conhece depois de aprender, e é o tamanho dela que define o número.
::::
:::

::: fold A mesma tabela em números, e o programa que imprime
| tamanho \(n\) | \(w(n)\) | melhor \(L_S\) | folga | cota |
|---|---|---|---|---|
| 1 | 0,6079 | 0,37 | 0,0998 | 0,4698 |
| 2 | 0,152 | 0,37 | 0,1213 | 0,4913 |
| 3 | 0,0675 | 0,1333 | 0,1381 | **0,2714** |
| 4 | 0,038 | 0,1333 | 0,1533 | 0,2866 |
| 5 | 0,0243 | 0,1133 | 0,1676 | 0,2809 |
| 6 | 0,0169 | 0,1133 | 0,1812 | 0,2945 |

```python
import math

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

def w(n):
    return 6 / (math.pi**2 * n**2)

def eps(n, m, delta):
    return math.sqrt(math.log(2 * size_H(n) / delta) / (2 * m))

LS = [0.37, 0.37, 0.1333, 0.1333, 0.1133, 0.1133]
for n, r in enumerate(LS, start=1):
    e = eps(n, 300, w(n) * 0.05)
    print(n, round(w(n), 4), r, round(e, 4), round(r + e, 4))
```

O programa imprime as seis linhas da tabela. Os riscos empíricos exatos são 111/300, 40/300 e 34/300, então, com 40/300, a cota do tamanho 3 é 0,2715.

E as duas funções de pesos lado a lado, com as somas:

```python
import math

def w_pi(n):
    return 6 / (math.pi**2 * n**2)

def w_two(n):
    return 2.0 ** -n

for n in (1, 2, 3, 6):
    share = w_pi(n) * 0.05
    print(n, round(w_pi(n), 4), w_two(n), round(share, 5))
print(round(sum(w_pi(n) for n in range(1, 10**6)), 6))
print(sum(w_two(n) for n in range(1, 60)))
```

O programa imprime `1 0.6079 0.5 0.0304`, `2 0.152 0.25 0.0076`, `3 0.0675 0.125 0.00338` e `6 0.0169 0.015625 0.00084`, depois `0.999999` e `1.0`.
:::

::: talk
**Aproximação:** Eu quero listas compridas. Quanto mais comprida a lista, mais perto da verdade chega a minha melhor lista.

**Estimação:** E quanto mais listas existem, mais fácil é pegar uma sortuda. A sua melhor lista é ótima. Você acha ela com 300 rótulos?

**Aproximação:** Então você ficaria no tamanho 1 para sempre?

**Estimação:** Não, porque aí até a sua melhor lista manda para o spam as mensagens erradas. Eu quero uma lista mais comprida quando os rótulos puderem pagar por ela.

**Aproximação:** E quem decide?

**Estimação:** A cota. Você fica com o tamanho em que o que se ganha de ajuste vale o que se paga de folga.
:::

Essas são as duas metades do erro da [lição 5](../../05-no-free-lunch/3-page/3-page.html). O SRM abre mão de um pouco de **erro de aproximação** (uma lista mais curta do que poderia usar) para manter o **erro de estimação** (uma lista escolhida por sorte) debaixo de um teto que dá para certificar.

## Conserte o bug

De volta ao pull request, o revisor ofereceu um trato. Listas de qualquer comprimento podem ir para produção, se:

- a lista que for para lá tiver um certificado, uma cota do SRM com \(\delta = 0.05\), de no máximo **0,20**;
- os pesos estiverem escritos na mudança antes de os rótulos serem sorteados;
- você comprar **um lote** de rótulos, de no máximo **1.000**.

O laboratório começa com o orçamento inteiro no tamanho 1 e só 100 rótulos. Cada lote ali é sorteado na hora, então ninguém viu antes, nem você.

[[lab-act2]]

## Resumindo

::: recap
- **Aprendível não uniformemente:** para cada hipótese \(h\), algum número de rótulos \(m^{\mathrm{NUL}}(\varepsilon, \delta, h)\) deixa o aprendiz à altura de \(h\), em qualquer distribuição. Classes PAC aprendíveis agnosticamente são aprendíveis não uniformemente, mas o contrário não vale.
- Listas de decisão de qualquer comprimento são uma união enumerável de classes aprendíveis, uma por tamanho, e isso basta (também é necessário, como se vê mais abaixo). A dimensão VC das listas é infinita, então elas não são PAC aprendíveis.
- **A cota do SRM** reparte \(\delta\) com pesos que somam no máximo 1, fixados antes dos rótulos. Toda hipótese leva a folga da classe dela com a fatia dessa classe.
- O **SRM** põe em produção o menor risco empírico mais folga. Listas compridas são bem-vindas, e pagam mais.
:::

## O próximo bug

Olhe só o que você fez. Uma classe de dimensão VC infinita, que o teorema fundamental tinha dado por perdida, agora entrega listas com certificado. A sua colega ganha as listas de qualquer comprimento, e o revisor assina uma por uma, um lote honesto de cada vez.

Aí o suporte (o *help desk*) pediu o mesmo filtro. O spam que chega no suporte é phishing, e além disso a equipe acabou de acrescentar a feature mais nova ao catálogo: a feature 20, P, a mensagem pede uma senha. No e-mail do suporte, o spam segue duas perguntas: senha, spam; remetente desconhecido, spam; no resto, ok.

O SRM, com os pesos assinados e os 1.500 rótulos que o suporte consegue pagar, achou a lista certa, mas o certificado voltou com **0,2381**, e o sarrafo é 0,20.

A lista pergunta sobre a feature 20, então o tamanho dela é 20, e o SRM cobra dela o preço de qualquer lista de \(\mathcal H_{20}\): são cerca de 8,4 septilhões delas, um número de 25 dígitos. Duas perguntas, pelo preço de septilhões de listas. Será que dá para repartir o orçamento lista por lista, para que uma lista pague pelo que diz, e não pelas companhias com quem anda? É a próxima lição.

## A mesma coisa, dita com todas as letras

A história acabou e o filtro foi para produção, mas fique se quiser saber exatamente o que você usou, e para quais classes funciona: três teoremas, cada um com o recado numa frase e a prova dobrada.

Comece pela promessa. Uma garantia PAC dá um número de rótulos que funciona contra todos os rivais da classe. A gente afrouxa uma coisa só: o número pode depender do rival. Um aprendiz fica **à altura** de uma lista \(h'\), a menos de \(\varepsilon\), quando, tirando sorteios azarados (chance \(\delta\)), o que o aprendiz devolve é no máximo \(\varepsilon\) pior que \(h'\). Ficar à altura de “tudo é spam” pode pedir muito menos rótulos que ficar à altura de \(f\).

**Definição (aprendizado não uniforme).** Uma classe \(\mathcal H\) é **aprendível não uniformemente** se existem um aprendiz \(A\) e uma função \(m^{\mathrm{NUL}}_{\mathcal H}: (0,1)^2 \times \mathcal H \to \mathbb N\) tais que, para todo \(\varepsilon, \delta \in (0, 1)\) e todo \(h \in \mathcal H\), se \(m \ge m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon, \delta, h)\), então, para toda distribuição \(\mathcal D\), com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\),

\[ L_{\mathcal D}(A(S)) \le L_{\mathcal D}(h) + \varepsilon. \]
Tip: O filtro que o aprendiz devolve erra, em mensagens novas, no máximo \(\varepsilon\) mais vezes que o rival em questão, \(h\), a não ser num sorteio azarado.
Formal: Exigido com probabilidade de pelo menos \(1 - \delta\) quando \(m \ge m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon, \delta, h)\).

Em palavras: a função \(m^{\mathrm{NUL}}\) (NUL de *nonuniform learnability*, aprendizado não uniforme) recebe a acurácia \(\varepsilon\), a chance de falha \(\delta\) **e uma hipótese \(h\)**, e devolve um número de rótulos. Com essa quantidade, o que o aprendiz devolve, \(A(S)\), é no máximo \(\varepsilon\) pior que \(h\). O número pode crescer com \(h\). Continua não podendo depender do fluxo de mensagens \(\mathcal D\). Aqui \(\mathcal D\) é uma distribuição qualquer sobre pares de mensagem e rótulo, então os rótulos podem ter ruído (o cenário **agnóstico** da lição 3), e o risco conta rótulos errados, a perda 0-1.

A promessa antiga implica a nova. Se uma classe é **PAC aprendível agnosticamente**, o aprendiz fica no máximo \(\varepsilon\) acima do melhor da classe, e o melhor nunca é pior que um \(h\) em particular. Então o mesmo número, \(m_{\mathcal H}(\varepsilon, \delta)\), serve de \(m^{\mathrm{NUL}}\) para qualquer \(h\). Mas o contrário não vale, e as listas de decisão são a prova.

::: fold A promessa agnóstica de novo, em símbolos
Uma classe \(\mathcal H\) é PAC aprendível agnosticamente se existem um aprendiz \(A\) e uma função \(m_{\mathcal H}: (0,1)^2 \to \mathbb N\) tais que, para todo \(\varepsilon, \delta \in (0, 1)\) e toda \(\mathcal D\), se \(m \ge m_{\mathcal H}(\varepsilon, \delta)\), então com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\),

\[ L_{\mathcal D}(A(S)) \le \min_{h' \in \mathcal H} L_{\mathcal D}(h') + \varepsilon. \]
Tip: O filtro que o aprendiz devolve erra, em mensagens novas, no máximo \(\varepsilon\) mais vezes que a melhor regra da classe inteira, a não ser num sorteio azarado.
Formal: Exigido com probabilidade de pelo menos \(1 - \delta\) quando \(m \ge m_{\mathcal H}(\varepsilon, \delta)\).

O menor risco da classe é no máximo o risco de um \(h \in \mathcal H\) qualquer, então o lado direito é no máximo \(L_{\mathcal D}(h) + \varepsilon\). Isso dá \(m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon, \delta, h) = m_{\mathcal H}(\varepsilon, \delta)\).
:::

### A cota vale para todas as listas de uma vez

Para enunciar isso para qualquer escada de classes, e não só para listas, vire a pergunta da lição 4 ao contrário. A **convergência uniforme** respondia “quantos rótulos deixam a nota de toda hipótese diferindo no máximo \(\varepsilon\) do risco verdadeiro dela?”. A gente chamou esse número de \(m^{\mathrm{UC}}_{\mathcal H_n}(\varepsilon, \delta)\). Agora você pergunta: com os \(m\) rótulos que eu tenho, quão pequeno é o \(\varepsilon\) que dá para certificar?

**\(\varepsilon_n(m, \delta)\) é a menor folga que \(m\) exemplos conseguem certificar para \(\mathcal H_n\) com chance de falha \(\delta\).** Para listas de três perguntas e 300 rótulos, são os 0,121 que você já conheceu.

::: fold Convergência uniforme de novo, em símbolos
Uma classe \(\mathcal H\) tem a **propriedade de convergência uniforme** se existe uma função \(m^{\mathrm{UC}}_{\mathcal H}\) tal que, para todo \(\varepsilon, \delta \in (0, 1)\) e toda \(\mathcal D\), quaisquer \(m \ge m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\) exemplos i.i.d. fazem todo \(h \in \mathcal H\) satisfazer \(|L_S(h) - L_{\mathcal D}(h)| \le \varepsilon\), com probabilidade de pelo menos \(1 - \delta\). Uma classe finita tem essa propriedade, com

\[ m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta) \le \Big\lceil \frac{\log(2|\mathcal H|/\delta)}{2\varepsilon^2} \Big\rceil. \]
Tip: Para uma classe finita, essa quantidade de rótulos basta para a nota de toda regra diferir no máximo \(\varepsilon\) do risco verdadeiro dela, a não ser em sorteios azarados.
Formal: Para a perda 0-1 e exemplos i.i.d.; os sorteios azarados têm probabilidade no máximo \(\delta\).

Para \(\mathcal H_3\) com \(\varepsilon = \delta = 0.05\), são 1.751. E o teorema fundamental da lição 6a diz que, para rótulos de sim ou não e a perda 0-1, convergência uniforme, ser PAC aprendível agnosticamente, ser PAC aprendível e ter dimensão VC finita andam sempre juntos.
:::

::: fold A folga, definida com exatidão e procurada por um programa
::: formula
\[ \part{gap}{\varepsilon_n(m, \delta)} = \part{min}{\min} \part{set}{\{ \varepsilon \in (0, 1) : \part{enough}{m^{\mathrm{UC}}_{\mathcal H_n}(\varepsilon, \delta) \le m} \}} \]

```python
import math

def m_uc(eps, size=158, delta=0.05):
    return math.ceil(math.log(2 * size / delta) / (2 * eps**2))

grid = [i / 10000 for i in range(1, 10000)]
m = 300
ok = <<set|[e for e in grid if <<enough|m_uc(e) <= m>>]>>
<<gap|print(<<min|min(ok)>>)>>
```

```text
0.1208
```

- enough: Uma pergunta de sim ou não sobre uma acurácia \(\varepsilon\): os seus \(m\) rótulos bastam para ela?
  Here: 300 rótulos bastam para \(\varepsilon = 0.1\)? Não. Para 0,15? Sim.
- set: Junte todas as acurácias entre 0 e 1 que dão “sim”. Os dois-pontos se leem “tal que”. O código testa uma grade com passos de 0,0001.
  Here: tudo na grade de 0,1208 para cima.
- min: Fique com a menor delas. (Se os valores só vão chegando perto e nunca alcançam, leia \(\min\) como o maior número abaixo de todos eles. Aqui nada muda.)
  Here: 0,1208.
- gap: Essa é a folga de \(\mathcal H_n\): \(\varepsilon_n(m, \delta)\).
  Here: os mesmos 0,121 que a raiz quadrada deu para o tamanho 3.
- all: A menor distância que \(m\) exemplos conseguem certificar para \(\mathcal H_n\). Se nenhum \(\varepsilon\) der “sim” (poucos rótulos, uma fatia minúscula), leia como \(+\infty\): esses rótulos não certificam nada.
  Here: 0,121.
:::

:::

Dois fatos saem direto dessa definição, e as provas não precisam de mais nada:

1. Para todo \(m\), \(\delta\) e \(\mathcal D\), com probabilidade de pelo menos \(1 - \delta\), todo \(h \in \mathcal H_n\) tem \(|L_{\mathcal D}(h) - L_S(h)| \le \varepsilon_n(m, \delta)\).
2. Se \(m \ge m^{\mathrm{UC}}_{\mathcal H_n}(\varepsilon, \delta)\), então \(\varepsilon_n(m, \delta) \le \varepsilon\).

Para uma classe finita, a fórmula da raiz quadrada tem as duas propriedades, então dá para usar essa fórmula como \(\varepsilon_n\). Se um peso é 0, ou se os rótulos são poucos demais para qualquer \(\varepsilon\), leia a folga como \(+\infty\): sem promessa.

**Reparta o orçamento pelos pesos, e todas as promessas valem ao mesmo tempo.** É a licença para olhar todas as listas, escolher uma e ainda assim assinar.

**Teorema (a cota do SRM).** Seja \(w: \mathbb N \to [0, 1]\) com \(\sum_{n=1}^{\infty} w(n) \le 1\), e seja \(\mathcal H = \bigcup_n \mathcal H_n\), em que cada \(\mathcal H_n\) tem a propriedade de convergência uniforme. Então, para todo \(\delta \in (0, 1)\) e toda distribuição \(\mathcal D\), com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), vale o seguinte simultaneamente para todo \(n \in \mathbb N\) e todo \(h \in \mathcal H_n\):

\[ |L_{\mathcal D}(h) - L_S(h)| \le \varepsilon_n(m, w(n) \cdot \delta). \]
Tip: Para toda lista de todo tamanho, a nota nos seus rótulos não erra o risco verdadeiro por mais que a folga do tamanho dela com a fatia do orçamento daquele tamanho, a não ser num sorteio azarado.
Formal: Todas essas desigualdades valem juntas com probabilidade de pelo menos \(1 - \delta\).

Por consequência, com probabilidade de pelo menos \(1 - \delta\),

::: formula
\[ \part{every}{\forall h \in \mathcal H}, \quad \part{true}{L_{\mathcal D}(h)} \le \part{train}{L_S(h)} + \part{min}{\min_{\part{set}{n : h \in \mathcal H_n}}} \part{gap}{\varepsilon_n(m, \part{share}{w(n) \cdot \delta})}. \]

```python
import math

def gap(n, share):
    size = 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))
    return math.sqrt(math.log(2 * size / share) / (2 * 300))

train = 40 / 300
<<share|share = lambda n: 6 / (math.pi**2 * n**2) * 0.05>>
sizes = <<set|range(3, 7)>>
<<gap|gaps = [gap(n, share(n)) for n in sizes]>>
<<min|price = min(gaps)>>
print([round(g, 4) for g in gaps])
print(round(<<train|train>>, 4), round(price, 4))
print(round(train + price, 4), <<true|0.125>> <= train + price)
```

```text
[0.1381, 0.1533, 0.1676, 0.1812]
0.1333 0.1381
0.2715 True
```

- share: O pedaço do orçamento de falha que o tamanho \(n\) recebeu antes de os rótulos chegarem.
  Here: o tamanho 3, o da lista do pull request, fica com \(0.0675 \times 0.05 \approx 0.0034\).
- gap: O preço de uma classe: quão longe da verdade pode estar uma nota nos seus \(m\) rótulos, quando a classe só pode usar essa fatia.
  Here: \(0.138\) para \(\mathcal H_3\) com 300 rótulos.
- set: Todos os tamanhos cuja classe contém a sua lista.
  Here: 3, 4, 5 e assim para sempre. O programa vai até 6, e as folgas só crescem.
- min: Cada uma dessas classes oferece uma folga à sua lista, e você pode ficar com a menor.
  Here: \(0.138\), a do tamanho da própria lista.
- train: A nota da lista nos rótulos que você tem.
  Here: ela erra 40 de 300, \(0.1333\).
- true: O risco dela em mensagens novas, o número que interessa e que você não vê.
  Here: \(0.125\).
- every (no code): \(\forall\) se lê “para todo”: a promessa cobre todas as listas ao mesmo tempo, então dá para olhar todas e só depois escolher.
  Here: a lista do pull request e todas as outras listas de todos os tamanhos.
- all: Nenhuma lista erra mais vezes em mensagens novas do que a nota dela nos seus rótulos mais o menor preço entre as classes que a contêm, para todas as listas de uma vez, a não ser num sorteio azarado (chance no máximo \(\delta\)).
  Here: \(0.125 \le 0.1333 + 0.1381\).
:::

A segunda linha é a que você usa. O A de cabeça para baixo, \(\forall\), se lê “para todo”. Uma lista de tamanho 3 também está em \(\mathcal H_4\), em \(\mathcal H_5\) e assim por diante, cada classe oferece uma folga, e ela pode ficar com a menor. Com pesos que nunca crescem com \(n\), como os nossos, as folgas das nossas listas crescem com \(n\), então a menor é a do tamanho da própria lista, \(n(h) = \min\{n : h \in \mathcal H_n\}\). O SRM sempre usa essa.

*O truque:* um evento ruim por classe, cada um tão improvável quanto a fatia dela, e a cota da união sobre infinitos deles.

::: fold A prova, e um programa que soma as fatias
*Prova.* Para cada \(n\), seja \(B_n\) o conjunto das sequências de treino \(S\) em que algum \(h \in \mathcal H_n\) tem \(|L_{\mathcal D}(h) - L_S(h)| > \varepsilon_n(m, w(n)\delta)\). São os sorteios ruins para a classe \(n\).

::: steps
**Cada evento ruim é improvável.** Escrevendo \(\mathcal D^m(B)\) para a chance de \(S\) cair em \(B\), o fato 1 com chance de falha \(w(n)\delta\) diz que \(\mathcal D^m(B_n) \le w(n)\delta\). Quando \(w(n) = 0\), \(B_n\) é vazio pela nossa convenção.
Why: cada classe recebeu exatamente essa fatia.

**Primeiro, um número finito de classes.** Para qualquer \(N\),
\[ \mathcal D^m\Big(\bigcup_{n \le N} B_n\Big) \le \sum_{n \le N} \mathcal D^m(B_n) \le \delta \sum_{n \le N} w(n) \le \delta. \]
Tip: A chance de pelo menos um dos \(N\) primeiros tamanhos pegar um sorteio ruim é no máximo a soma das chances de cada um, e essas fatias nunca somam mais que \(\delta\).
Formal: Cota da união, depois \(\mathcal D^m(B_n) \le w(n)\delta\) e \(\sum_n w(n) \le 1\).
Why: a cota da união, depois cada chance trocada pela fatia, depois fatias que nunca passam do orçamento.

**Todos eles.** Os conjuntos \(\bigcup_{n \le N} B_n\) crescem com \(N\), e juntos formam \(\bigcup_n B_n\). Então \(\mathcal D^m(\bigcup_n B_n)\) é o limite das probabilidades deles, que é no máximo \(\delta\).
Why: a probabilidade é contínua ao longo de eventos crescentes, e o limite de números que não passam de \(\delta\) não passa de \(\delta\).

**Fora da união, tudo vale.** Se \(S\) não está em nenhum \(B_n\), todo \(h\) de todo \(\mathcal H_n\) tem o risco empírico e o verdadeiro diferindo no máximo \(\varepsilon_n(m, w(n)\delta)\). Isso acontece com probabilidade de pelo menos \(1 - \delta\). Uma hipótese que está em várias classes ganha de cada uma uma cota superior válida, então a menor também vale. \(\blacksquare\)
Why: a primeira frase é a definição do evento bom, e a segunda é a probabilidade dele.
:::

Com \(\delta = 0.05\), veja quanto do orçamento já foi entregue às primeiras 1, 6 e 1.000 classes:

```python
import math

delta = 0.05
for N in (1, 6, 1000):
    w = sum(6 / (math.pi**2 * n**2) for n in range(1, N + 1))
    print(N, round(delta * w, 4))
```

O programa imprime `1 0.0304`, `6 0.0453` e `1000 0.05`.
:::

Em símbolos, o aprendiz que você acabou de pilotar é este:

::: formula
\[ \mathrm{SRM}(S) \in \part{argmin}{\operatorname*{argmin}_{h \in \mathcal H}} \Big[ \part{fit}{L_S(h)} + \part{price}{\varepsilon_{n(h)}\big(m, w(n(h)) \cdot \delta\big)} \Big] \]

```python
fit = {1: 0.37, 2: 0.37, 3: 0.1333,
       4: 0.1333, 5: 0.1133, 6: 0.1133}
gap = {1: 0.0998, 2: 0.1213, 3: 0.1381,
       4: 0.1533, 5: 0.1676, 6: 0.1812}
n = <<argmin|min(fit, key=lambda n: <<fit|fit[n]>> + <<price|gap[n]>>)>>
print(n, round(fit[n] + gap[n], 4))
```

```text
3 0.2714
```

- fit: O quanto a lista vai mal nos seus rótulos.
  Here: 0,1333 para a melhor lista de tamanho 3.
- price: A folga do tamanho da própria lista, calculada com a fatia desse tamanho.
  Here: 0,1381.
- argmin: Não é o menor valor, e sim **qual** lista chega nele. Pode haver empate, então é um conjunto, e o \(\in\) diz que o SRM devolve uma delas. O código compara a melhor lista de cada tamanho, o que basta.
  Here: tamanho 3, com cota 0,2714.
- all: Devolva uma lista em que ajuste mais preço seja o menor possível.
  Here: a lista de três perguntas.
:::

### O SRM é um aprendiz não uniforme

**Agora a recompensa: contra uma lista de tamanho \(n\), o SRM só precisa dos rótulos necessários para aprender o tamanho \(n\) com metade da acurácia e a fatia daquele tamanho.** Por que metade? A folga é paga duas vezes, uma para avalizar a lista que o SRM põe em produção e outra para avalizar a lista com que ela compete.

**Teorema (o SRM é um aprendiz não uniforme).** Seja \(\mathcal H = \bigcup_n \mathcal H_n\), em que cada \(\mathcal H_n\) tem a propriedade de convergência uniforme, e seja \(w(n) = 6/(\pi^2 n^2)\). Então \(\mathcal H\) é aprendível não uniformemente pela regra do SRM, com

\[ m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon, \delta, h) \le m^{\mathrm{UC}}_{\mathcal H_{n(h)}}\Big(\frac{\varepsilon}{2}, \frac{6\delta}{(\pi n(h))^2}\Big). \]
Tip: Para acompanhar uma lista em particular, o SRM não precisa de mais rótulos que os necessários para aprender só o tamanho dela, com metade da tolerância e a fatia do orçamento daquele tamanho.
Formal: \(n(h)\) é o menor \(n\) com \(h \in \mathcal H_n\), e a fatia é \(w(n(h))\,\delta\).

Para a lista de três perguntas com \(\varepsilon = 0.1\) e \(\delta = 0.05\), a classe finita dá um número que se calcula:

::: formula
\[ \part{need}{m} = \part{ceil}{\Big\lceil} \frac{\part{log}{\log\big(2|\mathcal H_n| / \part{share}{(6\delta/(\pi n)^2)}\big)}}{\part{half}{2(\varepsilon/2)^2}} \part{ceil}{\Big\rceil} \]

```python
import math

n, size, eps, delta = 3, 158, 0.1, 0.05
share = <<share|6 * delta / (math.pi * n) ** 2>>
top = <<log|math.log(2 * size / share)>>
<<need|need>> = <<ceil|math.ceil(top / <<half|(2 * (eps / 2) ** 2)>>)>>
print(round(top, 2), need)
```

```text
11.45 2290
```

- share: \(w(n)\,\delta\), por extenso.
  Here: o tamanho 3 fica com 0,00338.
- log: O numerador do tamanho de amostra para classe finita, com a fatia no lugar da chance de falha.
  Here: \(\log(2 \times 158 / 0.00338) = 11.45\).
- half: Metade da acurácia, ao quadrado e dobrada.
  Here: \(2 \times 0.05^2 = 0.005\).
- ceil: Os colchetes \(\lceil \cdot \rceil\) arredondam para cima, já que não dá para rotular um pedaço de mensagem.
  Here: \(11.45 / 0.005\) dá 2.290 rótulos.
- need: Essa quantidade de rótulos basta.
  Here: com 2.290, o SRM fica no máximo 0,1 acima da lista de três perguntas, a não ser com probabilidade 0,05.
- all: Os rótulos para a convergência uniforme no tamanho da própria lista, com metade da acurácia e a fatia dela.
  Here: 2.290.
:::

Para os tamanhos 1, 3 e 5 (“tudo é spam”, a lista de três perguntas e a \(f\)), a mesma fórmula dá 1.196, 2.290 e 3.371 rótulos. Ou seja, o número depende mesmo de quem você quer enfrentar.

*O truque:* num único evento bom, a cota vale para todas as listas, então vale para a que o SRM escolheu e para aquela com que você compara.

::: fold A prova, em quatro passos
*Prova.* Fixe \(\varepsilon\), \(\delta\), uma hipótese \(h \in \mathcal H\) para enfrentar e uma distribuição \(\mathcal D\). Seja \(m \ge m^{\mathrm{UC}}_{\mathcal H_{n(h)}}(\varepsilon/2, w(n(h))\delta)\), e seja \(A\) a regra do SRM. Os pesos somam 1, então o teorema da cota do SRM se aplica. Seja \(G\) o evento bom dele, em que todo \(h' \in \mathcal H\) tem \(|L_{\mathcal D}(h') - L_S(h')| \le \varepsilon_{n(h')}(m, w(n(h'))\delta)\). O evento \(G\) tem probabilidade de pelo menos \(1 - \delta\). Tudo o que vem abaixo acontece em \(G\).

::: steps
**A lista que o SRM devolve.** \(L_{\mathcal D}(A(S)) \le L_S(A(S)) + \varepsilon_{n(A(S))}(m, w(n(A(S)))\delta)\).
Why: a cota vale para todas as listas de uma vez, portanto também para \(A(S)\), mesmo tendo sido escolhida depois de olhar \(S\). Uma promessa sobre uma lista fixa não diria nada aqui.

**A escolha.** \(L_{\mathcal D}(A(S)) \le L_S(h) + \varepsilon_{n(h)}(m, w(n(h))\delta)\).
Why: o SRM minimiza esse lado direito, então o valor dele em \(A(S)\) é no máximo o valor em \(h\).

**De volta ao risco verdadeiro de \(h\).** \(L_{\mathcal D}(A(S)) \le L_{\mathcal D}(h) + 2\,\varepsilon_{n(h)}(m, w(n(h))\delta)\).
Why: em \(G\), a cota também funciona no outro sentido para o próprio \(h\): \(L_S(h) \le L_{\mathcal D}(h) + \varepsilon_{n(h)}\).

**O tamanho da amostra.** \(L_{\mathcal D}(A(S)) \le L_{\mathcal D}(h) + \varepsilon\). \(\blacksquare\)
Why: \(m\) é grande o bastante para o fato 2 dar \(\varepsilon_{n(h)}(m, w(n(h))\delta) \le \varepsilon/2\). O número depende de \(h\) só através de \(n(h)\), e não depende de \(\mathcal D\).
:::
:::

Portanto, **toda união enumerável de classes com a propriedade de convergência uniforme é aprendível não uniformemente**. É o “convergência uniforme basta” da lição 4, um andar acima.

### Quanto custa não saber o tamanho

Imagine que um passarinho tivesse contado a você que a lista certa tem tamanho 3. Você rodaria o ERM em \(\mathcal H_3\) com o \(\delta\) inteiro, e a nossa cota pediria 1.751 rótulos para a mesma meta. Já o SRM, que não sabe o tamanho, promete a mesma meta com 2.290. São tetos (muitas vezes o SRM chega lá bem antes), e, para classes finitas, os dois diferem em exatamente

::: formula
\[ \part{extra}{\frac{2 \part{log}{\log(\part{inv}{1/w(n)})}}{\part{eps}{\varepsilon^2}}} \]

```python
import math

n, eps = 3, 0.1
inv = <<inv|math.pi**2 * n**2 / 6>>
<<extra|extra>> = 2 * <<log|math.log(inv)>> / <<eps|eps**2>>
print(round(inv, 2), round(extra))
```

```text
14.8 539
```

- inv: Um sobre o peso: quão pequena foi a fração do orçamento que este tamanho recebeu.
  Here: o tamanho 3 ficou com cerca de uma parte em 14,8.
- log: Só o logaritmo disso conta.
  Here: \(\log 14.8 = 2.695\).
- eps: Quanto mais fina a acurácia que você quer, mais caro sai cada unidade desse logaritmo.
  Here: \(\varepsilon^2 = 0.01\).
- extra: O extra na garantia.
  Here: 539, que é \(2{,}290 - 1{,}751\).
- all: Não saber o tamanho acrescenta isso à garantia, e o valor cresce com o log de um sobre o peso.
  Here: 539 rótulos, o que uma informação sabida de antemão tira do teto.
:::

Com os pesos \(6/(\pi^2 n^2)\), o extra é \(2\log(\pi^2 n^2/6)/\varepsilon^2\): ele só cresce com o logaritmo do tamanho.

::: fold De onde vem a fórmula, e três tamanhos conferidos
Subtraia os dois tamanhos de amostra para classe finita, com acurácia \(\varepsilon/2\), um com a fatia \(w(n)\delta\) e o outro com o orçamento inteiro:

\[ \frac{\log(2|\mathcal H_n|/(w(n)\delta))}{2(\varepsilon/2)^2} - \frac{\log(2|\mathcal H_n|/\delta)}{2(\varepsilon/2)^2} = \frac{2 \log(1/w(n))}{\varepsilon^2}. \]
Tip: Não saber de antemão o tamanho certo custa rótulos a mais, e o custo só depende de quão pequena foi a fatia daquele tamanho e de quanta acurácia você quer.
Formal: Diferença entre as duas cotas de classe finita com acurácia \(\varepsilon/2\), antes de arredondar para cima.

Os logaritmos diferem em \(\log(1/w(n))\), e \(2(\varepsilon/2)^2 = \varepsilon^2/2\).

```python
import math

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

def m_uc(n, eps, delta):
    return math.log(2 * size_H(n) / delta) / (2 * eps**2)

eps, delta = 0.1, 0.05
for n in (3, 5, 20):
    alone = m_uc(n, eps / 2, delta)
    w = 6 / (math.pi**2 * n**2)
    inside = m_uc(n, eps / 2, w * delta)
    print(n, math.ceil(alone), math.ceil(inside))
```

O programa imprime `3 1751 2290`, `5 2628 3371` e `20 12217 13514`. Para classes de dimensão VC \(n\) no lugar das finitas, a mesma conta com a cota quantitativa da lição 6a dá uma diferença da ordem de \(\log(2n)/\varepsilon^2\).
:::

### Uma união enumerável, e mais nada

Uma união enumerável de classes aprendíveis basta, e a surpresa é que essa união é também o único jeito.

**Teorema (caracterização).** Uma classe \(\mathcal H\) de classificadores binários é aprendível não uniformemente se, e somente se, é uma união enumerável de classes PAC aprendíveis agnosticamente.

*O truque* do “somente se”: separe as hipóteses pelo número de rótulos que o aprendiz precisa para ficar à altura delas. Cada monte tem que ter dimensão VC finita, senão o [No-Free-Lunch](../../05-no-free-lunch/3-page/3-page.html) derrotaria o aprendiz nele.

::: fold A prova, nos dois sentidos
*Prova da ida (“se”).* Suponha \(\mathcal H = \bigcup_n \mathcal H_n\), com cada \(\mathcal H_n\) PAC aprendível agnosticamente. Pelo teorema fundamental, cada \(\mathcal H_n\) tem a propriedade de convergência uniforme, então o SRM aprende \(\mathcal H\) não uniformemente.

*Prova da volta (“somente se”).* Suponha que \(A\) aprende \(\mathcal H\) não uniformemente. Para cada \(n\), seja

\[ \mathcal H_n = \{h \in \mathcal H : m^{\mathrm{NUL}}_{\mathcal H}(1/10, 1/10, h) \le n\}. \]
Tip: Ponha num monte só todas as regras que o aprendiz consegue acompanhar usando no máximo \(n\) exemplos.
Formal: Acompanhar quer dizer a menos de \(1/10\), com probabilidade de pelo menos \(9/10\).

São classes novas: as hipóteses das quais \(A\) consegue ficar à altura, a menos de 1/10 e tirando uma probabilidade de 1/10, com no máximo \(n\) exemplos. Todo \(h\) tem algum \(m^{\mathrm{NUL}}\) finito, então \(\mathcal H = \bigcup_n \mathcal H_n\). (Se \(A\) fosse o SRM nas nossas listas, para os tamanhos de 1 a 6 o nosso teorema pediria 1.058, 1.628, 2.151, 2.682, 3.232 e 3.802 rótulos, de modo que \(\mathcal H_{2000}\) conteria toda lista de tamanho no máximo 2, e \(\mathcal H_{4000}\), toda lista de tamanho no máximo 6.) Pelo teorema fundamental, basta que cada \(\mathcal H_n\) tenha dimensão VC finita. A gente mostra que essa dimensão é menor que \(2n\).

Suponha que não seja. Então \(\mathcal H_n\) fragmenta um conjunto \(C\) de \(2n\) mensagens (um subconjunto de um conjunto fragmentado é fragmentado). O argumento da lição 5 diz: para qualquer aprendiz que veja \(m\) exemplos, e qualquer \(C\) de tamanho \(2m\), existe uma rotulagem \(f_i: C \to \{0,1\}\) tal que, para a distribuição \(\mathcal D_i\) que sorteia uma mensagem de \(C\) uniformemente e rotula com \(f_i\),

\[ \mathbb E_{S \sim \mathcal D_i^m}\big[L_{\mathcal D_i}(A(S))\big] \ge 1/4. \]
Tip: Existe algum jeito de rotular essas mensagens que deixa o filtro do aprendiz errando pelo menos um quarto das vezes, na média das sequências de treino que ele pode receber.
Formal: No-Free-Lunch: \(|C| = 2m\), e \(\mathcal D_i\) é uniforme em \(C\) com rótulos \(f_i\).

Aqui \(\mathbb E\) é a média em todas as sequências de treino. Em palavras: alguma rotulagem de \(2m\) mensagens mantém o aprendiz errando um quarto das vezes, na média.

Aplique com \(m = n\). Como \(\mathcal H_n\) fragmenta \(C\), algum \(h \in \mathcal H_n\) concorda com \(f_i\) em todo o \(C\), então \(L_{\mathcal D_i}(h) = 0\). Como \(h \in \mathcal H_n\), \(n\) exemplos bastam para ficar à altura dele: com probabilidade de pelo menos \(9/10\), \(L_{\mathcal D_i}(A(S)) \le 1/10\). Separe a média entre esse evento e o contrário dele, e use que um risco nunca passa de 1:

\[ \mathbb E\big[L_{\mathcal D_i}(A(S))\big] \le \tfrac{1}{10} \cdot 1 + 1 \cdot \tfrac{1}{10} = \tfrac{1}{5} < \tfrac{1}{4}. \]
Tip: O risco médio é pequeno porque o aprendiz quase sempre se sai bem, e, nos raros sorteios ruins, o risco ainda assim não passa de 1.
Formal: Separa no evento \(L_{\mathcal D_i}(A(S)) \le 1/10\), que tem probabilidade de pelo menos \(9/10\).

Isso contradiz o No-Free-Lunch. Então a dimensão VC de \(\mathcal H_n\) é menor que \(2n\), e \(\mathcal H_n\) é PAC aprendível agnosticamente. \(\blacksquare\)

Dá para ver o um quarto acontecer com um memorizador que chuta ok em tudo o que não viu, 5 exemplos de 10 mensagens e rotulagens ao acaso. O memorizador deixa de ver cerca de \(0.9^5 \approx 59\%\) das mensagens, e metade delas é spam:

```python
import random

rng = random.Random(0)
n, trials, total = 5, 20000, 0.0
C = range(2 * n)
for _ in range(trials):
    f = [rng.randint(0, 1) for _ in C]
    seen = {rng.choice(C) for _ in range(n)}
    wrong = sum(f[c] != 0 for c in C if c not in seen)
    total += wrong / len(C)
print(round(total / trials, 4), 1 / 10 * 1 + 1 * 1 / 10)
```

O programa imprime `0.2967 0.2`: a média nas rotulagens ao acaso fica acima de 1/4, então alguma rotulagem é no mínimo tão ruim quanto isso. O 0,2 é o teto que um aprendiz não uniforme imporia, e as duas coisas não podem ser verdade ao mesmo tempo.
:::

**Listas de decisão, caso encerrado.** A classe da sua colega é uma união enumerável de classes finitas, então **é** aprendível não uniformemente, pelo SRM. A dimensão VC é infinita, então **não** é PAC aprendível. Ou seja, o aprendizado não uniforme é uma promessa mais fraca que a PAC, fraca o bastante para cobrir as listas da sua colega. (Os limiares polinomiais na reta numérica também: os de grau no máximo \(n\) têm dimensão VC \(n + 1\), e, juntando todos os graus, a dimensão VC fica infinita.)

E nem toda classe cabe nessa promessa mais fraca. Num domínio infinito, a classe de **todas** as funções em \(\{0, 1\}\) não é uma união enumerável de classes de dimensão VC finita (a prova é um argumento diagonal que a gente vai pular), então essa classe não dá para aprender nem desse jeito mais fraco, o não uniforme. Cada função sozinha tem um aprendiz trivial só dela, mas não existe um aprendiz que atenda todas.

## Ainda com fôlego?

O suporte pode esperar até amanhã, e daqui para baixo é porção extra.

### Teste o que ficou

Escreva as respostas antes, com os motivos.

**1. Pesos generosos.** A sua colega propõe \(w(n) = 1/n\): “lista comprida é menos provável, mas nada fica proibido”. Que passo da prova da cota do SRM quebra, e o que o teorema promete aí? Em separado, ela propõe \(w(7) = 0\) e \(w(n) = 6/(\pi^2 n^2)\) para todos os outros \(n\). Isso é permitido, e o que faz com uma lista de tamanho 7?

::: fold Confira a resposta da pergunta 1
A soma \(1 + 1/2 + 1/3 + \cdots\) cresce sem parar, então o passo “uma quantidade finita de uma vez” não termina mais em “no máximo \(\delta\)”. As chances de falha podem somar mais que 1, e o teorema não promete nada.

A segunda escolha é permitida: os pesos continuam somando no máximo 1. Mas \(\varepsilon_7(m, 0) = \infty\), então a regra do SRM, que cobra de uma lista o preço do tamanho dela, nunca põe em produção uma lista de tamanho exatamente 7. O teorema em si é mais bonzinho: essa lista também está em \(\mathcal H_8\), então continua certificada, ao preço do tamanho 8. (A regra de parada do SRM, mais abaixo, supõe folgas que nunca diminuem, então a regra de parada teria que pular o tamanho 7 em vez de parar ali.)
:::

**2. Constantes mais frouxas.** Na prova do “somente se” (dobrada embaixo do teorema da caracterização), as classes foram montadas com \(m^{\mathrm{NUL}}(1/10, 1/10, h)\). Refaça o último passo com acurácia 1/8 e chance de falha 1/7. Que teto você obtém para o risco médio, a contradição ainda acontece, e o que os dois números têm que satisfazer?

::: fold Confira a resposta da pergunta 2
\(\tfrac18 \cdot 1 + 1 \cdot \tfrac17 = \tfrac{15}{56} \approx 0.268\). Isso não está abaixo de 1/4, então nada contradiz o No-Free-Lunch e o argumento falha. Em geral o teto é \(\varepsilon + \delta\), e o argumento funciona quando \(\varepsilon + \delta < 1/4\), com as classes \(\mathcal H_n\) definidas a partir desse mesmo par.
:::

### Onde o pessoal escorrega

**“Aprendível não uniformemente é PAC aprendível, só que mais devagar.”** Não: é uma promessa mais fraca, e não uma versão lenta da mesma. A PAC diz, antes de você coletar qualquer coisa, de quantos rótulos você precisa. A não uniforme diz de quantos você precisa para ficar à altura de um \(h\) em particular, e você não sabe qual \(h\) é o melhor enquanto não aprende. Então a chefe não recebe um número único para “a melhor lista”, só um número para cada lista que você nomear. Listas de decisão de qualquer comprimento continuam não sendo PAC aprendíveis.

**“O SRM escolhe a lista de menor risco verdadeiro.”** Não: ele escolhe a menor cota certificada. Com 30 rótulos no nosso fluxo, entrega “tudo é spam”, risco verdadeiro 0,375, enquanto o ERM em \(\mathcal H_3\) achava listas de 0,125 a 0,175. O SRM não está sendo bobo: ele não certifica o que 30 rótulos não conseguem distinguir.

**“Sorteie de novo até o certificado passar.”** Não faça isso, porque cada lote tem os seus 5% de chance de enganar. Se você fica com o único de cinco que passou, a cota da união só consegue prometer 75%. É a linha sortuda da lição 4 outra vez. O laboratório deixa você apertar Recomeçar para aprender os controles, mas projeto de verdade não vem com esse botão.

**“Escolha os pesos de acordo com os dados.”** Não: pesos são conhecimento prévio, fixados antes de ver a sequência de treino. Ajuste os pesos olhando os rótulos e a cota da união perde a validade: os eventos ruins \(B_n\) não são mais aqueles cujas fatias você orçou. Pôr todo o peso no tamanho 3 é permitido, se você acreditava nisso de antemão (e entrega uma lista com cota 0,1921 com 1.000 rótulos), mas aí uma lista de tamanho 5 nunca vai para produção, por mais dados que cheguem.

### O SRM em código

::: fold Pseudocódigo, uma regra de parada e quanto custa
```
SRM(S, δ):
  conhecimento prévio: H = H_1 ∪ H_2 ∪ ..., cada uma com folga ε_n
                       pesos w(1), w(2), ... com Σ w(n) ≤ 1
  devolva h no argmin, entre as h de H, de
         L_S(h) + ε_{n(h)}(m, w(n(h)) · δ)
```

Isso é um argmin sobre uma classe infinita, então a gente precisa de um jeito de parar. Suponha que as classes são encaixadas e que a folga \(g_n = \varepsilon_n(m, w(n)\delta)\) nunca diminui com \(n\) (verdade para as nossas listas: \(|\mathcal H_n|\) cresce e \(w(n)\) encolhe). Então o mínimo do SRM é igual a \(\min_n \big[\min_{h \in \mathcal H_n} L_S(h) + g_n\big]\): para cada \(n\), o melhor risco empírico em \(\mathcal H_n\) mais a folga da classe, e depois o menor entre todos os \(n\). De fato, para \(h \in \mathcal H_n\) temos \(n(h) \le n\), de modo que \(L_S(h) + g_{n(h)} \le L_S(h) + g_n\): isso nunca é menor que o mínimo do SRM, e escolher \(n = n(h)\) para o minimizador do SRM mostra que nunca é maior. E, como \(L_S \ge 0\), depois que \(g_n\) alcança a melhor cota achada, nenhum \(n\) maior pode ganhar.

```
SRM-nested(S, δ):
  best ← +∞
  para n = 1, 2, 3, ...:
    g ← ε_n(m, w(n) · δ)
    se g ≥ best: pare
    h_n ← ERM sobre H_n em S
    se L_S(h_n) + g < best: best ← L_S(h_n) + g; escolhida ← h_n
  devolva escolhida
```

**Custo.** O ERM de força bruta testa toda lista em todo exemplo, e uma lista de tamanho no máximo \(n\) leva tempo \(O(n)\) por mensagem (\(O(\cdot)\) quer dizer que cresce, no máximo, na proporção do que está dentro). Até o tamanho de parada \(N\), isso é tempo \(O(mN \sum_{n \le N} |\mathcal H_n|) = O(mN|\mathcal H_N|)\), já que a última classe domina, e espaço \(O(m + N)\) se as listas forem geradas uma de cada vez. Com 300 rótulos, parando no tamanho 6:

```python
m, N, last = 300, 6, 151946
print(m * N * last, 64 * N * last)
```

O programa imprime `273502800 58347264`: cerca de 270 milhões de verificações, ou 58 milhões quando as 300 mensagens são agrupadas nas 64 diferentes.

No nosso fluxo só aparecem as features de 1 a 6, então uma lista mais comprida se comporta nos dados como uma de tamanho no máximo 6, com uma folga maior, e parar no 6 é exato. Um aprendiz que não sabe disso tem que continuar até a folga sozinha passar da melhor cota dele. Até onde isso vai é uma pergunta à qual a gente volta no fim da próxima lição, e a resposta não é bonita.
:::

### Mão na massa

::: fold O código inicial e as tarefas
Só a biblioteca padrão. O `TRUTH` está ali para fabricar rótulos; os seus aprendizes não podem espiar o `TRUTH`.

```python
import itertools
import math
import random
from collections import Counter

TRUTH = (((3, 1), (1, 0), (2, 1), (5, 0), (4, 1)), 0)

def predict(h, x):
    tests, default = h
    for j, b in tests:
        if x[j - 1]:
            return b
    return default

def draw(m, seed, d=6, noise=0.1):
    rng = random.Random(seed)
    S = []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(d))
        y = predict(TRUTH, x)
        if rng.random() < noise:
            y = 1 - y
        S.append((x, y))
    return S

def lists(n): ...
def size_H(n): ...
def eps(n, m, delta): ...
def erm(n, S): ...
def srm(S, delta=0.05, n_max=6): ...
def true_risk(h, d=6, noise=0.1): ...

if __name__ == "__main__":
    assert size_H(3) == 158 and size_H(6) == 151946
    assert sum(1 for _ in lists(3)) == size_H(3)
    bound, n, h = srm(draw(300, 7))
    assert n == 3 and round(bound, 4) == 0.2715
    assert round(true_risk(h), 3) == 0.125
    bound, n, h = srm(draw(1000, 7))
    assert n == 5 and true_risk(h) == 0.1
    print("all asserts pass")
```

1. `lists(n)` gera todas as listas de \(\mathcal H_n\) como `(tests, default)`, com features distintas entre `1..n`; `size_H(n)` é a fórmula da contagem; `eps` é a folga da classe finita.
2. `erm(n, S)` devolve `(L_S, h)` para uma melhor lista de \(\mathcal H_n\). Agrupe os exemplos idênticos com `Counter` antes: só existem 64 mensagens diferentes.
3. `srm` é o SRM-nested com \(w(n) = 6/(\pi^2 n^2)\), limitado a `n_max`, e devolve `(bound, n, h)`.
4. `true_risk` é exato: a fração \(p\) das 64 mensagens em que `h` e `TRUTH` discordam, e depois \(0.1 + 0.8p\).
5. Reproduza a tabela dos 30 rótulos e a tabela do SRM com 300 rótulos, inclusive as 720 listas empatadas com o tamanho máximo em 6.

Guarde a sua solução: a próxima lição continua em cima dela.
:::

::: fold Uma solução
Tente a sua primeiro. Estas são as seis funções; `predict`, `draw`, `TRUTH` e os asserts continuam como acima.

```python
import itertools
import math
from collections import Counter

def lists(n):
    for k in range(n + 1):
        for feats in itertools.permutations(range(1, n + 1), k):
            for labs in itertools.product((0, 1), repeat=k):
                for default in (0, 1):
                    yield (tuple(zip(feats, labs)), default)

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

def eps(n, m, delta):
    return math.sqrt(math.log(2 * size_H(n) / delta) / (2 * m))

def erm(n, S):
    seen = Counter(S).items()
    wrong, best = len(S) + 1, None
    for h in lists(n):
        w = sum(c for (x, y), c in seen if predict(h, x) != y)
        if w < wrong:
            wrong, best = w, h
    return wrong / len(S), best

def srm(S, delta=0.05, n_max=6):
    best = (float("inf"), None, None)
    for n in range(1, n_max + 1):
        gap = eps(n, len(S), 6 / (math.pi**2 * n**2) * delta)
        if gap >= best[0]:
            break
        LS, h = erm(n, S)
        if LS + gap < best[0]:
            best = (LS + gap, n, h)
    return best

def true_risk(h, d=6, noise=0.1):
    X = list(itertools.product((0, 1), repeat=d))
    off = sum(predict(h, x) != predict(TRUTH, x) for x in X)
    p = off / len(X)
    return noise + (1 - 2 * noise) * p
```

A busca nas 151.946 listas leva alguns segundos em Python puro. O `erm` guarda a primeira melhor lista que encontra, e o `lists` entrega as curtas primeiro.
:::
