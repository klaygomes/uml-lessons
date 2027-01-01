# O tempo de aprender

## O treino que não termina

O filtro da última vez tinha tudo: as listas de decisão da sua colega (correntes de perguntas de sim ou não, cada uma sobre uma feature), com preço pelo tamanho, e um certificado assinado pelo revisor. Na sexta à tarde, o pessoal de operações disparou o mesmo treino no e-mail de verdade, onde há centenas de features em uso.

Na segunda o treino ainda estava rodando, e operações fez uma pergunta educada: “A gente espera?”

A [lição 7b](../../07b-description-length/3-page/3-page.html) já fez essa conta, então vamos ver o programa trabalhando. O treino usa a minimização do risco estrutural, o SRM, que testa primeiro as listas curtas e depois as compridas. Em cada tamanho, roda o ERM (fica com a lista que erra menos exemplos) e dá à vencedora um custo (quanto menor, melhor): a fração de erros mais uma penalidade pelo tamanho. A penalidade é a **folga**, um teto para a diferença entre o risco empírico e o verdadeiro naquele tamanho, que vale a não ser por uma chance pequena.

O treino só pode parar quando a penalidade, sozinha, já empata com o menor custo achado. Com 1.000 rótulos, isso só acontece no tamanho 22. O 22 ele nem precisa vasculhar, mas tem que dar conta de todas as listas até o tamanho 21, que são cerca de \(3.5 \times 10^{26}\).

::: guess
O pessoal de operações tem uma máquina que faz um bilhão de testes por segundo, em que um teste é uma lista numa mensagem. São 1.000 mensagens rotuladas. Quando o treino termina o tamanho 21?

- Até sexta, se ninguém mexer: Um bilhão por segundo parece de sobra. Conte as listas antes.
- Em algum momento do ano que vem: Só para passar do tamanho 12 vão quase três meses, e cada tamanho depois multiplica o trabalho por mais de vinte.
- Daqui a alguns milhares de anos: Ainda é otimismo demais.
+ Nem em dez trilhões de anos: Isso. Cerca de onze trilhões de anos.

---

Estes são os dias necessários para terminar todos os tamanhos até \(n\). O tamanho 10 sai em menos de quatro horas. O 11 leva um feriadão. O 21, o último antes de o treino poder parar, pede \(4.19 \times 10^{15}\) dias.

| \(n\) | listas de tamanho no máximo \(n\) | dias para terminar |
|---|---|---|
| 10 | \(1.23 \times 10^{10}\) | 0,149 |
| 11 | \(2.7 \times 10^{11}\) | 3,27 |
| 12 | \(6.47 \times 10^{12}\) | 78,1 |
| 21 | \(3.53 \times 10^{26}\) | \(4.19 \times 10^{15}\) |

Então pode avisar o pessoal de operações: não, não espere.
:::

::: fold De onde vêm os números: contando listas de decisão
É a contagem da lição 7a, lida de dentro para fora.

::: formula
\[ \part{size}{|\mathcal H_n|} = \part{default}{2} \part{sum}{\sum_{k=0}^{n}} \part{labels}{2^k} \, \part{order}{\frac{n!}{(n-k)!}} \]

```python
import math
n = 2
total = <<sum|sum(<<labels|2 ** k>> * <<order|math.perm(n, k)>> for k in range(n + 1))>>
print(<<size|<<default|2>> * total>>)
```

```text
26
```

- order: O número de jeitos de escolher \(k\) features diferentes, em ordem: \(n\) opções para a primeira pergunta, \(n - 1\) para a segunda, e assim por diante. O ponto de exclamação é o fatorial, \(n! = 1 \times 2 \times \dots \times n\).
  Here: com duas features, 1 jeito sem pergunta, 2 com uma, 2 com duas.
- labels: Cada uma das \(k\) perguntas responde spam ou ok quando a feature dela está presente.
  Here: 1, 2 e 4.
- sum: Some as listas de todos os comprimentos \(k\), de 0 a \(n\).
  Here: \(1 + 4 + 8 = 13\).
- default: O rótulo no fim da lista, quando nenhuma pergunta dispara: duas opções.
  Here: \(2 \times 13 = 26\).
- size: As barras querem dizer “quantos”: o número de listas na classe.
  Here: 26.
- all: Para cada comprimento, os jeitos de ordenar as perguntas vezes os jeitos de rotulá-las, tudo dobrado por causa do padrão.
:::

E esta é a tabela de custo. O treino termina todos os tamanhos até \(n\), testando cada lista em cada uma das 1.000 mensagens.

```python
import math
def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))
m, rate, day = 1000, 1e9, 24 * 3600
for n in (10, 11, 12, 21):
    evals = m * sum(size_H(k) for k in range(1, n + 1))
    print(n, f"{size_H(n):.3g}", f"{evals / rate / day:.3g}")
```

Ele imprime `10 1.23e+10 0.149`, `11 2.7e+11 3.27`, `12 6.47e+12 78.1` e `21 3.53e+26 4.19e+15`: o tamanho, o número de listas e os dias.
:::

Agora veja qual número é o problema. Não são os rótulos: mil bastam, e a garantia da [lição 7a](../../07a-nonuniform-learnability/3-page/3-page.html) diz isso. Cada tamanho a mais só acrescenta um tiquinho à folga, enquanto as listas para testar se multiplicam por vinte ou mais.

Desde a lição 2 você vem perguntando de quantos exemplos um aprendiz precisa, mas ninguém perguntou **quanto tempo leva para usar esses exemplos**. Então vamos perguntar. Que problemas dá para aprender depressa, quais não dá, e dá para fazer alguma coisa com os do segundo tipo?

## Dois preços para cada classe

Toda classe de hipóteses vem com duas etiquetas de preço.

- A **complexidade amostral**: quantos exemplos o aprendiz (o programa que aprende com eles) precisa até a promessa dele valer. Essa você vem pagando em rótulos.
- A **complexidade computacional**: quanto trabalho dá transformar esses exemplos numa hipótese e, depois, usá-la. Essa você paga em tempo.

### Conte passos, não segundos

Cronômetro não serve: uma máquina mais rápida dá um número menor para o mesmo programa. Então a gente conta **operações**, os passos básicos de uma máquina, e pergunta como essa conta *cresce* quando o problema aumenta. Escreve-se \(O(n^3)\), lido “ó de n ao cubo”, para “no máximo um múltiplo fixo de \(n^3\), quando \(n\) é grande”. Uma máquina mais rápida muda o múltiplo, mas o \(n^3\) ela não muda nunca.

A linha que importa separa o crescimento **polinomial**, como \(n^3\) ou \(5n^2 + n\), do exponencial, como \(2^n\). Uma tarefa é dita **viável**, ou eficientemente computável, quando algum algoritmo a resolve em tempo \(O(p(n))\) para um polinômio \(p\). Por que traçar a linha justo ali? Dobre \(n\), de 10 para 20, e veja.

```python
n = 10
print((2 * n) ** 3 // n ** 3,
      2 ** (2 * n) // 2 ** n)
```

Ele imprime `8 1024`. O polinomial fica 8 vezes mais caro. O exponencial fica 1.024 vezes mais caro, e vai fazer isso de novo nos próximos dez.

::: fold A notação O grande com calma, com o merge sort contando o próprio trabalho
Quando se diz que o merge sort ordena \(n\) itens em tempo \(O(n \log n)\), o que se quer dizer é isto: em qualquer máquina que implemente um modelo abstrato de computação aceito, existem constantes \(c\) e \(n_0\), que podem depender da máquina, tais que, para todo \(n > n_0\), ordenar quaisquer \(n\) itens leva no máximo \(c \, n \log n\) segundos.

- \(c\) é o que cada máquina traz: grande numa lenta, pequeno numa rápida.
- \(n_0\) é onde a promessa começa: ela só precisa valer para entradas maiores que isso, porque entrada pequena sai barata de qualquer jeito.
- “Todo \(n > n_0\)” e “quaisquer \(n\) itens” querem dizer todo tamanho grande, na pior arrumação possível.

```python
import math, random
def sort(a, count):
    if len(a) < 2:
        return a
    half = len(a) // 2
    left, right = sort(a[:half], count), sort(a[half:], count)
    out = []
    while left and right:
        count[0] += 1
        side = left if left[0] <= right[0] else right
        out.append(side.pop(0))
    return out + left + right
for n in (8, 1000, 10000):
    count = [0]
    sort(random.Random(0).sample(range(n), n), count)
    print(n, count[0], round(n * math.log2(n)))
```

Ele imprime `8 15 24`, `1000 8709 9966` e `10000 120501 132877`: o tamanho, as comparações feitas e \(n \log_2 n\). A contagem nunca passa da cota.
:::

### Cresce com o quê?

Na ordenação, \(n\) é o comprimento da lista. No aprendizado, a resposta tentadora é \(m\), o número de exemplos de treino, mas ela está errada. Depois que um aprendiz tem os exemplos que a promessa pede, ele pode jogar o resto fora. Mais dados nunca deixam o aprendizado mais difícil, então um aprendiz não devia ganhar um orçamento de tempo maior só porque você deu a ele mais dados.

Em vez disso, o tempo de execução é medido contra o que torna o *problema* mais difícil: a acurácia \(\varepsilon\) que você pede (o risco verdadeiro a mais que você tolera acima do melhor da classe), a confiança \(\delta\) (a chance que você dá para a promessa falhar), o número de features e o tamanho da classe. Para ver alguma coisa crescer, você enfileira uma **sequência de problemas**: a sala de correio com 2 features, depois 3, depois 4, com \(\varepsilon\) e \(\delta\) parados. Ou as features paradas e \(\varepsilon = 1/2, 1/3, \dots\)

### Um aprendiz trapaceiro

Este aprendiz aqui treina em tempo constante, em qualquer classe, com qualquer quantidade de dados. Ele nem olha os dados: o que entrega é um programinha que guarda os exemplos e, toda vez que chega uma mensagem nova, é *esse programa* que roda o ERM e aplica a vencedora.

Treino: instantâneo. Cada mensagem em produção: uma busca completa. Nada foi economizado, o trabalho só mudou de lugar. Este é o **aprendiz preguiçoso**, e uma regra acaba com essa trapaça: seja qual for o orçamento que você declarar para o treino, a hipótese que você devolve também tem que rotular uma mensagem nova dentro desse orçamento. Declarou “tempo constante”, toda previsão tem que levar tempo constante. Nada de esconder o trabalho dentro da saída.

[[diagram:lazy]]

Junte tudo e sai a definição. Um aprendiz resolve uma tarefa em tempo \(O(f)\) quando, seja qual for a distribuição de onde vem o e-mail, e sejam quais forem o \(\varepsilon\) e o \(\delta\) que você pedir:

- ele **treina** em no máximo uma constante vezes \(f(\varepsilon, \delta)\) operações;
- a hipótese dele **rotula** uma mensagem em no máximo outro tanto;
- com probabilidade pelo menos \(1 - \delta\), essa hipótese fica **no máximo \(\varepsilon\) acima** do melhor da classe.

Numa sequência de problemas, um aprendiz é **eficiente** quando uma constante só serve para todo \(n\) e o tempo de execução é um polinômio em \(n\), \(1/\varepsilon\) e \(1/\delta\). “Uma constante só” parece letra miúda. Não é: deixe cada \(n\) trazer a sua, e a constante do \(n\)-ésimo problema pode ser, na moita, \(2^n\). Aí testar todas as regras contaria como eficiente, e a palavra não quereria dizer nada.

Uma consequência sai de graça. Ler um exemplo custa pelo menos um passo, então um aprendiz rápido só consegue ler uma quantidade polinomial deles. Aprendizado eficiente implica complexidade amostral polinomial. O contrário quase com certeza não é verdade (ninguém conseguiu provar ainda), e é essa a história desta lição.

::: fold A definição exata de tempo de execução e eficiência, com um caso pequeno em Python
Uma tarefa de aprendizado é uma tripla \((\mathcal Z, \mathcal H, \ell)\): \(\mathcal Z\) é o conjunto dos exemplos possíveis (aqui, uma mensagem com o rótulo dela), \(\mathcal H\) a classe de referência, e \(\ell(h, z)\) a perda de \(h\) no exemplo \(z\) (no filtro, 1 para um erro, 0 caso contrário). Os exemplos são i.i.d. de uma \(\mathcal D\) desconhecida, e \(L_{\mathcal D}(h)\) é o risco verdadeiro.

**Definição (tempo de execução de um aprendiz).**

1. Seja \(f : (0,1)^2 \to \mathbb N\) uma função, \((\mathcal Z, \mathcal H, \ell)\) uma tarefa de aprendizado e \(A\) um algoritmo de aprendizado. Dizemos que \(A\) **resolve a tarefa de aprendizado em tempo** \(O(f)\) se existe uma constante \(c\) tal que, para toda distribuição \(\mathcal D\) sobre \(\mathcal Z\) e todo \(\varepsilon, \delta \in (0, 1)\), quando \(A\) tem acesso a exemplos sorteados i.i.d. de \(\mathcal D\):
   - \(A\) para depois de no máximo \(c f(\varepsilon, \delta)\) operações;
   - a hipótese \(h_A\) que ele devolve consegue prever o rótulo de um exemplo novo em no máximo \(c f(\varepsilon, \delta)\) operações;
   - com probabilidade pelo menos \(1 - \delta\) sobre os exemplos que \(A\) recebe, \(L_{\mathcal D}(h_A) \le \min_{h' \in \mathcal H} L_{\mathcal D}(h') + \varepsilon\).
2. Seja \((\mathcal Z_n, \mathcal H_n, \ell_n)_{n=1}^\infty\) uma sequência de tarefas de aprendizado, e \(A\) um algoritmo feito para tarefas desse formato. Dada \(g : \mathbb N \times (0,1)^2 \to \mathbb N\), dizemos que o **tempo de execução** de \(A\) em relação à sequência é \(O(g)\) se existe uma constante \(c\), a mesma para todo \(n\), tal que, para todo \(n\), \(A\) resolve a tarefa \(n\) como na parte 1, com \(f(\varepsilon, \delta) = g(n, \varepsilon, \delta)\) e essa constante \(c\).

Chamamos \(A\) de **eficiente** em relação à sequência se o tempo de execução dele é \(O(p(n, 1/\varepsilon, 1/\delta))\) para algum polinômio \(p\).

Lendo: \(f\) recebe um \(\varepsilon\) e um \(\delta\) e devolve um número de operações, o orçamento. A constante \(c\) é da máquina e é a mesma para todo \(\varepsilon\) e \(\delta\). \(h_A\) é a hipótese que \(A\) devolve. A gente conta operações de uma máquina abstrata, como uma máquina de Turing (sobre os reais, quando as entradas são números reais). Na parte 2, \(n = 1, 2, 3, \dots\) numera as tarefas, \(g\) é um orçamento que também pode depender de \(n\), e a constante não pode. O terceiro item é a promessa PAC agnóstica da lição 3.

Um caso pequeno. Pegue as 82 conjunções sobre as quatro features FLUN (ANDs de features ou das negações delas, que aparecem logo abaixo) e suponha que a melhor delas tenha risco verdadeiro 0. O orçamento deste programa é o trabalho de testar todas as 82 regras em tantos exemplos quanto a cota da lição 2 pede, e três hipóteses candidatas passam pelo teste do terceiro item.

```python
import math
size = 82
def f(eps, delta):
    m = math.ceil(math.log(size / delta) / eps)
    return size * m
c = 1
risks = {"h1": 0.0, "h2": 0.125, "h3": 0.25}
best = min(risks.values())
for eps in (0.05, 0.2):
    ok = [h for h, r in risks.items() if r <= best + eps]
    print(eps, c * f(eps, 0.01), ok)
```

Ele imprime `0.05 14842 ['h1']` e `0.2 3772 ['h1', 'h2']`: um \(\varepsilon\) mais frouxo compra um orçamento menor e um conjunto maior de respostas aceitáveis.
:::

### Classe do mesmo tamanho, duas contas bem diferentes

As lições 2 e 4 deram os exemplos de que uma classe finita precisa: cerca de \(\log(|\mathcal H|/\delta)/\varepsilon\) quando alguma regra nunca erra, com \(\varepsilon^2\) embaixo quando nenhuma é assim. O que entra é o **logaritmo** do tamanho da classe. Um aprendiz que simplesmente testa todas as regras paga o **tamanho inteiro**. Se a \(n\)-ésima classe tem \(n\) regras, as duas contas são pequenas. Se tem \(2^n\), os rótulos crescem devagar e a busca explode.

[[diagram:two-clocks]]

Foi o que aconteceu na segunda: poucos exemplos necessários, regras demais para testar.

::: fold As duas contas em números
\(m_{\mathcal H}(\varepsilon, \delta)\) é o número de exemplos que basta para \(\mathcal H\). Se testar uma regra em um exemplo leva tempo constante, testar todas custa \(O(|\mathcal H| \, m_{\mathcal H}(\varepsilon, \delta))\): tantas regras, cada uma em tantos exemplos. Para uma classe finita fixa, isso é polinomial em \(1/\varepsilon\) e \(1/\delta\). Com \(|\mathcal H| = 10\), \(\varepsilon = 0.05\) e \(\delta = 0.01\), a cota é \(\log(1000)/0.05 \approx 138.2\), ou seja, 139 exemplos e \(10 \times 139 = 1{,}390\) testes.

```python
import math
eps, delta = 0.05, 0.01
def m_H(size):
    return math.ceil(math.log(size / delta) / eps)
for n in (10, 20, 40, 80):
    m_small, m_big = m_H(n), m_H(2 ** n)
    print(n, m_small * n, m_big, f"{m_big * 2 ** n:.2g}")
```

Ele imprime `10 1390 231 2.4e+05`, `20 3060 370 3.9e+08`, `40 6640 647 7.1e+14` e `80 14400 1202 1.5e+27`. As colunas são \(n\), a busca quando \(|\mathcal H_n| = n\), os exemplos quando \(|\mathcal H_n| = 2^n\) e a busca para essa classe. De 10 a 80, os exemplos ficam cerca de cinco vezes maiores. A última coluna cresce cerca de \(10^{22}\) vezes.
:::

## Testando regra por regra

O aprendiz que testa tudo tem nome, **busca exaustiva**: calcule \(L_S(h)\), a fração dos exemplos de treino que \(h\) erra, para todo \(h \in \mathcal H\), e devolva a menor. Você montou essa na lição 2. Ela custa um teste por regra por exemplo, e aquele \(|\mathcal H|\) na conta é o problema inteiro.

Talvez você ache que só classe de brinquedo é finita, mas não é. Toda hipótese que um programa de até 10.000 bits consegue calcular: finita. Qualquer classe definida por alguns números, cada um guardado num número finito de bits: finita. E a complexidade amostral dessas classes mal percebe o tamanho.

::: fold A busca exaustiva em código, o custo dela e um programa de 10.000 bits
A regra \(\mathrm{ERM}_{\mathcal H}\): numa sequência de treino \(S\) com \(m\) exemplos, devolva algum \(h \in \mathcal H\) com o menor risco empírico \(L_S(h)\). O risco empírico é a perda média da lição 1 sobre os exemplos de treino. Nas oito mensagens de “Vá riscando”, a regra “spam exatamente quando F” marca errado 1001 e 1011 como spam, então \(L_S(h) = 2/8 = 0.25\). Na classificação binária, a lição 6a mostrou que, se dá para aprender, o ERM aprende. Então “quão depressa a gente aprende?” começa como “quão depressa a gente roda o ERM?”.

```
ExhaustiveERM(H, S):
  best ← nenhuma; best_errors ← m + 1
  for h in H:
    errors ← 0
    for i = 1..m:
      if h(x_i) ≠ y_i: errors ← errors + 1
    if errors < best_errors:
      best ← h; best_errors ← errors
  return best
```

**Tempo.** Se um teste custa \(k\), o loop leva \(k \, |\mathcal H| \, m\). Com \(k = 1\), 82 regras e 181 exemplos, são 14.842 testes. **Espaço.** \(O(1)\) palavras além da entrada e de uma hipótese guardada, se der para listar \(\mathcal H\) um membro de cada vez.

Para programas de até 10.000 bits, \(|\mathcal H| \le 2^{10{,}000}\), então \(\log |\mathcal H| \le 10{,}000 \log 2 \approx 6{,}931\) (logaritmos naturais). Os exemplos necessários são cerca disso dividido por \(\varepsilon\), bem razoável. Agora pegue uma sequência em que \(\log |\mathcal H_n|\) cresce como \(n\), como os programas de até \(n\) bits: a complexidade amostral cresce como \(n\), e a busca, como \(2^n\).
:::

A busca exaustiva ser lenta diz alguma coisa sobre a *busca exaustiva*. Sobre o problema, ainda não diz nada. Vai ver existe um jeito mais esperto de achar a melhor regra, e para algumas classes existe mesmo, e um deles você consegue rodar a lápis.

## Vá riscando

Encolha o problema até dar para contar. A classe são os ANDs. Um **literal** é uma feature ou a negação dela: \(x_i\), verdadeiro quando a feature \(i\) vale 1, ou \(\neg x_i\), verdadeiro quando vale 0. Uma **conjunção** é um AND de literais. Com os quatro bits da sala de correio, FLUN (diz “FREE”, tem link, remetente desconhecido, enviada à noite), “F e não N” quer dizer: diz “FREE” e foi enviada de dia.

::: formula
\[ h(x) = \part{on}{x_{i_1} \wedge \dots \wedge x_{i_k}} \part{and}{{} \wedge {}} \part{off}{\neg x_{j_1} \wedge \dots \wedge \neg x_{j_r}} \]

```python
names = "FLUN"
pos, neg = [names.index("F")], [names.index("N")]
def h(x):
    return int(<<on|all(x[i] == "1" for i in pos)>>
               <<and|and>> <<off|all(x[j] == "0" for j in neg)>>)
print(h("1010"), h("1011"), h("0010"))
```

```text
1 0 0
```

- on: As features que têm que estar presentes. Os numerinhos embaixo dos índices só contam: \(i_1\) é a primeira, \(i_k\) a última.
  Here: só o F.
- off: As features que têm que estar ausentes. \(\neg\), “não”, inverte um bit.
  Here: só o N.
- and: \(\wedge\) é “e”. A coisa toda só vale 1 quando todos os pedaços valem.
  Here: “FREE”, e não à noite.
- all: Diga spam exatamente quando toda feature listada está presente e toda negada está ausente.
  Here: 1010 é spam; 1011 foi enviada à noite, então ok; 0010 não tem “FREE”, então ok.
:::

Quantas são? Cada feature aparece, aparece negada ou não aparece: três opções por feature, mais uma fórmula que diz ok para tudo. **No máximo \(3^n + 1\) conjunções sobre \(n\) features.** Com 30 features, são cerca de \(2 \times 10^{14}\) regras, e para \(\varepsilon = 0.05\) e \(\delta = 0.01\) bastam meros 752 rótulos. Barato em exemplos, quando alguma conjunção nunca erra. Por enquanto, vamos supor que é o caso.

::: fold Contando conjunções, e por que os rótulos continuam baratos
Com duas features, F e L, a cota é \(3^2 + 1 = 10\): a conjunção vazia, F, ¬F, L, ¬L, os quatro pares como F ∧ ¬L, e a fórmula que diz ok para tudo, como F ∧ ¬F. Chame a classe de \(\mathcal H_C^n\); então \(|\mathcal H_C^n| \le 3^n + 1\).

```python
import itertools
n = 2
C = set()
for signs in itertools.product((None, 0, 1), repeat=n):
    C.add(frozenset((i, v) for i, v in enumerate(signs)
                    if v is not None))
print(len(C) + 1, 3 ** n + 1)
```

Ele imprime `10 10`. Cada feature ganha uma de três marcas, `None` para ausente, 0 para negada, 1 para presente.

Pela cota da lição 2, o ERM aprende \(\mathcal H_C^n\) no caso realizável com \(m \ge \log(|\mathcal H_C^n|/\delta)/\varepsilon\) exemplos. Quando \(n \ge 2\) e \(\delta \le 1/2\), isso é no máximo \(n \log(3/\delta)/\varepsilon\), uma expressão mais simples que vale a pena ter:

\[ \log\frac{3^n + 1}{\delta} \le \log\frac{2 \cdot 3^n}{\delta} = n \log 3 + \log 2 + \log\frac1\delta \le n \log 3 + 2 \log \frac 1\delta \le n \log 3 + n \log \frac1\delta. \]
Tip: Cada passo troca uma coisa por outra pelo menos tão grande, até chegar num teto mais simples e fácil de ler: uma quantia fixa por feature.
Formal: Para \(n \ge 2\) e \(\delta \le 1/2\).

Na ordem: \(1 \le 3^n\); o logaritmo de um produto é uma soma; \(\log 2 \le \log(1/\delta)\), que é exatamente \(\delta \le 1/2\); e \(2 \le n\) com \(\log(1/\delta) \ge 0\). O lado direito é \(n \log(3/\delta)\). Divida por \(\varepsilon\).

```python
import math
n, delta, eps = 30, 0.01, 0.05
log = math.log
steps = [log((3 ** n + 1) / delta),
         log(2 * 3 ** n / delta),
         n * log(3) + log(2) + log(1 / delta),
         n * log(3) + 2 * log(1 / delta),
         n * log(3) + n * log(1 / delta)]
print([round(s, 2) for s in steps])
print(math.ceil(steps[0] / eps),
      round(n * log(3 / delta) / eps))
```

Ele imprime `[37.56, 38.26, 38.26, 42.17, 171.11]` e `752 3422`: os valores nunca descem, e o último passo, que troca 2 por \(n = 30\), é de onde vem quase toda a folga. A cota mais simples é segura e generosa.
:::

### Comece pela regra mais exigente

Não teste as regras uma por uma. Comece pela mais exigente que existe: **todos os \(2n\) literais de uma vez**, \(x_1 \wedge \neg x_1 \wedge \dots \wedge x_n \wedge \neg x_n\). Nenhuma mensagem consegue ser as duas coisas, então ela diz ok para tudo.

Depois leia o spam. Uma mensagem de spam torna falsos alguns dos seus literais. A regra verdadeira diz spam para essa mensagem, então não pode conter nenhum desses literais. **Risque esses.** Uma mensagem ok? Não faça nada.

::: pencil
Sua vez. Anote os oito literais: F, ¬F, L, ¬L, U, ¬U, N, ¬N. Agora chegam três mensagens: **0111 spam**, depois **1110 ok**, depois **0110 spam**. O que sobra, e o que isso diz em palavras?

:::: answer Confira
0111 deixa só o que é verdade sobre ela: ¬F, L, U, N. A mensagem ok não faz nada. 0110 vale para ¬F, L, U e ¬N, então o N cai. Sobra: **¬F, L, U**. Sem “FREE”, com link, remetente desconhecido. Duas mensagens de spam, e você escreveu uma regra. Guarde essa: ela volta mais tarde, como um dos três tipos de spam.
::::
:::

Aqui está uma rodada mais longa, com a regra verdadeira “F e não N” escondida atrás de oito mensagens. Só as de spam são desenhadas, porque as outras não mudam nada. O risco verdadeiro ao lado de cada passo conta as 16 mensagens como igualmente prováveis.

[[diagram:elimination]]

Repare para que lado a regra erra no caminho: diz ok para spam que ainda não entendeu, e nunca spam para uma coisa que você deixaria passar.

::: fold As oito mensagens, uma de cada vez, em tabela e em Python
| i | mensagem FLUN | rótulo | conjunção depois do exemplo | risco verdadeiro |
|---|---|---|---|---|
| 0 | | | os oito literais | 0,25 |
| 1 | 1100 | spam | F, L, ¬U, ¬N | 0,1875 |
| 2 | 0110 | ok | F, L, ¬U, ¬N | 0,1875 |
| 3 | 1110 | spam | F, L, ¬N | 0,125 |
| 4 | 1001 | ok | F, L, ¬N | 0,125 |
| 5 | 0010 | ok | F, L, ¬N | 0,125 |
| 6 | 1010 | spam | F, ¬N | 0 |
| 7 | 0101 | ok | F, ¬N | 0 |
| 8 | 1011 | ok | F, ¬N | 0 |

```python
names = "FLUN"
S = [("1100", 1), ("0110", 0), ("1110", 1), ("1001", 0),
     ("0010", 0), ("1010", 1), ("0101", 0), ("1011", 0)]
h = {(i, v) for i in range(4) for v in "01"}
def show(h):
    return " ".join(("" if v == "1" else "not ") + names[i]
                    for i, v in sorted(h))
for x, y in S:
    if y == 1:
        h = {(i, v) for i, v in h if x[i] == v}
        print(x, show(h))
print(all(all(x[i] == v for i, v in h) == bool(y) for x, y in S))
```

Ele imprime `1100 F L not U not N`, `1110 F L not N`, `1010 F not N` e `True`: uma linha por exemplo de spam (`not` é o “não”), e a conjunção final acerta os oito.
:::

### Por que não tem como dar errado

O truque cabe numa frase: **depois de cada passo, você está com a conjunção mais exigente que ainda diz spam para todo spam visto até ali.** A regra verdadeira também diz spam para todos esses, então, sempre que a sua diz spam, a verdade diz também. A sua regra não tem como estragar um exemplo ok, e foi construída para pegar todos os de spam. Nenhum erro: é ERM. Ela lê cada exemplo uma vez, então leva tempo \(O(nm)\), e \(O(n)\) para rotular uma mensagem.

::: fold A prova completa por indução, o pseudocódigo e 2.000 testes aleatórios
Sejam \(v_1, \dots, v_{m_+}\) as mensagens positivas (spam) de \(S\), em ordem, em que \(m_+\) (leia “\(m\) mais”) conta quantas são. Defina \(h_0\) como a conjunção de todos os \(2n\) literais, e \(h_{i+1}\) como \(h_i\) sem todo literal que \(v_{i+1}\) não satisfaz. O aprendiz devolve \(h_{m_+}\). Na figura, \(h_1\) é F L ¬U ¬N, \(h_2\) é F L ¬N e \(h_3\) é F ¬N.

**Afirmação (riscar literais é um ERM no caso realizável).** Se alguma conjunção é consistente com \(S\), então \(h_{m_+}\) é consistente com \(S\). Ela é calculada em tempo \(O(nm)\).

*Prova.* Provamos uma coisa por indução e depois tiramos dela a afirmação.

A coisa: para todo \(i \le m_+\), \(h_i\) é a conjunção **mais restritiva** que rotula \(v_1, \dots, v_i\) como positivas. Ou seja, \(h_i\) dá 1 a elas, e toda conjunção \(g\) que dá 1 a elas também dá 1 a toda mensagem a que \(h_i\) dá 1.

Para \(i = 0\) não há nada a rotular, e \(h_0\) não dá 1 a mensagem nenhuma, então \(h_0\) é, trivialmente, a mais restritiva.

Agora suponha que vale para \(i\). Todo literal que ficou em \(h_{i+1}\) é satisfeito por \(v_{i+1}\) (senão teria sido apagado) e por \(v_1, \dots, v_i\) (ele sobreviveu àqueles passos), então \(h_{i+1}\) rotula \(v_1, \dots, v_{i+1}\) como positivas. Pegue agora qualquer conjunção \(g\) que rotule \(v_1, \dots, v_{i+1}\) como positivas. A fórmula que diz ok para tudo não dá 1 a nada, então \(g\) não é essa fórmula; logo todo literal de \(g\) é satisfeito por cada \(v_j\), com \(j \le i + 1\). Um literal de \(g\) nunca foi apagado, porque só se apagam literais que algum \(v_j\) torna falsos. E todo literal de \(g\) estava em \(h_0\), que tinha todos. Então os literais de \(g\) são um subconjunto dos literais de \(h_{i+1}\). Uma mensagem que satisfaz todos os literais de \(h_{i+1}\) satisfaz todos os de \(g\). Esse é o passo de indução.

Agora a afirmação. Pela realizabilidade, alguma conjunção \(f \in \mathcal H_C^n\) é consistente com \(S\), então ela dá 1 a toda mensagem positiva. Pelo que acabamos de provar, com \(i = m_+\), a toda mensagem que \(h_{m_+}\) dá 1, \(f\) também dá 1. Vire isso ao contrário: a toda mensagem que \(f\) dá 0, \(h_{m_+}\) dá 0. Os exemplos negativos de \(S\) recebem 0 de \(f\), então \(h_{m_+}\) também dá 0. Aos positivos, \(h_{m_+}\) dá 1 por construção. Logo \(L_S(h_{m_+}) = 0\), e \(h_{m_+}\) é uma hipótese ERM legítima.

Quanto ao tempo: cada exemplo é lido uma vez e, num positivo, conferimos no máximo \(2n\) literais, então \(O(nm)\). \(\blacksquare\)

```
CrossOutLiterals(S, n):
  h ← { x_1, ¬x_1, ..., x_n, ¬x_n }
  for i = 1..m:
    if y_i = 1:
      tire de h todo literal que x_i não satisfaz
  return a conjunção dos literais em h
```

**Tempo** \(O(nm)\) para treinar, \(O(n)\) para prever. **Espaço** \(O(n)\): um bit por literal.

Vale a pena testar a indução em tudo o que é pequeno. Abaixo, duas mil sequências de treino realizáveis, aleatórias, no mundo de quatro features. Em cada uma, a saída do aprendiz tem que ser consistente, e toda conjunção consistente entre as 82 tem que dizer spam sempre que a saída disser.

```python
import itertools, random
rng = random.Random(0)
X = list(itertools.product((0, 1), repeat=4))
lits = [(i, v) for i in range(4) for v in (0, 1)]
C = [set(c) for k in range(5)
     for c in itertools.combinations(lits, k)
     if len({i for i, _ in c}) == k] + [set(lits)]
def h(c, x):
    return all(x[i] == v for i, v in c)
for _ in range(2000):
    f, m = rng.choice(C), rng.randint(0, 10)
    S = [(x, h(f, x)) for x in rng.choices(X, k=m)]
    out = set(lits)
    for x in (x for x, y in S if y):
        out = {(i, v) for i, v in out if x[i] == v}
    fits = [g for g in C if all(h(g, x) == y for x, y in S)]
    assert out in fits
    assert all(h(g, x) for g in fits for x in X if h(out, x))
print(len(C), "ok")
```

Ele imprime `82 ok`.
:::

Agora ponha os dois aprendizes para correr. Uma conjunção escondida rotula um fluxo de mensagens, você escolhe o número de features, e dois contadores disparam: os testes que o método de riscar faz, e as avaliações que a busca exaustiva faria nos mesmíssimos exemplos.

[[lab]]

Encolha das centenas de features do fluxo para as 30 que você orçou lá na lição 2, pegue os 752 exemplos que a garantia pede, e a conta inteira fica assim.

```python
import math
eps, delta, rate = 0.05, 0.01, 1e9
year = 365.25 * 24 * 3600
n = 30
size = 3 ** n + 1
m = math.ceil(math.log(size / delta) / eps)
print(m, f"{size * m:.3g}", round(size * m / rate / year, 1))
print(m * 2 * n)
```

Ele imprime `752 1.55e+17 4.9` e `45120`. Testar todas as conjunções leva 4,9 anos, mas riscando você acha uma regra tão boa quanto em no máximo 45.120 testes de literal. Mesma classe, mesmos exemplos, mesma promessa. **O problema nunca foi difícil. O primeiro algoritmo é que era.**

## Um clique errado

Agora deixe um usuário clicar em spam numa mensagem que devia passar. Pode ser que não exista conjunção que acerte tudo, e o ERM tem que achar a que erra *menos*. O algoritmo continua riscando, mas esse único clique apaga para sempre um literal que fazia parte da regra certa. (Aperte “Trocar um rótulo” na corrida acima e veja um literal desses morrer.)

Será que existe outro truque rápido? É quase certo que não. Achar a melhor conjunção com rótulos ruidosos é **NP-difícil**, o que quer dizer: se você tivesse um algoritmo polinomial para esse problema, teria um para uma família enorme de problemas que há décadas ninguém consegue resolver depressa. (**P** são os problemas de sim ou não que a gente resolve depressa, **NP** são aqueles em que dá para conferir depressa a resposta “sim”, e quase todo mundo acredita que as duas são diferentes.) Então, a menos que \(P = NP\), nenhum algoritmo polinomial em \(m\) e em \(n\) tem garantia de achar essa conjunção. A gente não vai provar isso aqui.

Com features numéricas acontece a mesma divisão, com uma caixa em volta do spam no lugar da lista de literais: fácil com rótulos limpos, NP-difícil com ruidosos. Está na [parte das caixas](#still-not-tired) (os retângulos), no finalzinho da página.

::: fold P, NP e NP-difícil, nas palavras que a gente precisa
Um **problema de decisão** faz uma pergunta de sim ou não sobre uma entrada, como “dá para colorir este grafo com três cores sem que nenhuma aresta ligue duas da mesma cor?”. **P** reúne os problemas de decisão que algum algoritmo responde em tempo polinomial no tamanho da entrada. **NP** reúne aqueles em que a resposta “sim” vem com um certificado que dá para conferir em tempo polinomial (no grafo, a própria coloração). Um problema é **NP-difícil** quando todo problema de NP pode ser traduzido para ele depressa, mantendo a resposta. Então um algoritmo polinomial para um único problema NP-difícil colocaria NP inteiro dentro de P. Se \(P = NP\) é a pergunta em aberto mais famosa da ciência da computação, e quase todo mundo acredita que a resposta é não.
:::

## Três tipos de spam

O filtro de conjunção foi para o ar e aguentou um tempo, até o pessoal de segurança entrar com um gráfico. Agora existiam três tipos de spam:

- sorteios de prêmio: “FREE” e um link;
- disparos noturnos: remetente desconhecido, enviado à noite;
- boletos falsos: um link de um remetente desconhecido, sem “FREE” em lugar nenhum.

Cada tipo é uma conjunção. Spam é **qualquer um** deles.

\[ h(x) = A_1(x) \vee A_2(x) \vee A_3(x). \]
Tip: A mensagem é spam quando pelo menos uma das três conjunções diz que é.

Cada \(A_i\) é uma conjunção, chamada de **termo**, e \(\vee\) quer dizer “ou”. Uma regra assim é uma **fórmula 3-term DNF** (forma normal disjuntiva com três termos: um OR de ANDs). A do pessoal de segurança é \((F \wedge L) \vee (U \wedge N) \vee (L \wedge U \wedge \neg F)\). Não dá para escrevê-la como uma conjunção só.

::: fold Os três tipos, rodados em três mensagens
```python
def msg(bits):
    return dict(zip("FLUN", map(int, bits)))
A = [lambda x: x["F"] and x["L"],
     lambda x: x["U"] and x["N"],
     lambda x: x["L"] and x["U"] and not x["F"]]
for bits in ("0011", "0110", "1001"):
    x = msg(bits)
    print(bits, [int(bool(Ai(x))) for Ai in A],
          int(any(Ai(x) for Ai in A)))
```

Ele imprime `0011 [0, 1, 0] 1`, `0110 [0, 0, 1] 1` e `1001 [0, 0, 0] 0`: os três termos e depois o OR deles. 0011 é um disparo noturno, 0110 um boleto falso, e 1001 não é nenhum dos três.
:::

Três termos saem caro em rótulos? Conte as regras. Cada termo é uma de \(3^n\) conjunções que fazem sentido (cada feature ligada, desligada ou ignorada; um termo que nunca é verdadeiro não acrescenta nada). Três termos dão no máximo \(3^{3n}\) regras, e isso é generoso, porque embaralhar os termos não muda nada. Então o logaritmo do tamanho da classe é no máximo \(3n \log 3\), e

\[ m \ge \frac{3n \log 3 + \log(1/\delta)}{\varepsilon} \]
Tip: Essa quantidade de exemplos basta, e ela cresce no mesmo passo que o número de features.
Formal: Caso realizável, ERM sobre fórmulas 3-term DNF, acurácia \(\varepsilon\), chance de falha \(\delta\). Conta rótulos, não tempo de execução.

exemplos bastam. Com 30 features, \(\varepsilon = 0.05\) e \(\delta = 0.01\): \((98.9 + 4.6)/0.05\), ou seja, 2.070 rótulos.

::: talk
**Exemplos:** 2.070 rótulos! É uma tarde de cliques. Pode subir.

**Segundos:** Subir o quê? Ainda falta escolher a fórmula.

**Exemplos:** O ERM escolhe. A que erra menos.

**Segundos:** Entre cerca de \(3^{90}\) fórmulas. Riscar funcionou para um AND. Que mensagem de spam pertence a que termo?

**Exemplos:** …E faz diferença?

**Segundos:** É essa a dificuldade inteira. Ninguém contou para você.
:::

::: cauliflower
Este é o trecho mais puxado da lição: primeiro, uma prova de que a coisa é difícil; depois, o truque que dá a volta nela. Na primeira leitura, fique com uma frase: **um aprendiz rápido (quase com certeza) não consegue entregar os três ANDs, mas consegue aprendê-los escritos de outro jeito.** Os quadros que abrem podem esperar.
:::

Um aprendiz é **próprio** quando o que ele devolve sempre pertence à classe que ele está aprendendo. E aqui vem a má notícia. **A menos que \(RP = NP\), nenhum aprendiz rápido consegue responder sempre com uma 3-term DNF, mesmo com rótulos perfeitamente limpos.** RP é a prima de P que pode jogar moeda, então “a menos que \(RP = NP\)” se lê, na prática, “pode esquecer”.

::: fold O enunciado exato, o que é RP e como se mostra a dificuldade
**Teorema (aprendizado próprio de 3-term DNF é difícil).** Seja o \(n\)-ésimo problema aprender 3-term DNF sobre \(n\) features, a classe \(\mathcal H_{3DNF}^n\). Se \(RP \ne NP\), nenhum algoritmo com tempo de execução polinomial em \(n\), \(1/\varepsilon\) e \(1/\delta\) consegue responder sempre com uma 3-term DNF e cumprir a promessa, mesmo só em distribuições em que alguma 3-term DNF nunca erra. O \(\mathrm{ERM}_{\mathcal H_{3DNF}^n}\) responde com uma por definição, então também não tem implementação polinomial.

**RP** (tempo polinomial aleatorizado) reúne os problemas de decisão para os quais algum algoritmo que pode jogar moedas roda em tempo polinomial em toda entrada, sempre responde não quando a resposta certa é não, e responde sim com probabilidade pelo menos \(1/2\) quando a resposta certa é sim. É claro que \(P \subseteq RP\), e sabe-se que \(RP \subseteq NP\), em que \(\subseteq\) se lê “está contido em”. Ninguém sabe se alguma das duas inclusões é estrita, mas acredita-se muito que NP é estritamente maior que RP: acredita-se que problemas NP-difíceis não têm algoritmo aleatorizado polinomial.

A prova do teorema reduz a 3-coloração de grafos, um problema NP-difícil clássico, ao aprendizado PAC próprio de 3-term DNF: um aprendiz próprio eficiente coloriria grafos. A gente não vai provar aqui. O [problema 2](#still-not-tired) monta o mesmo tipo de redução para uma classe parecida, para você ver a engrenagem funcionando.
:::

Olhe como foi pequeno o passo. Um AND: num piscar de olhos. Três ANDs ligados por OR: sem chance, se você tiver que responder no mesmo formato. É o fim da linha para a regra do pessoal de segurança?

## Mude a representação

Leia o enunciado de novo, devagar, como um advogado. Ele proíbe um aprendiz rápido que **devolva uma 3-term DNF**. E quem disse que o filtro tem que devolver uma? O que você quer é um risco verdadeiro pequeno. Se uma regra escrita de outro jeito prevê tão bem, quem liga?

Um aprendiz que pode responder de fora da classe é chamado de **independente de representação** (a lição 3 falou da ideia de passagem). O plano: achar uma classe maior, que contenha toda 3-term DNF e seja fácil de vasculhar.

### Vire os ORs do avesso

O OR se distribui sobre o AND, do jeito que a multiplicação se distribui sobre a soma. O menor caso: dois termos, um deles com uma letra só.

\[ F \vee (L \wedge U) = (F \vee L) \wedge (F \vee U). \]
Tip: “\(F\), ou então \(L\) e \(U\) juntos” diz o mesmo que “\(F\) ou \(L\), e também \(F\) ou \(U\)”.
Formal: O OR se distribui sobre o AND.

Teste 0100, um link e mais nada. Na esquerda, F é falso e “L e U” também: ok. Na direita, \(F \vee L\) é verdadeiro, mas \(F \vee U\) é falso, então o AND é falso: ok. Um OR de ANDs virou um AND de ORs. Cada ORzinho se chama **cláusula**.

Com três termos, toda cláusula pega um literal de cada um.

::: formula
\[ \part{dnf}{A_1 \vee A_2 \vee A_3} = \part{all}{\bigwedge_{\part{pick}{u \in A_1,\ v \in A_2,\ w \in A_3}}} \part{clause}{(u \vee v \vee w)} \]

```python
x = (1, 0, 0, 1)
A1, A2 = [(0, 1), (1, 1)], [(2, 1), (3, 1)]
A3 = [(1, 1), (2, 1), (0, 0)]
def sat(u):
    return x[u[0]] == u[1]
dnf = <<dnf|any(all(map(sat, A)) for A in (A1, A2, A3))>>
clauses = [<<clause|sat(u) or sat(v) or sat(w)>>
           <<pick|for u in A1 for v in A2 for w in A3>>]
print(len(clauses), dnf, <<all|all(clauses)>>)
```

```text
12 False False
```

- clause: Um OR pequeno de três literais: verdadeiro quando pelo menos um deles vale.
  Here: \(L \vee U \vee L\) é falso em 1001.
- pick: \(u \in A_1\) se lê “\(u\) é um dos literais de \(A_1\)”. Faça uma cláusula para cada jeito de pegar um literal de cada termo.
  Here: os termos têm 2, 2 e 3 literais, então são \(2 \times 2 \times 3 = 12\) cláusulas.
- all: O \(\bigwedge\) grandão é um AND sobre todas essas cláusulas. Uma cláusula falsa derruba tudo.
  Here: falso.
- dnf: O lado esquerdo, a regra do pessoal de segurança do jeito que eles escreveram.
  Here: também falso. 1001 é ok.
:::

O lado direito é uma **fórmula 3-CNF** (forma normal conjuntiva: um AND de ORs, cada um com três literais). Os dois lados concordam em toda mensagem, sempre.

O truque da prova: se um termo é verdadeiro, esse termo põe um literal verdadeiro em todas as cláusulas. Se todos os termos são falsos, pegue o literal falso de cada um, e você montou uma cláusula falsa.

::: fold A prova nos dois sentidos, o caso do termo vazio e 8.000 conferências
**Afirmação (3-term DNF como 3-CNF).** Em toda mensagem \(x\), os dois lados concordam.

*Prova.* Se o lado esquerdo vale 1, algum termo é verdadeiro, digamos \(A_1(x) = 1\). Então todo literal \(u \in A_1\) é satisfeito, logo toda cláusula \(u \vee v \vee w\) é satisfeita pelo seu \(u\), e o lado direito vale 1. O mesmo funciona para \(A_2\), através de \(v\), e para \(A_3\), através de \(w\).

Se o lado esquerdo vale 0, todo termo é falso, então cada termo tem um literal que \(x\) não satisfaz: pegue \(u^\star \in A_1\), \(v^\star \in A_2\), \(w^\star \in A_3\), todos falsos em \(x\). A cláusula \(u^\star \vee v^\star \vee w^\star\) é uma das cláusulas da direita, e é falsa, então o AND vale 0. \(\blacksquare\)

Tem um canto que a prova contorna. Um termo sem literal nenhum é a conjunção vazia, que é sempre verdadeira. Aí o lado esquerdo é sempre 1; na direita, o conjunto de índices do AND é vazio, e um AND vazio vale 1 por convenção. Continuam concordando. O “Teste o que ficou” pede que você se convença disso.

```python
import itertools, random
rng = random.Random(2)
X = list(itertools.product((0, 1), repeat=4))
lits = [(i, v) for i in range(4) for v in (0, 1)]
def sat(u, x):
    return x[u[0]] == u[1]
checked = 0
for _ in range(500):
    A = [rng.sample(lits, rng.randint(0, 3)) for _ in range(3)]
    for x in X:
        dnf = any(all(sat(u, x) for u in Ai) for Ai in A)
        cnf = all(sat(u, x) or sat(v, x) or sat(w, x)
                  for u in A[0] for v in A[1] for w in A[2])
        assert dnf == cnf
        checked += 1
print(checked)
```

Ele imprime `8000`: 500 trios aleatórios de termos (alguns vazios, alguns com uma feature e a negação dela), cada um conferido nas 16 mensagens.
:::

### Troque as features velhas por novas

Um AND de cláusulas ainda não é uma conjunção de *features*. Então troque as features. Pare de descrever uma mensagem pelos \(n\) bits dela e descreva pelas respostas que ela dá a todas as cláusulas possíveis. “Tem link, ou remetente desconhecido, ou não diz ‘FREE’?” É uma pergunta. 1001 responde não. “Diz ‘FREE’, ou tem link, ou remetente desconhecido?” 1001 responde sim. Faça todas elas.

São \(2n\) literais, então \((2n)^3\) trios ordenados deles, e uma nova feature de sim ou não por trio. A função que faz as perguntas se chama \(\psi\), “psi”.

::: formula
\[ \part{psi}{\psi(x)}_{\part{idx}{(u,v,w)}} = \part{ind}{\mathbb 1\left[\, \part{sat}{x \text{ satisfaz } u \vee v \vee w} \,\right]} \]

```python
lits = [(i, v) for i in range(4) for v in (0, 1)]
def psi(x):
    s = [x[i] == v for i, v in lits]
    return [<<ind|int(<<sat|a or b or c>>)>>
            <<idx|for a in s for b in s for c in s>>]
z = <<psi|psi((1, 0, 0, 1))>>
L, U = lits.index((1, 1)), lits.index((2, 1))
not_F = lits.index((0, 0))
print(len(z), sum(z), z[(L * 8 + U) * 8 + not_F])
```

```text
512 448 0
```

- sat: A mensagem torna verdadeiro pelo menos um dos três literais?
  Here: para \(L \vee U \vee \neg F\) em 1001, não.
- ind: \(\mathbb 1[\cdot]\) transforma uma afirmação num bit: 1 se é verdadeira, 0 se não.
  Here: 0.
- idx: O \((u, v, w)\) pequenininho diz de que posição da cadeia nova se trata, uma por trio.
  Here: \(8 \times 8 \times 8\) posições.
- psi: A descrição nova da mensagem, inteira.
  Here: 512 bits, 448 deles iguais a 1.
- all: Reescreva a mensagem com um bit de sim ou não por cláusula.
:::

Nas features novas, o AND de cláusulas da direita é uma **conjunção** simples: diz spam quando aqueles bits em particular são todos 1. Então toda 3-term DNF sobre os bits velhos é uma conjunção sobre os novos. E conjunção você sabe aprender.

::: guess
Você passa todos os exemplos por \(\psi\) e roda o riscar literais nos bits novos. São 512 no lugar de 4, ou 216.000 no lugar de 30. Qual é o preço dessa manobra?

- Nenhum, é a mesma regra reescrita: A regra é a mesma, mas agora o aprendiz escolhe numa classe de conjunções muito maior, e isso se paga em rótulos.
- O tempo volta a crescer exponencialmente: \((2n)^3\) é um polinômio. Cresce depressa, mas não é \(2^n\).
+ Mais rótulos e mais tempo, os dois polinomiais: Isso.
- Menos rótulos, porque agora a regra é um AND só: O aprendiz não sabe qual AND é. Ele tem muito mais para escolher.

---

O aprendiz é tão simples que dá até vergonha de escrever: transforme cada exemplo \((x, y)\) em \((\psi(x), y)\), risque literais para obter uma conjunção \(g\), e devolva \(x \mapsto g(\psi(x))\), a regra que responde \(g(\psi(x))\) na mensagem \(x\). Rótulos limpos continuam limpos, já que alguma conjunção sobre os bits novos nunca erra.
:::

[[diagram:nested]]

Quanto custa isso? Agora há \(8n^3\) features para riscar em vez de \(n\). Então a conta de rótulos cresce como \(n^3\) em vez de \(n\), e o trabalho em cada mensagem também: \(O(n^3 m)\) operações para treinar e \(O(n^3)\) para rotular, o que respeita a regra do aprendiz preguiçoso. É bem mais, mas continua polinomial.

E pronto. **Dá para aprender 3-term DNF eficientemente quando os rótulos são limpos, vasculhando uma classe maior.** Nenhum aprendiz próprio faz isso, a menos que \(RP = NP\), e este passa reto pelo problema. A classe maior é *mais fácil* de vasculhar, porque tem mais estrutura, e custa mais rótulos, porque é maior. Uma busca difícil numa classe não torna a classe difícil de aprender.

::: /guess

Funciona fora da prova? Dê ao aprendiz a regra do pessoal de segurança com quatro features de ruído a mais, ou seja, \(n = 8\) e 256 mensagens igualmente prováveis. Depois de 100 exemplos aleatórios, o risco verdadeiro dele é **0** nas 256, incluindo 175 que ele nunca viu. O memorizador da lição 1, com os mesmos exemplos, erra 0,324. Só que, se você der apenas 25 exemplos ao aprendiz de cláusulas, ele erra 0,402: uma classe maior cobra mais exemplos.

::: fold Veja ele aprender em Python, com pseudocódigo e custo
```
Learn3TermDNF(S, n):
  g ← todos os literais sobre as (2n)^3 features de cláusula
  for i = 1..m:
    if y_i = 1:
      z ← ψ(x_i)
      tire de g todo literal que z não satisfaz
  return h(x) = g(ψ(x))
```

**Tempo** \(O(n^3 m)\) para treinar, \(O(n^3)\) para prever. **Espaço** \(O(n^3)\): os literais de \(g\) e uma mensagem transformada de cada vez.

Os rótulos são os das conjunções em dimensão \(d = (2n)^3 = 8n^3\): \((d \log 3 + \log(1/\delta))/\varepsilon\) bastam. Com quatro features, \(d = 512\):

```python
import math
n, eps, delta = 4, 0.05, 0.01
d = (2 * n) ** 3
print(d, math.ceil((d * math.log(3) + math.log(1 / delta)) / eps))
```

Ele imprime `512 11342`.

E aqui está o aprendiz no mundo de oito features.

```python
import itertools, random
n = 8
lits = [(i, v) for i in range(n) for v in (0, 1)]
def psi(x):
    s = [x[i] == v for i, v in lits]
    return [int(a or b or c) for a in s for b in s for c in s]
def junk(x):
    A1, A2 = x[0] and x[1], x[2] and x[3]
    return int(A1 or A2 or (x[1] and x[2] and not x[0]))
X = list(itertools.product((0, 1), repeat=n))
S = random.Random(1).choices(X, k=100)
h = {(j, v) for j in range((2 * n) ** 3) for v in (0, 1)}
for z in (psi(x) for x in S if junk(x)):
    h = {(j, v) for j, v in h if z[j] == v}
def h_S(x):
    z = psi(x)
    return int(all(z[j] == v for j, v in h))
print(len(h), len(set(S)))
print(sum(h_S(x) != junk(x) for x in X) / len(X))
```

Ele imprime `942 81` e `0.0`: a conjunção fica com 942 dos 8.192 literais sobre as features de cláusula, os 100 exemplos cobrem 81 mensagens distintas, e o risco verdadeiro é 0.
:::

## Conserte o bug

De volta ao filtro da lição 2: 30 features, e agora os três tipos de spam do pessoal de segurança. A chefe quer a promessa de sempre, risco verdadeiro de no máximo 0,05 com probabilidade pelo menos 0,99 (\(\varepsilon = 0.05\), \(\delta = 0.01\)). E agora são dois orçamentos:

- **rótulos:** um ano de cliques em spam e ok, cerca de cinco milhões;
- **tempo:** uma semana na máquina que faz um bilhão de operações por segundo.

Você escolhe como a regra é escrita e com quantos rótulos treinar. São quatro opções: a própria 3-term DNF por busca exaustiva, a 3-CNF através das features de cláusula, qualquer regra (o memorizador da lição 1, ou o “sem viés” do Theo) e uma conjunção só. Você ganha com um filtro que a garantia cubra, dentro dos dois orçamentos. Rodada de sorte não vale.

[[lab-act2]]

## O que você tem agora

::: recap
- Uma classe tem dois preços: exemplos e tempo de execução. O tempo é contado em operações, ao longo de uma sequência de problemas, em função de \(n\), \(1/\varepsilon\) e \(1/\delta\), e prever entra no mesmo orçamento.
- Testar todas as regras custa \(|\mathcal H| \times m\). Um algoritmo lento não torna o problema difícil: riscar literais aprende conjunções em \(O(nm)\).
- Rótulos ruidosos mudam o quadro: achar a melhor conjunção é NP-difícil.
- Nenhum aprendiz rápido consegue responder sempre com uma 3-term DNF, a menos que \(RP = NP\). Pela 3-CNF, o tempo é \(O(n^3 m)\), com uma conta de rótulos que cresce como \(n^3\) em vez de \(n\). Mude a representação: pague mais rótulos, ganhe o tempo de volta.
:::

## O próximo bug

O filtro aprendeu os três tipos de spam em cerca de meia hora, e operações e o pessoal de segurança ficaram felizes.

Aí chegou uma mensagem de *facilities*: sexta tinha almoço de graça, mas ninguém tinha se inscrito, porque o convite caiu no spam de todo mundo. Claro que caiu: o convite dizia “FREE” e tinha um link de inscrição, um sorteio de manual. A sua regra fez exatamente o que pediram.

Uma palavra decidiu tudo. Uma pessoa olharia para todas: “almoço”, “terceiro andar”, “facilities”, “prêmio”, e pesaria umas contra as outras. Uma votação ponderada de dezenas de palavras é uma classe enorme, infinita. Quem consegue aprender a pesar todas essas palavras, e *depressa*? Os retângulos das caixas também tinham números e geometria, e o caso ruidoso delas era NP-difícil. Existe uma classe rica em que, com rótulos limpos, achar uma regra perfeita é rápido? É o que vem agora: cada palavra ganha um voto.

## Ainda com fôlego?

O almoço pode esperar alguns minutos. Aqui está o que não coube no caminho: a conta das quatro opções, como se prova que um problema é difícil para *qualquer* aprendiz, as caixas, um pouco de código para escrever e as perguntas para você se testar.

### Quanto custou cada escolha

Esta é a tabela de preços inteira, com todas as linhas calculadas pela cota realizável \(\lceil \log(|\mathcal H|/\delta)/\varepsilon \rceil\), para você conferir o seu filtro.

```python
import math
n, eps, delta, rate = 30, 0.05, 0.01, 1e9
d = (2 * n) ** 3
classes = {"3-term DNF": (3 * n * math.log(3), 3 ** (3 * n)),
           "3-CNF": (d * math.log(3), 2 * d),
           "all rules": (2 ** n * math.log(2), n)}
for name, (log_size, work) in classes.items():
    m = math.ceil((log_size + math.log(1 / delta)) / eps)
    print(name, m, f"{m * work / rate:.2g}")
```

Ele imprime `3-term DNF 2070 1.8e+37`, `3-CNF 4746098 2.1e+03` e `all rules 14885222452 4.5e+02`.

| representação | rótulos que a garantia pede | tempo de execução |
|---|---|---|
| 3-term DNF, busca exaustiva | 2.070 | \(1.8 \times 10^{37}\) s, cerca de \(6 \times 10^{29}\) anos |
| 3-CNF, riscando literais | 4.746.098 | cerca de 34 minutos |
| qualquer regra (memorizador) | cerca de \(1.5 \times 10^{10}\) | cerca de 7 minutos |

A classe própria é uma pechincha em rótulos, mas é impossível em tempo. Já aprender sem viés nenhum é rápido, só que pede rótulos que não existem. A 3-CNF paga cerca de duas mil vezes mais rótulos que a classe própria e ganha um tempo de execução que dá para esperar. Só uma linha cabe nos dois orçamentos.

### Quando nenhuma representação salva

O truque da 3-CNF é um aviso para quem quer provar que aprender alguma coisa é difícil. Descartar os aprendizes próprios não basta: um aprendiz esperto pode responder em outra linguagem. Como descartar todos?

Com criptografia. De certa forma, é o aprendizado de cabeça para baixo. O aprendiz tenta descobrir a regra por trás dos exemplos que vê. O criptógrafo tenta garantir que ninguém descubra um segredo, mesmo depois de ver muitos efeitos dele. Então um sistema seguro deveria render uma tarefa que não se aprende.

Tem um porém. Nenhum esquema que conta com o atacante ficar sem tempo foi provado seguro, nem um. Não se sabe se mesmo uma prova de \(P \ne NP\) bastaria, embora, para a maioria dos esquemas usuais, ela fosse pelo menos necessária. Então os criptógrafos partem de **premissas**, em que se confia mais quanto mais tempo as pessoas passam sem conseguir quebrá-las. Então, quando alguém diz que uma coisa é difícil de aprender por causa disso, a certeza é do mesmo tamanho.

O ingrediente é uma **função de mão única**: fácil de calcular, difícil de desfazer.

::: fold Funções de mão única: a definição, lida com um atacante em Python
**Definição (função de mão única).** Uma função de mão única é uma função \(f : \{0,1\}^n \to \{0,1\}^n\) (formalmente, uma sequência delas, uma para cada \(n\)) que pode ser calculada em tempo \(\mathrm{poly}(n)\) e tal que, para todo algoritmo aleatorizado de tempo polinomial \(A\) e todo polinômio \(p(\cdot)\), para todo \(n\) grande o bastante, vale a desigualdade abaixo, em que a probabilidade é sobre \(x\) sorteado uniformemente de \(\{0,1\}^n\) e sobre as moedas de \(A\).

::: formula
\[ \part{prob}{\mathbb P}\left[\, \part{win}{f(\part{guess}{A(\part{seen}{f(x)})}) = f(x)} \,\right] < \part{small}{\frac{1}{p(n)}} \]

```python
import random
N, e = 3233, 17
def f(x):
    return pow(x, e, N)
rng = random.Random(0)
def A(c):
    return rng.randrange(N)
wins = 0
for _ in range(100000):
    x = rng.randrange(N)
    wins += <<win|f(<<guess|A(<<seen|f(x)>>)>>) == f(x)>>
print(<<prob|wins / 100000>>, <<small|round(1 / N, 6)>>)
```

```text
0.00028 0.000309
```

- seen: O valor embaralhado. É tudo o que o atacante recebe.
  Here: \(f(x) = x^{17} \bmod 3233\), o resto da divisão por 3233.
- guess: A tentativa do atacante de chutar uma entrada.
  Here: o atacante mais preguiçoso, um número aleatório.
- win: Vale qualquer entrada que embaralhe no mesmo valor, não só o próprio \(x\).
  Here: esta \(f\) dá cada valor a exatamente uma entrada.
- prob: A chance de acertar, sobre um \(x\) aleatório e as moedas do atacante.
  Here: estimada com 100.000 tentativas, 0,00028.
- small (no code): Um sobre um polinômio. Qualquer que seja o polinômio que você disser, a chance fica abaixo do inverso dele quando \(n\) é grande.
  Here: o código imprime \(1/N\) ao lado para comparar, a chance exata de um chute de sorte.
- all: A chance que qualquer atacante rápido tem de inverter \(f\) encolhe mais depressa que um sobre qualquer polinômio.
:::

Neste tamanho de brinquedo, uma busca ganharia na hora. Uma função de mão única de verdade é aquela em que nenhum atacante rápido se sai muito melhor que chutando.
:::

Uma **função com alçapão** (*trapdoor function*) é uma função de mão única com porta dos fundos: difícil de desfazer, a não ser que você tenha uma chave secreta curta.

[[diagram:trapdoor]]

Agora o desfecho. Pegue como classe de regras as funções que desfazem a função com alçapão, uma para cada chave. Elas são tantas quantas as chaves, então os rótulos saem baratos. Mas um aprendiz rápido, recebendo pares que você consegue fabricar sem ajuda, desfaria a função **sem a chave**. Então, se essas funções existem, não existe aprendiz rápido, seja qual for a linguagem em que ele responda.

::: fold Funções com alçapão: a definição, um brinquedo e o argumento de que não se aprende
**Definição (função de mão única com alçapão).** Uma função de mão única \(f\) é uma função com alçapão se, para algum polinômio \(p\), para todo \(n\), existe uma cadeia de bits \(s_n\) de comprimento no máximo \(p(n)\), a **chave secreta**, e um algoritmo de tempo polinomial que, para todo \(n\) e todo \(x \in \{0,1\}^n\), recebendo \((f(x), s_n)\), devolve \(x\). Essas funções são parametrizadas pelas chaves.

Aqui vai um brinquedo, a função RSA de livro-texto com números minúsculos (pequenos demais para serem seguros, mas o formato é esse). \(N\) e \(e\) são públicos, e 2753 é o segredo.

```python
N, e, key = 3233, 17, 2753
def f(x):
    return pow(x, e, N)
def invert_with_key(c):
    return pow(c, key, N)
def invert_by_search(c):
    for steps, x in enumerate(range(N), start=1):
        if f(x) == c:
            return x, steps
c = f(2024)
print(c, invert_with_key(c), invert_by_search(c))
```

Ele imprime `1414 2024 (2024, 2025)`. A chave inverte em um passo; a busca precisou de 2.025.

**Afirmação (funções com alçapão dão uma classe que não se aprende).** Seja \(\mathcal F_n\) uma família de funções com alçapão sobre \(\{0,1\}^n\), calculáveis por um algoritmo fixo de tempo polinomial a partir de uma descrição pública de \(f\) e da entrada; uma chave secreta à parte desfaz a função. Tome cada \(f\) injetora, como a do brinquedo, de modo que ela tem uma inversa \(f^{-1}\), a função que a desfaz. Considere a classe dessas inversas, \(\mathcal H_{\mathcal F_n} = \{ f^{-1} : f \in \mathcal F_n \}\), em que os sinais `{ }` reúnem uma inversa para cada \(f\) da família. A complexidade amostral dela é polinomial em \(n\) e, mesmo assim, não existe aprendiz eficiente para ela, contanto que as funções sejam mesmo de mão única.

*Argumento.* Primeiro a metade estatística. Cada \(f^{-1}\) é determinada por uma chave secreta de no máximo \(p(n)\) bits, então a classe pode ser parametrizada pelas chaves, e \(|\mathcal H_{\mathcal F_n}| \le 2^{p(n)}\) (contando as chaves até esse comprimento, dá no máximo \(2^{p(n)+1}\), a mesma ordem). Pela cota da classe finita, a complexidade amostral é da ordem de \(p(n) + \log(1/\delta)\) sobre \(\varepsilon\): polinomial em \(n\). A informação não é o obstáculo. A chave de brinquedo 2753 tem 12 bits, então há no máximo \(2^{12} = 4{,}096\) chaves desse comprimento, e, com \(\varepsilon = \delta = 1/4\), a cota realizável pede \(\log(4096 \cdot 4)/0.25 \approx 38.8\), ou seja, 39 exemplos.

```python
import math
bits = (2753).bit_length()
eps, delta = 0.25, 0.25
size = 2 ** bits
print(bits, size, math.ceil(math.log(size / delta) / eps))
```

Ele imprime `12 4096 39`.

Agora a metade computacional. Suponha, por absurdo, que \(L\) aprenda \(\mathcal H_{\mathcal F_n}\) eficientemente. É assim que se inverte uma \(f \in \mathcal F_n\) sem a chave dela. Sorteie um número polinomial de cadeias \(x_1, \dots, x_m\), uniformemente de \(\{0,1\}^n\), e calcule \(f(x_1), \dots, f(x_m)\); isso leva tempo polinomial, porque \(f\) é fácil de calcular. Os pares \((f(x_i), x_i)\) são uma sequência de treino para o alvo \(f^{-1}\), sorteada i.i.d. da distribuição de \(f(x)\) com \(x\) uniforme. Dê esses pares a \(L\) com, digamos, \(\varepsilon = \delta = 1/4\). Com probabilidade pelo menos \(3/4\), ele devolve um \(h\) com \(\mathbb P_x[h(f(x)) \ne x] \le 1/4\), em que o índice diz que a probabilidade é só sobre um \(x\) uniforme: \(h\) erra em no máximo um quarto das entradas. Agora pegue o desafio \(f(x)\), com um \(x\) novo e uniforme, e responda \(h(f(x))\). Duas coisas boas precisam acontecer, o aprendiz dar certo e o desafio não estar entre os erros dele, então as chances se multiplicam: com probabilidade pelo menos \(3/4 \cdot 3/4 = 9/16 = 0.5625\), a resposta é o próprio \(x\), e aí \(f(h(f(x))) = f(x)\).

Esse procedimento roda em tempo polinomial e inverte \(f\) com probabilidade pelo menos \(9/16\), para todo \(n\). A propriedade de mão única, com o polinômio constante \(p(n) = 2\), diz que a probabilidade tem que ficar abaixo de \(1/2\). Contradição. Logo não existe aprendiz eficiente. \(\blacksquare\)

Duas ressalvas, para não vender mais do que é. Primeiro, o argumento supõe que existem funções de mão única com alçapão, o que é uma premissa criptográfica, e não um teorema. Segundo, repare no papel da chave: ela nunca entrou na inversão. Ela só garantiu que a classe é pequena, de modo que a dificuldade é puramente computacional. O mesmo truque, levado adiante por reduções, também descarta o aprendizado rápido de pequenos circuitos booleanos, com rótulos limpos e tudo, sob o mesmo tipo de premissa.
:::

### Números no lugar de sim ou não: caixas

Suponha que duas entradas do filtro sejam scores: \(x_1\), a fração de letras maiúsculas no assunto, e \(x_2\), a fração do corpo ocupada por links. O spam desta temporada fica numa faixa do meio nos dois. Uma regra que serve é uma caixa: spam quando cada score cai dentro do intervalo dele. São os retângulos da [lição 6a](../../06a-vc-dimension/3-page/3-page.html), com dimensão VC \(2n\) para \(n\) scores (o maior número de pontos que a classe consegue rotular de todos os jeitos possíveis).

Com rótulos limpos, existe uma resposta quase preguiçosa: desenhe a **caixa mais justa** em volta do spam.

[[diagram:tight-box]]

::: fold Caixas com rótulos limpos: definição, prova, pseudocódigo
A classe dos retângulos alinhados aos eixos em \(\mathbb R^n\) (que são as listas de \(n\) números reais):

::: formula
\[ \part{set}{\mathcal H_n = \{ h_{(a, b)} : \forall i,\ a_i \le b_i \}}, \qquad h_{(a, b)}(x) = \begin{cases} \part{one}{1} & \text{se } \part{all}{\forall i}, \ \part{in}{x_i \in [a_i, b_i]} \\ \part{zero}{0} & \text{caso contrário.} \end{cases} \]

```python
box = [(0.3, 0.8), (0.2, 0.6)]
def h(x):
    inside = <<all|all(<<in|a <= xi <= b>> for (a, b), xi in zip(box, x))>>
    return <<one|1>> if inside else <<zero|0>>
legal = <<set|all(a <= b for a, b in box)>>
print(legal, h((0.5, 0.3)), h((0.9, 0.3)))
```

```text
True 1 0
```

- in: O score \(i\) está entre o mínimo \(a_i\) e o máximo \(b_i\), incluídos os dois?
  Here: maiúsculas 0,5 está em \([0.3, 0.8]\).
- all: \(\forall i\) se lê “para todo \(i\)”.
  Here: os dois scores.
- one: A primeira linha da chave: dentro em tudo quer dizer spam.
  Here: maiúsculas 0,5, links 0,3.
- zero: Caso contrário, ok.
  Here: maiúsculas 0,9 está fora.
- set: A classe: toda escolha de \(2n\) pontas, desde que nenhum intervalo fique de cabeça para baixo. Os dois-pontos se leem “tais que”.
  Here: \(0.3 \le 0.8\) e \(0.2 \le 0.6\).
:::

Suponha realizabilidade: algum retângulo rotula certo todos os exemplos. Oito exemplos:

| i | maiúsculas \(x_1\) | links \(x_2\) | rótulo |
|---|---|---|---|
| 1 | 0,35 | 0,25 | spam |
| 2 | 0,60 | 0,50 | spam |
| 3 | 0,50 | 0,30 | spam |
| 4 | 0,75 | 0,40 | spam |
| 5 | 0,10 | 0,30 | ok |
| 6 | 0,90 | 0,50 | ok |
| 7 | 0,50 | 0,80 | ok |
| 8 | 0,40 | 0,10 | ok |

A **caixa mais justa** pega, em cada score, o menor e o maior valor entre o spam (então precisa de pelo menos uma mensagem de spam):

\[ a_i = \min\{ x_i : (x, 1) \in S \}, \qquad b_i = \max\{ x_i : (x, 1) \in S \}. \]
Tip: Em cada score, a caixa começa no menor valor visto entre o spam e termina no maior.
Formal: Precisa de pelo menos uma mensagem de spam em \(S\).

\((x, 1) \in S\) se lê “a mensagem \(x\), com rótulo 1, spam, está na sequência de treino”. As maiúsculas do spam são 0,35, 0,6, 0,5 e 0,75, então \(a_1 = 0.35\) e \(b_1 = 0.75\). Os links do spam dão \(a_2 = 0.25\) e \(b_2 = 0.5\). A caixa é \([0.35, 0.75] \times [0.25, 0.5]\), em que \(\times\) junta um valor de maiúsculas do primeiro intervalo com um de links do segundo.

```python
S = [((0.35, 0.25), 1), ((0.6, 0.5), 1), ((0.5, 0.3), 1),
     ((0.75, 0.4), 1), ((0.1, 0.3), 0), ((0.9, 0.5), 0),
     ((0.5, 0.8), 0), ((0.4, 0.1), 0)]
pos = [x for x, y in S if y == 1]
box = [(min(p[i] for p in pos), max(p[i] for p in pos))
       for i in range(2)]
def h(x):
    return int(all(a <= xi <= b for (a, b), xi in zip(box, x)))
print(box)
print(sum(h(x) != y for x, y in S))
```

Ele imprime `[(0.35, 0.75), (0.25, 0.5)]` e `0`.

**Afirmação (a caixa mais justa é um ERM no caso realizável).** Se algum retângulo é consistente com \(S\) e \(S\) tem pelo menos um exemplo positivo, a caixa mais justa tem risco empírico 0 e pode ser calculada em tempo \(O(nm)\).

*Prova.* Primeiro os exemplos de spam. Cada positivo \(x\) tem \(a_i \le x_i \le b_i\) em todas as coordenadas, porque \(a_i\) e \(b_i\) são a menor e a maior \(i\)-ésima coordenada entre os positivos, e \(x\) é um deles. Então a caixa dá 1 a todo exemplo positivo.

Agora os ok. Pela realizabilidade, existe um retângulo \(h^\star = \prod_i [a_i^\star, b_i^\star]\) que rotula certo todos os exemplos. (O pi maiúsculo \(\prod_i\) encadeia os intervalos com \(\times\), um por coordenada, como \([0.35, 0.75] \times [0.25, 0.5]\) fez para dois, e a estrela marca as pontas do retângulo verdadeiro.) O retângulo \(h^\star\) dá 1 a todo positivo, então todo positivo está dentro dele: \(a_i^\star \le x_i \le b_i^\star\) para todo positivo \(x\) e todo \(i\). Tomando o mínimo e o máximo sobre os positivos, sai \(a_i^\star \le a_i\) e \(b_i \le b_i^\star\). Então a caixa mais justa fica dentro de \(h^\star\). Um exemplo negativo está fora de \(h^\star\), porque \(h^\star\) dá 0 a ele, então está fora da caixa menor também, e a caixa dá 0 a ele.

Quanto ao tempo, cada \(a_i\) e cada \(b_i\) é um mínimo ou um máximo de no máximo \(m\) números, ou seja, \(O(m)\) cada um, e são \(2n\) deles: \(O(nm)\) ao todo. \(\blacksquare\)

Se \(S\) não tem nenhum exemplo positivo, qualquer retângulo que não contenha nenhuma das mensagens de treino é consistente, por exemplo um único ponto longe de todas. O código costuma devolver “nada é spam” nesse caso.

```
TightestBox(S):
  P ← { x : (x, 1) in S }
  if P está vazio: return a hipótese tudo-ok
  for i = 1..n:
    a_i ← min sobre x em P de x_i
    b_i ← max sobre x em P de x_i
  return h(x) = 1 se a_i ≤ x_i ≤ b_i para todo i, senão 0
```

**Tempo** \(O(nm)\) para treinar, \(O(n)\) para prever. **Espaço** \(O(n)\) para as \(2n\) pontas.
:::

Com rótulos ruidosos, achar a melhor caixa é NP-difícil quando o número de scores pode crescer. Com um número **fixo** de scores, é lento, mas polinomial: uma caixa justa é determinada por no máximo \(2n\) mensagens, então teste todo grupinho de mensagens e fique com a melhor caixa.

::: fold Caixas com rótulos ruidosos: o teorema da dificuldade, a busca por subconjuntos com prova, e a contagem
**Teorema (o ERM agnóstico é NP-difícil para retângulos).** Permita ruído e muitas classes comuns ficam difíceis, entre elas os retângulos alinhados aos eixos: achar a melhor hipótese é NP-difícil. Em geral, é NP-difícil até só chegar perto, ou seja, errar no máximo \(c\) vezes o menor número possível, com um fator fixo \(c > 1\). Então, a menos que \(P = NP\), nada que rode em tempo polinomial em \(m\) e em \(n\) tem garantia de achar uma hipótese ERM.

Esse é um resultado de pesquisa com uma redução delicada, e a gente não vai provar. Mas, para qualquer dimensão *fixa* \(n\), existe um aprendiz agnóstico com tempo de execução polinomial em \(1/\varepsilon\) e \(1/\delta\). A dependência em \(n\) é exponencial, que é exatamente o que o resultado de dificuldade permite.

[[diagram:subset-box]]

**Afirmação (a busca por subconjuntos é um ERM exato).** Seja \(S\) uma sequência de treino qualquer em \(\mathbb R^n\). Entre as caixas mais justas de todos os subconjuntos de no máximo \(2n\) mensagens de treino, junto com a hipótese tudo-ok, há uma cujo risco empírico é o mínimo entre todos os retângulos.

*Prova.* Pegue um retângulo \(h\) qualquer. Vamos achar na lista uma candidata que rotula todas as mensagens de treino exatamente como \(h\), e que portanto tem o mesmo risco empírico. Aplique isso a um retângulo ERM e está feito.

Seja \(T\) o conjunto das mensagens de treino a que \(h\) dá 1 (sejam quais forem os rótulos delas em \(S\)). Se \(T\) é vazio, \(h\) dá 0 a todas as mensagens de treino, como a hipótese tudo-ok.

Caso contrário, seja \(B\) a caixa mais justa em volta de \(T\). Toda mensagem de \(T\) está em \(B\), pelo mesmo argumento de antes, então \(B\) dá 1 a essa mensagem, como \(h\). Toda mensagem de \(T\) está dentro do retângulo \(h\), então o mínimo e o máximo de cada coordenada sobre \(T\) ficam dentro do intervalo de \(h\) nessa coordenada, o que quer dizer \(B \subseteq h\): a caixa \(B\) está dentro do retângulo \(h\). Uma mensagem de treino que não está em \(T\) está fora de \(h\), logo fora de \(B\), então \(B\) dá 0 a ela, como \(h\).

Por fim, \(B\) também é a caixa mais justa de um subconjunto pequeno. Em cada coordenada, escolha uma mensagem de \(T\) que atinja o mínimo e uma que atinja o máximo. São no máximo \(2n\) mensagens, chame-as de \(T'\), e a caixa mais justa em volta de \(T'\) tem as mesmas \(2n\) pontas de \(B\), então é \(B\). Como \(T'\) é um subconjunto das mensagens de treino com \(|T'| \le 2n\), \(B\) está na lista. \(\blacksquare\)

```
SubsetBoxERM(S):
  best ← hipótese tudo-ok; best_errors ← número de spams em S
  for cada subconjunto T das mensagens de S com 1 ≤ |T| ≤ 2n:
    B ← TightestBox de T (toda mensagem de T tratada como spam)
    if erros de B em S < best_errors:
      best ← B; best_errors ← erros de B em S
  return best
```

**Tempo** \(O(nm \, (m+1)^{2n})\). **Espaço** \(O(n)\) além da entrada, listando os subconjuntos um de cada vez.

Aqui está a afirmação como experimento: nove mensagens com posições e rótulos aleatórios, a busca por subconjuntos contra a força bruta sobre todos os retângulos cujos lados passam por coordenadas dos dados.

```python
import itertools, random
rng = random.Random(6)
S = [((rng.random(), rng.random()), rng.randint(0, 1))
     for _ in range(9)]
xs, empty = [x for x, _ in S], sum(y for _, y in S)
def errs(B):
    return sum(all(a <= v <= b for (a, b), v in zip(B, x)) != y
               for x, y in S)
subsets = [c for k in range(1, 5)
           for c in itertools.combinations(xs, k)]
tight = [[(min(c), max(c)) for c in zip(*T)] for T in subsets]
sides = [[(a, b) for a in c for b in c if a <= b]
         for c in zip(*xs)]
grid = list(itertools.product(*sides))
print(len(tight), len(grid))
print(min([empty] + [errs(B) for B in tight]),
      min([empty] + [errs(B) for B in grid]))
```

Ele imprime `255 2025` e `2 2`: 255 caixas candidatas vindas dos subconjuntos, 2.025 vindas da grade, e o mesmo menor número de erros.

**Quantos subconjuntos?** O número de subconjuntos com no máximo \(K\) das \(m\) mensagens é \(\sum_{k=0}^{K} \binom{m}{k}\), em que \(\binom{m}{k}\), “\(m\) escolhe \(k\)”, conta os jeitos de escolher \(k\) delas. Para \(m = 3\) e \(K = 2\): \(1 + 3 + 3 = 7\). Escreva cada subconjunto como uma lista ordenada dos índices, completada com zeros até o comprimento \(K\): \(K\) casas, cada uma com um de \(m + 1\) números. Subconjuntos diferentes dão listas diferentes, então há no máximo \((m + 1)^K\) deles. Aqui \(7 \le 4^2 = 16\).

```python
import itertools
from math import comb
m, K = 3, 2
subsets = [s for k in range(K + 1)
           for s in itertools.combinations(range(1, m + 1), k)]
tuples = {s + (0,) * (K - len(s)) for s in subsets}
print(len(subsets), sum(comb(m, k) for k in range(K + 1)))
print(len(tuples), (m + 1) ** K)
```

Ele imprime `7 7` e `7 16`. Com \(K = 2n\) e trabalho \(O(nm)\) para montar e avaliar cada caixa, o tempo de execução é

::: formula
\[ \part{big}{O}\!\left( \part{box}{nm} \, \part{count}{(m+1)^{2n}} \right) = \part{short}{m^{O(n)}} \]

```python
n, m = 2, 100
box = <<box|n * m>>
count = <<count|(m + 1) ** (2 * n)>>
work = <<big|box * count>>
print(f"{work:.3g}", <<short|work <= m ** (3 * n)>>)
```

```text
2.08e+10 True
```

- box: O trabalho de montar uma caixa e contar os erros dela.
  Here: \(2 \times 100\).
- count: Nunca menos que o número de caixas a testar.
  Here: \(101^4\), cerca de \(1.04 \times 10^8\).
- big: O \(O\) esconde uma constante na frente do produto.
  Here: cerca de \(2.08 \times 10^{10}\).
- short: \(m\) elevado a no máximo uma constante vezes \(n\).
  Here: abaixo de \(100^{6} = 10^{12}\).
- all: Para uma dimensão fixa, um polinômio em \(m\), mas o grau dele cresce com a dimensão.
:::

As contagens exatas de subconjuntos em tamanhos de verdade:

```python
from math import comb
for m in (100, 1000):
    for n in (1, 2, 3):
        subsets = sum(comb(m, k) for k in range(2 * n + 1))
        bound = (m + 1) ** (2 * n)
        print(m, n, f"{subsets:.3g}", f"{bound:.3g}")
```

Ele imprime seis linhas, \(m\), \(n\), os subconjuntos e a cota, de `100 1 5.05e+03 1.02e+04` até `1000 3 1.38e+15 1.01e+18`: toda contagem abaixo da sua cota, e cada passo em \(n\) multiplica a contagem por centenas com \(m = 100\), por dezenas de milhares com \(m = 1{,}000\).

Para um \(n\) fixo, a complexidade amostral dos retângulos é polinomial em \(1/\varepsilon\) e \(\log(1/\delta)\) (o teorema fundamental da lição 6a, com dimensão VC \(2n\)), então este aprendiz roda em tempo polinomial em \(1/\varepsilon\) e \(1/\delta\). Sem contradição com o teorema da dificuldade: aquele proíbe um tempo polinomial em \(n\) também.
:::

### Mão na massa

Quatro programinhas, só com a biblioteca padrão. Complete as funções e aperte o botão.

::: fold Quatro programas para escrever, da força bruta às features de cláusula
**1. Busca exaustiva sobre conjunções.** Escreva `all_conjunctions(n)`, que devolve todas as conjunções sobre \(n\) features como um frozenset de literais \((i, v)\) (satisfeito quando a feature \(i\) vale \(v\)), mais a que diz ok para tudo, com todos os literais, e `exhaustive_erm(H, S)`, que devolve a melhor conjunção e o número de avaliações que fez. Os dados são a rodada de oito mensagens de “Vá riscando”.

```python
import itertools

S = [((1, 1, 0, 0), 1), ((0, 1, 1, 0), 0), ((1, 1, 1, 0), 1),
     ((1, 0, 0, 1), 0), ((0, 0, 1, 0), 0), ((1, 0, 1, 0), 1),
     ((0, 1, 0, 1), 0), ((1, 0, 1, 1), 0)]

def predict(c, x):
    return int(all(x[i] == v for i, v in c))

def all_conjunctions(n): ...
def exhaustive_erm(H, S): ...

if __name__ == "__main__":
    H = all_conjunctions(4)
    assert len(H) == 82
    best, evaluations = exhaustive_erm(H, S)
    assert evaluations == 82 * 8
    assert best == {(0, 1), (3, 0)}
```

**2. Riscando literais.** Escreva `eliminate(S, n)`, que devolve um frozenset de literais \((i, v)\). Os dados são de novo a rodada de oito mensagens, em que a resposta é “F e não N”, seguida de mil sequências aleatórias num mundo de seis features.

```python
import random

S = [((1, 1, 0, 0), 1), ((0, 1, 1, 0), 0), ((1, 1, 1, 0), 1),
     ((1, 0, 0, 1), 0), ((0, 0, 1, 0), 0), ((1, 0, 1, 0), 1),
     ((0, 1, 0, 1), 0), ((1, 0, 1, 1), 0)]

def predict(c, x):
    return int(all(x[i] == v for i, v in c))

def eliminate(S, n): ...

if __name__ == "__main__":
    assert eliminate(S, 4) == {(0, 1), (3, 0)}
    assert eliminate([], 3) == {(i, v) for i in range(3)
                                for v in (0, 1)}
    rng = random.Random(0)
    for _ in range(1000):
        feats = rng.sample(range(6), rng.randint(0, 6))
        f = {(i, rng.randint(0, 1)) for i in feats}
        xs = [tuple(rng.randint(0, 1) for _ in range(6))
              for _ in range(rng.randint(0, 30))]
        T = [(x, predict(f, x)) for x in xs]
        h = eliminate(T, 6)
        assert all(predict(h, x) == y for x, y in T)
```

**3. A caixa mais justa e a busca por subconjuntos.** Escreva `tight_box(S)` (devolva `None` quando não houver spam) e `agnostic_box(S)`, que devolve a melhor caixa e o número de erros dela. A sequência ruidosa acrescenta uma mensagem de spam bem distante e uma ok dentro da faixa.

```python
import itertools

S = [((0.35, 0.25), 1), ((0.6, 0.5), 1), ((0.5, 0.3), 1),
     ((0.75, 0.4), 1), ((0.1, 0.3), 0), ((0.9, 0.5), 0),
     ((0.5, 0.8), 0), ((0.4, 0.1), 0)]
noisy = S + [((0.95, 0.95), 1), ((0.55, 0.35), 0)]

def predict(box, x):
    return int(box is not None and
               all(a <= v <= b for (a, b), v in zip(box, x)))

def errors(box, S):
    return sum(predict(box, x) != y for x, y in S)

def tight_box(S): ...
def agnostic_box(S): ...

if __name__ == "__main__":
    box = tight_box(S)
    assert box == [(0.35, 0.75), (0.25, 0.5)]
    assert errors(box, S) == 0
    assert tight_box([(x, 0) for x, _ in S]) is None
    assert errors(tight_box(noisy), noisy) == 3
    box, err = agnostic_box(noisy)
    assert err == 2 and errors(box, noisy) == 2
```

Repare no assert que espera 3 erros. Com ruído, a caixa mais justa deixa de ser um ERM: um rótulo de spam lá longe estica a caixa, e agora três mensagens ok ficam dentro dela.

**4. Aprendendo 3-term DNF com features de cláusula.** Escreva `psi(x)` (trios ordenados, com repetição, ou seja, \((2n)^3\) coordenadas) e `learn_3dnf(S)`, que devolve a hipótese e o conjunto de literais dela sobre as features de cláusula.

```python
import itertools, random

n = 8
X = list(itertools.product((0, 1), repeat=n))

def junk(x):
    return int((x[0] and x[1]) or (x[2] and x[3])
               or (x[1] and x[2] and not x[0]))

S = [(x, junk(x)) for x in random.Random(1).choices(X, k=100)]

def psi(x): ...
def learn_3dnf(S): ...

if __name__ == "__main__":
    assert len(psi(X[0])) == 4096
    h_S, h = learn_3dnf(S)
    assert len(h) == 942
    assert all(h_S(x) == y for x, y in S)
    assert sum(h_S(x) != junk(x) for x in X) == 0
    h_small, _ = learn_3dnf(S[:25])
    assert sum(h_small(x) != junk(x) for x in X) == 103
```
:::

### Onde o pessoal escorrega

**“O ERM nesta classe é NP-difícil, então a classe não pode ser aprendida depressa.”** Não: a dificuldade do ERM descarta o aprendizado *próprio* rápido (quando \(RP \ne NP\)), e só. A 3-term DNF é o contraexemplo.

**“Realizável ou agnóstico, é o mesmo problema.”** Para saber se dá para aprender, é o mesmo: nos dois casos, dá exatamente quando a dimensão VC é finita (o caso ruidoso só pede mais rótulos). Em tempo, não: \(O(nm)\) contra NP-difícil, nas caixas e nas conjunções.

**“Classe menor é sempre mais barata.”** Mais barata em rótulos. A 3-term DNF é menor que a 3-CNF e muito mais cara de vasculhar.

### Teste o que ficou

Escreva alguma coisa antes de espiar. Resposta errada com um motivo vale mais que resposta certa sem.

**1. Só ok.** Você roda o riscar literais numa sequência de treino sem spam nenhum. O que o algoritmo devolve, o que essa regra diz, e ela é consistente? Depois suponha que a sequência inteira seja 1100 duas vezes, uma rotulada spam e outra ok. O aprendiz percebe? Qual é o risco empírico do que o aprendiz devolve?

::: fold Confira a resposta da pergunta 1
Nada é riscado, então ele devolve todos os \(2n\) literais, o que diz ok para tudo. É consistente, já que todo exemplo é ok. (O risco verdadeiro é a chance de spam, que pode ser grande: consistente não quer dizer certa.) Com 1100 rotulada dos dois jeitos, a cópia de spam deixa F, L, ¬U, ¬N, e a cópia ok nunca é lida. O aprendiz não percebe. A regra dele diz spam para 1100, então \(L_S = 1/2\). Nenhuma regra se sai melhor nessas duas, mas em geral, sem realizabilidade, a saída pode ficar longe de um ERM.
:::

**2. Termos vazios.** Na prova de que uma 3-term DNF é igual à 3-CNF dela, o segundo sentido pega um literal falso de cada termo. E se um termo for a conjunção vazia? E se for \(x_1 \wedge \neg x_1\)?

::: fold Confira a resposta da pergunta 2
Um termo vazio é sempre verdadeiro, então o lado esquerdo nunca vale 0, e o passo que precisa de um literal falso dele nunca acontece. Na direita não há literal para pegar desse termo, então não há cláusula nenhuma, e um AND de nada vale 1 por convenção. Os dois lados valem 1. O termo \(x_1 \wedge \neg x_1\) é sempre falso, e em toda mensagem um dos dois, \(x_1\) ou \(\neg x_1\), é falso, então o literal falso existe. As cláusulas com \(x_1\) e com \(\neg x_1\), juntas, dizem exatamente “\(v\) ou \(w\)”, então o lado direito é igual a \(A_2 \vee A_3\), como devia.
:::

**3. Maior nem sempre é mais caro.** O caminho da 3-CNF tem \(\log |\mathcal H| = (2n)^3 \log 3\), o memorizador tem \(2^n \log 2\). Para \(n = 4\), qual deles precisa de menos exemplos pela garantia? A partir de que \(n\) a 3-CNF precisa de menos? O que isso diz sobre o 0,402 depois de 25 exemplos com oito features?

::: fold Confira a resposta da pergunta 3
Com \(n = 4\), é \(512 \log 3 \approx 562.5\) contra \(16 \log 2 \approx 11.1\): o memorizador precisa de muito menos. Com \(n = 15\), ainda precisa (29.663 contra 22.713). De \(n = 16\) em diante, a 3-CNF precisa de menos (35.999 contra 45.426). Com \(n = 8\), \(4096 \log 3 \approx 4{,}500\) contra \(256 \log 2 \approx 177\): a classe de cláusulas é enorme perto de 256 mensagens, então 25 exemplos são pouquíssimos. O 0,402 não é uma falha do método. Num mundo tão pequeno, o caminho esperto é simplesmente o mais caro.
:::

### Problemas

Três para mastigar, cada um com uma dica e depois a solução.

**Problema 1: intervalos com ruído, em tempo quadrático.** Intervalos na reta são caixas com \(n = 1\): \(h_{a,b}(x) = 1\) exatamente quando \(a \le x \le b\). A busca por subconjuntos sobre pares dá um ERM agnóstico em tempo \(O(m^3)\). Ache um que rode em \(O(m^2)\).

::: fold Dica do problema 1
Ordene os exemplos por \(x\). Um intervalo pega um bloco contíguo. Será que contagens acumuladas dão os erros de um bloco num passo só?
:::

::: fold Solução do problema 1
Ordene por \(x\) e agrupe os valores iguais, que têm que entrar ou ficar de fora juntos. Mantenha contagens acumuladas de spam e de ok sobre os grupos. No bloco dos grupos \(i\) a \(j\), os erros são os ok de dentro mais o spam de fora: duas subtrações e uma soma. São \(O(m^2)\) blocos, mais o intervalo vazio, cujos erros são todo o spam. Ordenar custa \(O(m \log m)\), então o total é \(O(m^2)\). (Uma única passada que procure o bloco com o maior saldo de spam menos ok faz ainda melhor.)
:::

**Problema 2: interseções de semiespaços são difíceis de ajustar.** Um semiespaço em \(\mathbb R^n\) rotula \(x\) pelo sinal de \(\langle w, x \rangle + b\), em que \(\langle w, x \rangle = w_1 x_1 + \dots + w_n x_n\) (a lição 9a estuda esses). Seja \(\mathcal H_k^n\) a classe das interseções de \(k\) semiespaços: positivo quando todos os \(k\) são. Dado um grafo com vértices \(v_1, \dots, v_n\), monte uma sequência de treino: para cada vértice, o vetor unitário \(e_i\) (1 na coordenada \(i\), 0 nas outras) com rótulo negativo; para cada aresta \((v_i, v_j)\), o ponto \((e_i + e_j)/2\) com rótulo positivo. Mostre que algum \(h \in \mathcal H_k^n\) tem risco empírico 0 exatamente quando o grafo pode ser colorido com \(k\) cores sem que nenhuma aresta ligue duas da mesma cor. Conclua que o ERM sobre \(\mathcal H_k^n\) é NP-difícil para todo \(k \ge 3\).

::: fold Dica do problema 2
Se \(h\) não erra nada, cada \(e_i\) é rejeitado por pelo menos um dos \(k\) semiespaços. Use esse como a cor dele. O que acontece com o ponto médio de dois pontos que o mesmo semiespaço rejeita?
:::

::: fold Solução do problema 2
**De uma regra para uma coloração.** Cada \(e_i\) é negativo, então algum semiespaço o rejeita: pinte \(v_i\) com o primeiro que faz isso. Suponha que uma aresta ligue dois vértices de cor \(t\). Os pontos que o semiespaço \(t\) rejeita formam um conjunto convexo, então ele rejeita o ponto médio também. Aí \(h\) dá negativo ao ponto da aresta, que tem rótulo positivo. Logo não existe aresta assim.

**De uma coloração para uma regra.** Para cada cor \(t\), tome \(w_{t,i} = -1\) se \(v_i\) tem a cor \(t\) e 0 caso contrário, com \(b = 0.6\). O ponto de um vértice de cor \(t\) recebe \(-1 + 0.6 < 0\) do semiespaço \(t\), então é negativo. O ponto de uma aresta tem no máximo uma ponta de cor \(t\), então todo semiespaço dá a esse ponto pelo menos \(-0.5 + 0.6 > 0\): positivo.

**Conclusão.** A sequência tem \(|V| + |E|\) exemplos e é montada em tempo polinomial. Rodar o ERM nela e verificar se deu zero erros decidiria a \(k\)-coloração, que é NP-difícil para \(k \ge 3\).
:::

**Problema 3 (mais difícil): aprendizado próprio eficiente põe o ERM em RP.** Suponha que \(A\) faça aprendizado PAC próprio de \(\mathcal H\) em tempo polinomial em \(n\), \(1/\varepsilon\) e \(1/\delta\). Mostre que “existe um \(h \in \mathcal H\) sem nenhum erro neste \(S\)?” está em RP. Conclua que, se essa pergunta é NP-difícil, não existe esse aprendiz, a menos que \(NP = RP\).

::: fold Dica do problema 3
Invente uma distribuição: cada exemplo de \(S\) com a mesma chance. Quão pequeno \(\varepsilon\) tem que ser para que “risco verdadeiro no máximo \(\varepsilon\)” queira dizer “nenhum erro”?
:::

::: fold Solução do problema 3
Faça \(\mathcal D\) escolher um dos \(|S|\) exemplos uniformemente, e rode \(A\) em sorteios dela com \(\varepsilon = 1/(2|S|)\) e \(\delta = 1/2\). Um único erro já custa \(1/|S| > \varepsilon\). Então risco verdadeiro no máximo \(\varepsilon\) nessa \(\mathcal D\) quer dizer nenhum erro em \(S\). Interrompa \(A\) se ele passar da cota de tempo, depois confira em \(S\) o \(h\) devolvido, o que leva tempo polinomial. Responda sim exatamente quando \(h\) não erra nada.

Se nenhuma regra de \(\mathcal H\) serve para \(S\), a gente nunca diz sim, porque \(A\) é próprio e o \(h\) que ele devolve está em \(\mathcal H\). Se alguma serve, \(\mathcal D\) é realizável e a gente diz sim com probabilidade pelo menos \(1/2\). O tempo é polinomial em \(n\) e \(|S|\). Isso é RP. Então uma pergunta NP-difícil desse tipo daria \(NP \subseteq RP\) e, como \(RP \subseteq NP\), \(NP = RP\).
:::
