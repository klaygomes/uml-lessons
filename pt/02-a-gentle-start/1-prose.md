# Começando sem susto

## Quanta certeza dá um placar perfeito?

A chefe passou na sua mesa com um número, uma data e um orçamento. “O sistema de verdade não tem dez features, tem **trinta**. Quero que ele erre no máximo 5% das mensagens novas, e quero isso por escrito até sexta. Os usuários vão rotular algumas centenas de mensagens, mas não milhares.”

Trinta features de sim ou não dão \(2^{30}\) mensagens diferentes, um pouco mais de um bilhão, e algumas centenas de rótulos quase não arranham isso. E, atrás da chefe, os impostores da lição 1 já estão fazendo fila: hipóteses que concordam com todos os rótulos que você pagou, mas erram lá fora, no mundo.

Então digamos que o aprendiz (*learner*), aquele programa que aprende com os exemplos, entregue uma hipótese com placar perfeito nos exemplos rotulados. Que certeza você pode ter de que ela não é um impostor?

Na lição 1 você respondeu isso num mundo de brinquedo: o segredo era uma feature só, e todas as mensagens eram igualmente prováveis. O e-mail de verdade não é tão educado. Hoje sai uma resposta para qualquer classe finita que contenha a verdade, e para qualquer jeito de as mensagens chegarem, com uma fórmula que transforma orçamento de rótulos em promessa. É a primeira garantia do curso que vale para qualquer distribuição de mensagens, e quando a fórmula aparecer você já vai ter montado cada pedaço dela na mão.

## Quem sabe o quê

Antes de prometer qualquer coisa, vamos esclarecer: o que o aprendiz chega a ver?

Para o aprendiz entra uma coisa só, a sequência de treino \(S = ((x_1, y_1), \dots, (x_m, y_m))\), as \(m\) mensagens que os usuários rotularam, na ordem, com repetidas e tudo. E dele sai uma coisa só, uma hipótese \(h: \mathcal X \to \mathcal Y\), uma regra que diz spam (1) ou ok (0) para qualquer mensagem. Os nomes são os da lição 1: \(\mathcal X\) é toda mensagem que pode chegar, e \(\mathcal Y = \{0, 1\}\) são os dois rótulos.

Atrás de uma cortina ficam duas coisas que o aprendiz nunca vê.

- Uma **distribuição** \(\mathcal D\) sobre \(\mathcal X\): com que frequência cada mensagem chega. Ela pode ser qualquer uma.
- Uma **regra verdadeira** \(f: \mathcal X \to \mathcal Y\), também chamada de função rotuladora: o rótulo certo de cada mensagem.

Cada exemplo nasce em dois passos. Uma mensagem \(x_i\) é sorteada de \(\mathcal D\) (em símbolos, \(x_i \sim \mathcal D\)) e depois \(f\) dá o rótulo, ou seja, \(y_i = f(x_i)\). A tarefa toda é descobrir \(f\), e \(S\) é tudo o que o aprendiz tem para isso.

[[diagram:framework]]

Daí saem as duas notas da lição 1. O risco empírico \(L_S(h)\) é a fração dos exemplos rotulados que \(h\) erra, e o aprendiz consegue calcular. O risco verdadeiro \(L_{(\mathcal D, f)}(h)\) é a chance de \(h\) errar na próxima mensagem que chegar, mas esse o aprendiz não consegue calcular. (O \((\mathcal D, f)\) pequenininho diz de quais duas coisas escondidas o número depende. Quando está claro quem é \(f\), a gente escreve só \(L_{\mathcal D}(h)\).)

A novidade é que \(\mathcal D\) não precisa ser justa. Volte ao mundinho de quatro features da lição 1, F, L, U, N (diz “FREE”, tem link, remetente desconhecido, enviada à noite), com um segredo novo: uma mensagem é spam quando diz “FREE” **e** o remetente é desconhecido. Pegue a hipótese preguiçosa \(h_U\), “remetente desconhecido é spam”. Ela erra nos desconhecidos que não disseram “FREE”: 4 das 16 mensagens. Se as 16 são igualmente prováveis, o risco verdadeiro dela é \(4/16 = 0.25\). Se essas quatro quase nunca chegam, digamos 5% das mensagens, somando todas, a mesma hipótese tem risco verdadeiro 0,05. Mesma regra, outras mensagens, outra nota.

::: fold O cenário numa página, com os dois riscos por extenso
- **Domínio** \(\mathcal X\), cujos elementos também se chamam **instâncias**. **Conjunto de rótulos** \(\mathcal Y = \{0, 1\}\).
- **Sequência de treino** \(S = ((x_1, y_1), \dots, (x_m, y_m))\). Muito texto chama de conjunto de treino ou de amostra. É uma sequência: um exemplo pode aparecer duas vezes, e há aprendiz que se importa com a ordem.
- **Hipótese** \(h: \mathcal X \to \mathcal Y\), também chamada de preditor ou classificador. \(A(S)\) é a que o aprendiz \(A\) devolve para \(S\).
- **Escondidos:** a distribuição \(\mathcal D\) sobre \(\mathcal X\) e a regra verdadeira \(f\), com \(y_i = f(x_i)\).

O risco verdadeiro é a massa que \(\mathcal D\) põe nas mensagens que \(h\) erra (massa é a fatia de probabilidade que cabe a cada mensagem):

\[ L_{(\mathcal D, f)}(h) = \mathbb P_{x \sim \mathcal D}\left[ h(x) \neq f(x) \right] = \mathcal D(\{ x : h(x) \neq f(x) \}). \]
Tip: O risco verdadeiro de um filtro é a chance de a próxima mensagem que chegar ser uma em que a resposta dele é diferente da certa.
Formal: É a probabilidade, sob \(\mathcal D\), do conjunto de mensagens em que \(h\) e \(f\) discordam.

O risco empírico é a fração das posições \(i\) em \([m] = \{1, \dots, m\}\) em que \(h\) erra:

\[ L_S(h) = \frac{\left| \{ i \in [m] : h(x_i) \neq y_i \} \right|}{m}. \]
Tip: O risco empírico é o número de exemplos rotulados que o filtro erra, dividido pelo total de exemplos.

Você leu as duas fórmulas peça por peça na lição 1. Aqui está o risco verdadeiro no mundinho, com o segredo novo e todas as mensagens igualmente prováveis. (No Python, os decimais levam ponto no lugar da vírgula.)

```python
from fractions import Fraction
X = [format(v, "04b") for v in range(16)]
D = {x: Fraction(1, 16) for x in X}
f = lambda x: x[0] == x[2] == "1"
h_U = lambda x: x[2] == "1"
wrong = [x for x in X if h_U(x) != f(x)]
print(wrong, sum(D[x] for x in wrong))
```

Ele imprime `['0010', '0011', '0110', '0111'] 1/4`. Tire massa de uma mensagem que `h_U` acerta e ponha em `D` numa que ela erra, e o risco muda. É por isso que um aprendiz que não enxerga `D` não tem como calcular o risco. Outros nomes que você vai encontrar: para o risco verdadeiro, erro de generalização, erro verdadeiro ou só risco; para o risco empírico, erro de treino ou erro empírico. O \(L\) vem de *loss*, perda.
:::

::: fold A notação toda, para quando fizer falta
Nada daqui é necessário para acompanhar a história. Volte aqui quando algum símbolo encrencar.

**Vetores e suas entradas.** Uma mensagem com trinta features é uma lista de trinta respostas, cada uma 0 ou 1: um vetor \(x \in \{0,1\}^{30}\). Leia \(\in\) como “pertence a”, \(\{0,1\}\) como o conjunto das duas respostas e o 30 como “uma lista com 30 delas”. A gente escreve um \(x\) simples, embora muito texto use negrito para vetores. A entrada \(j\) é \(x_j\), então \(x_1 = 1\) quer dizer que o assunto diz “FREE”. Numa sequência de mensagens \(x_1, \dots, x_m\), a feature \(j\) da mensagem \(i\) é \(x_{i,j}\).

**Coleções.** Letra maiúscula é conjunto, sequência ou matriz, e o contexto diz qual. As letras maiúsculas enfeitadas dão nome aos grandes conjuntos: \(\mathcal X\), \(\mathcal Y\) e o **domínio dos exemplos** \(\mathcal Z = \mathcal X \times \mathcal Y\), em que \(\times\) quer dizer “junte qualquer um destes com qualquer um daqueles”. No mundinho, são \(16 \times 2 = 32\) pares. Um exemplo \(z = (x, y)\) é um deles.

**Probabilidade e médias.** \(z \sim \mathcal D\) diz que \(z\) é sorteado de acordo com \(\mathcal D\). Para uma pergunta de sim ou não \(q\) sobre \(z\), \(\mathbb P_{z \sim \mathcal D}[q(z)] = \mathcal D(\{ z : q(z) = \text{verdadeiro} \})\): junte todo \(z\) que responde sim (os dois-pontos se leem “tal que”) e some a massa deles. Todas as massas juntas dão 1. Para um número \(g(z)\), a esperança \(\mathbb E_{z \sim \mathcal D}[g(z)]\) é a média de \(g(z)\) no longo prazo: cada valor pesado pela sua massa, e tudo somado. E \(S \sim \mathcal D^m\) quer dizer \(m\) sorteios independentes de \(\mathcal D\).

```python
from fractions import Fraction
X = [format(v, "04b") for v in range(16)]
D = {x: Fraction(1, 16) for x in X}
q = lambda z: z[0] == "1"
P = sum(D[z] for z in X if q(z))
E = sum(D[z] * z.count("1") for z in X)
print(P, E)
```

Ele imprime `1/2 2`: metade das mensagens diz “FREE”, e uma mensagem tem, em média, 2 features ligadas.

**Abreviações.** \([n]\) é a lista de posições \(\{1, \dots, n\}\). A indicadora \(\mathbb 1[\text{afirmação}]\) vale 1 quando a afirmação é verdadeira e 0 quando é falsa. E \(\log\) é sempre o logaritmo natural, “\(e\) elevado a quanto dá isto?”, com \(e \approx 2.718\).

**A função de perda** \(\ell : \mathcal H \times \mathcal Z \to \mathbb R_+\) dá nota a uma hipótese em um exemplo: entra o par, sai um número que é 0 ou mais (\(\mathbb R_+\) são os reais não negativos). Para spam ou ok, é um ponto por erro, \(\ell(h, (x, y)) = \mathbb 1[h(x) \neq y]\), e o risco empírico é a média disso em \(S\). Na próxima lição a perda pode ser outra coisa, como uma distância ao quadrado.

```python
import math
one = lambda s: 1 if s else 0
h_F = lambda x: one(x[0] == "1")
loss = lambda h, z: one(h(z[0]) != z[1])
print(list(range(1, 5)))
print(loss(h_F, ("1100", 0)), loss(h_F, ("1010", 1)))
print(round(math.log(465), 2), round(math.exp(6.14), 1))
```

Ele imprime `[1, 2, 3, 4]`, depois `1 0` e depois `6.14 464.1`. Aqui \(h_F\) é “FREE quer dizer spam”: ela leva 1 ponto em 1100 rotulada ok e 0 em 1010 rotulada spam.

**Normas** dizem o tamanho de um vetor, e tem mais de um jeito válido de medir.

- \(\|x\| = \sqrt{\sum_j x_j^2}\): o comprimento em linha reta (eleve cada entrada ao quadrado, some para todo \(j\), tire a raiz).
- \(\|x\|_1 = \sum_j |x_j|\): os tamanhos das entradas, somados.
- \(\|x\|_\infty = \max_j |x_j|\): só a maior.
- \(\|x\|_0\): quantas entradas não são zero.

```python
x = [1, 1, 0, 1]
print(round(sum(v * v for v in x) ** 0.5, 4))
print(sum(abs(v) for v in x), max(abs(v) for v in x))
print(sum(v != 0 for v in x))
```

Ele imprime `1.7321`, depois `3 1` e depois `3`. As normas passam a importar quando as mensagens virarem vetores de números reais.

**Ordens de crescimento**, as que você conhece de algoritmos. Para \(f, g : \mathbb R \to \mathbb R_+\):

- \(f = O(g)\) se existem \(x_0 \ge 0\) e \(\alpha > 0\) com \(f(x) \le \alpha g(x)\) para todo \(x > x_0\): de um ponto em diante, \(f\) fica abaixo de \(g\) esticada por \(\alpha\).
- \(f = \Omega(g)\) é a mesma coisa com \(\ge\).
- \(f = o(g)\) se para todo \(\alpha > 0\) existe um \(x_0\) a partir do qual \(f(x) \le \alpha g(x)\), e \(\omega\) é a mesma coisa com \(\ge\).
- \(f = \Theta(g)\) quer dizer \(f = O(g)\) e \(g = O(f)\).
- \(f = \tilde O(g)\) quer dizer \(f = O(g \log^k g)\) para algum \(k \in \mathbb N\): um O grande que pode esconder fatores logarítmicos.

Um aprendiz que faz \(465m + 10\) avaliações é \(O(m)\), com \(\alpha = 466\) e \(x_0 = 10\).

```python
f = lambda m: 465 * m + 10
g = lambda m: m
alpha, m0 = 466, 10
print(all(f(m) <= alpha * g(m) for m in range(m0 + 1, 10**5)))
print([round(f(m) / g(m), 2) for m in (10, 100, 1000, 10**4)])
```

Ele imprime `True` e depois `[466.0, 465.1, 465.01, 465.0]`.

**Ínfimo e supremo.** Os números \(1/2, 1/4, 1/8, \dots\) não têm um menor de todos, mas dá para ver que têm um piso, o 0. O maior número que é menor ou igual a todos eles é o ínfimo, \(\inf\). O menor que é maior ou igual a todos é o supremo, \(\sup\). Quando existe um mínimo, ele é o ínfimo. A gente vai escrever \(\min\) e \(\max\) mesmo onde um matemático faria questão de \(\inf\) e \(\sup\), então olhe duas vezes quando um “mínimo” parecer suspeito.
:::

## O aprendiz que fica com o melhor

O aprendiz não enxerga o risco verdadeiro, só os erros em \(S\), então o plano óbvio é testar hipóteses, contar erros, ficar com a melhor. Esse plano tem um nome sério, **minimização do risco empírico**, ou **ERM** (de *empirical risk minimization*), e você vai topar com ele em quase toda lição daqui em diante.

Vamos rodar na mão. O segredo dos spammers é “FREE e remetente desconhecido”, então uma feature só não dá conta de dizer isso. Você dá ao aprendiz uma classe maior, \(\mathcal H_{\le 2}\): as quatro hipóteses de uma feature, \(h_j\), mais os seis pares \(h_{jk}(x) = x_j \wedge x_k\). O \(\wedge\) quer dizer “e”: \(h_{FU}\) diz spam em 1010, em que F e U estão ligados, e ok em 1100, em que o U está desligado. São dez hipóteses, e a verdade, \(h_{FU}\), é uma delas. Aí os usuários rotulam oito mensagens.

| i | mensagem FLUN | rótulo |
|---|---|---|
| 1 | 0001 | ok |
| 2 | 1010 | spam |
| 3 | 1111 | spam |
| 4 | 1100 | ok |
| 5 | 1000 | ok |
| 6 | 1001 | ok |
| 7 | 0101 | ok |
| 8 | 1110 | spam |

::: pencil
Agora dê você a nota de uma hipótese. \(h_F\) diz spam sempre que F está ligado. Quais das oito ela erra, e quanto dá \(L_S(h_F)\)?

:::: answer
Os exemplos 4, 5 e 6 (1100, 1000 e 1001): têm “FREE”, mas o remetente é conhecido, então os usuários deixaram passar. Dá \(L_S(h_F) = 3/8\).
::::
:::

Dê nota às dez desse jeito e duas gabaritam, com \(L_S = 0\): a verdade, \(h_{FU}\), e a nossa velha conhecida \(h_U\). O ERM devolve uma das vencedoras, qualquer uma delas.

Olha isso em fórmula, com o Python do lado. (No Python, os decimais levam ponto no lugar da vírgula.)

::: formula
\[ \part{out}{\mathrm{ERM}_{\part{cls}{\mathcal H}}(S)} \part{any}{{} \in {}} \part{argmin}{\operatorname*{argmin}_{h \in \mathcal H}} \, \part{risk}{L_S(h)}. \]

```python
S = [("0001", 0), ("1010", 1), ("1111", 1), ("1100", 0),
     ("1000", 0), ("1001", 0), ("0101", 0), ("1110", 1)]
<<cls|H = "F L U N FL FU FN LU LN UN".split()>>

def h(name, x):
    return int(all(x["FLUN".index(c)] == "1" for c in name))

def L_S(name):
    return <<risk|sum(h(name, x) != y for x, y in S) / len(S)>>

<<out|best>> = <<argmin|[n for n in H
        if L_S(n) == min(map(L_S, H))]>>
<<any|print(best)>>
```

```text
['U', 'FU']
```

- risk: O risco empírico de uma hipótese: a fração de erros dela em \(S\).
  Here: \(h_F\) fica com 3/8, e \(h_U\) com 0.
- cls: A classe \(\mathcal H\) é a lista das hipóteses que podem entrar na disputa, escrita antes de chegar qualquer rótulo.
  Here: quatro sozinhas e seis pares.
- argmin: Leia \(\operatorname{argmin}\) como “os argumentos que minimizam”. Ele não devolve a menor nota, e sim **todas as hipóteses que chegam nela**.
  Here: `['U', 'FU']`.
- any: O \(\in\) diz que o ERM devolve algum membro desse conjunto, e ninguém diz qual. O programa dá o conjunto inteiro.
  Here: qualquer uma das duas.
- out: O ERM sobre \(\mathcal H\), rodando em \(S\).
  Here: você recebe \(h_U\) ou \(h_{FU}\).
- all: O ERM sobre \(\mathcal H\) devolve uma das hipóteses de \(\mathcal H\) com o menor número de erros no treino.
  Here: a verdade ou uma superstição, e nada em \(S\) diz qual é qual.
:::

Se ele devolver \(h_U\), o risco verdadeiro é 0,25 com mensagens igualmente prováveis. Por que os exemplos não separaram as duas? Porque todo remetente desconhecido em \(S\) por acaso também dizia “FREE”.

Então guarde isto: pode haver **várias** vencedoras, e uma promessa sobre o ERM tem que valer para cada uma delas, e não só para a sortuda.

::: fold As dez hipóteses, com nota
| hipótese | erra nos exemplos | \(L_S(h)\) | risco verdadeiro, \(\mathcal D\) uniforme |
|---|---|---|---|
| \(h_F\) | 4, 5, 6 | 3/8 | 4/16 |
| \(h_L\) | 2, 4, 7 | 3/8 | 8/16 |
| \(h_U\) | nenhum | 0 | 4/16 |
| \(h_N\) | 1, 2, 6, 7, 8 | 5/8 | 8/16 |
| \(h_{FL}\) | 2, 4 | 2/8 | 4/16 |
| \(h_{FU}\) | nenhum | 0 | 0 |
| \(h_{FN}\) | 2, 6, 8 | 3/8 | 4/16 |
| \(h_{LU}\) | 2 | 1/8 | 4/16 |
| \(h_{LN}\) | 2, 7, 8 | 3/8 | 6/16 |
| \(h_{UN}\) | 2, 8 | 2/8 | 4/16 |

A última coluna o aprendiz não vê. Você só consegue preencher porque foi você que montou este mundo.
:::

## Perfeito e inútil

“Fique com quem erra menos” parece difícil de contestar. Agora deixe essa ideia escolher entre **todas** as hipóteses possíveis.

O memorizador da lição 1 está lá no meio: repete o rótulo de qualquer mensagem que já viu e diz ok para todo o resto. Ele nunca erra nada em \(S\), e menos que zero não existe, então o ERM tem todo o direito de devolver justo ele.

Veja quanto isso custa na sala de correio. Trinta features, todas as mensagens igualmente prováveis, spam é “FREE” com remetente desconhecido, ou seja, um quarto das mensagens. Depois de 300 rótulos, o memorizador viu no máximo 0,00003% de todas as mensagens, então erra em quase todo o spam. O risco verdadeiro do memorizador é de pelo menos 0,2499997: um fio de cabelo abaixo do 0,25 que você teria aceitando tudo.

Uma hipótese que se sai muito bem na sequência de treino e mal no mundo está fazendo **overfitting**. A busca não teve defeito nenhum, ela fez exatamente o que você pediu.

O remédio você já conhece: escolha a classe de hipóteses **antes** de ver qualquer dado e deixe o ERM procurar só lá dentro. Essa escolha é o seu viés indutivo, aquilo que o rato da lição 1 já trazia de nascença. A questão em aberto é quais classes são seguras. Uma pequena protege você das coincidências, mas pode deixar a verdade de fora; uma grande tem mais chance de conter a verdade e traz junto uma multidão de impostores.

::: fold Uma memória perfeita que é exatamente uma moeda
Descreva uma mensagem com dois números reais de 0 a 1, em vez de bits de sim ou não: a fração das letras que são maiúsculas e a fração das palavras que são links. Digamos que todo ponto desse quadrado é igualmente provável, e que spam é “mais da metade em maiúsculas”. Então metade de todas as mensagens é spam.

[[diagram:overfit]]

O memorizador diz spam nos pontos de spam que já viu, que são em quantidade finita. Um conjunto finito de pontos tem área zero, então uma mensagem nova cai em cima de um deles com probabilidade zero. Em praticamente todas as mensagens o memorizador diz ok: \(L_S(h_S) = 0\) e \(L_{\mathcal D}(h_S) = 1/2\). Aqui \(h_S\) quer dizer “a hipótese montada a partir de \(S\)”: ela devolve \(y_i\) se \(x = x_i\) para algum \(i\) em \([m]\), e 0 caso contrário.

```python
import random
r = random.Random(0)
f = lambda x: int(x[0] > 0.5)
draw = lambda: (r.random(), r.random())
S = {x: f(x) for x in (draw() for _ in range(1000))}
h_S = lambda x: S.get(x, 0)
print(sum(h_S(x) != y for x, y in S.items()) / len(S))
test = [draw() for _ in range(100000)]
print(sum(h_S(x) != f(x) for x in test) / len(test))
```

Ele imprime `0.0` e depois `0.49968`: nenhum erro nos exemplos, cara ou coroa em todo o resto. Uma classe com todas as hipóteses do tipo “é spam nesta lista finita de pontos” é grande demais para o ERM ser seguro.
:::

## Um impostor contra os seus rótulos

Então em que classes dá para confiar? Antes de pensar na classe, comece com **uma** hipótese ruim e veja como ela tenta sobreviver.

É a \(h_U\) de novo, que erra um quarto das mensagens igualmente prováveis. Ela só continua no páreo enquanto todo rótulo, por sorte, concordar com ela.

::: guess
Os usuários rotulam 10 mensagens ao acaso. Qual é a chance de a \(h_U\) acertar as dez e continuar de pé?

- Quase zero: Ela só erra uma vez em quatro. Sobra bastante espaço para dar sorte.
+ Cerca de 6%: Isso. É pouco, mas não dá para ignorar: se você treinar um filtro por semana, ela passa em mais ou menos uma semana a cada dezoito.
- Cerca de 25%: Essa é a chance de um rótulo pegar o impostor. Você tem dez.
- Cerca de 75%: Essa é a chance de ela passar por um rótulo só. Ela tem que fazer isso dez vezes seguidas.

---

Um rótulo deixa a \(h_U\) passar com chance \(1 - 0.25 = 0.75\). As mensagens são sorteadas de forma independente, então dez seguidas é multiplicar dez vezes:

\[ 0.75^{10} \approx 0.056. \]
Tip: A regra tem que passar por dez rótulos independentes, cada um com 75% de chance, e tudo isso junto acontece cerca de 6 vezes em 100.
:::

Não precisa acreditar na conta. Sorteie 200.000 sequências de treino de dez mensagens cada e conte quantas vezes a \(h_U\) sai ilesa:

```python
import random
r = random.Random(1)
X = [format(v, "04b") for v in range(16)]
f = lambda x: x[0] == x[2] == "1"
h_U = lambda x: x[2] == "1"
runs = 200000
hits = 0
for _ in range(runs):
    S = r.choices(X, k=10)
    hits += all(h_U(x) == f(x)
                for x in S)
print(round(hits / runs, 4),
      round(0.75 ** 10, 4))
```

Ele imprime `0.0558 0.0563`. Aí está o seu 0,75, dez vezes, e não tem nada mais chique que isso por baixo do teorema de hoje.

::: pencil
Quantos rótulos até a chance de a \(h_U\) sobreviver cair abaixo de 1%?

:::: answer
Você precisa de \(0.75^m \le 0.01\). Com \(m = 16\) ainda passa por um triz (0,01002). Com \(m = 17\), dá 0,0075. São 17 rótulos.
::::
:::

## Duas premissas, dois números

Antes de escrever qualquer coisa para a chefe, você tem que dizer o que está supondo. São duas coisas.

**Primeira: a classe consegue acertar.** No mundinho, \(\mathcal H_{\le 2}\) contém a verdade. A classe de uma feature não contém: com mensagens igualmente prováveis, a melhor dela ainda tem risco verdadeiro 0,25.

**Definição (a premissa de realizabilidade).** Existe \(h^\star \in \mathcal H\) com \(L_{(\mathcal D, f)}(h^\star) = 0\).

A estrela só marca “a boa”. Essa premissa traz uma consequência que vem a calhar. Como \(h^\star\) só erra num conjunto de probabilidade zero, e cada uma das suas \(m\) mensagens é sorteada de \(\mathcal D\), a chance de alguma delas cair ali é no máximo \(m \times 0 = 0\). Então, com probabilidade 1, \(h^\star\) não erra nada em \(S\). O menor risco empírico da classe é, portanto, 0, e **toda** hipótese que o ERM possa devolver tem \(L_S(h_S) = 0\). Daqui em diante, \(h_S\) é a hipótese que o ERM devolver, seja qual for, e a gente para de repetir “com probabilidade 1”.

**Segunda: os exemplos são sorteios honestos.** Se os usuários só rotulassem mensagens de amigos, \(S\) não diria nada sobre spam.

**Definição (a premissa i.i.d.).** As mensagens são **independentes e identicamente distribuídas**: cada \(x_i\) sai de um sorteio novo de \(\mathcal D\), sem depender das outras, e depois é rotulada por \(f\). Escrevemos \(S \sim \mathcal D^m\).

Independente quer dizer que as chances se multiplicam. No mundinho, sortear 1010 duas vezes seguidas tem chance \(1/16 \times 1/16 = 1/256\). Ou seja, \(\mathcal D^m\) não é um número elevado a uma potência: ele dá a chance de uma lista inteira de \(m\) mensagens, o produto das chances de cada uma.

Agora a parte desconfortável. \(S\) é aleatória, então \(h_S\) também é, e não tem truque que garanta que vai sair uma boa. Imagine uma semana em que 90% das mensagens são spam, e as únicas duas que os usuários se dão ao trabalho de rotular são das boas. “Nunca é spam” casa perfeitamente com as duas, vai para produção e deixa passar nove spams em cada dez mensagens. A chance de uma semana assim é \(0.1^2 = 0.01\), que é pequena, mas não é zero.

Por isso uma promessa honesta precisa de dois números, e são eles que você leva para a chefe.

- O **parâmetro de acurácia** \(\varepsilon\): quanto você pode errar. Se \(L_{(\mathcal D, f)}(h_S) \le \varepsilon\), a hipótese está aproximadamente correta. Acima de \(\varepsilon\), o aprendiz falhou.
- O **parâmetro de confiança** \(1 - \delta\): com que frequência a promessa vale. Aqui, \(\delta\) é o teto da chance de sortear uma sequência de treino que leve ao fracasso.

A frase que você quer assinar é esta: **com probabilidade de pelo menos \(1 - \delta\) no sorteio de \(S\), o risco verdadeiro de \(h_S\) é no máximo \(\varepsilon\).** “Errar no máximo 5%” é \(\varepsilon = 0.05\). Você oferece \(\delta = 0.01\), e a chefe, que queria “sempre”, aceita resmungando.

## Que sequências de treino enganam você?

Vou contar uma chata: você já caiu nessa. As suas próprias oito mensagens, daquela tabela lá em cima, deixaram a \(h_U\) passar direto, errando um quarto das mensagens e sorrindo. Que outras listas fariam isso com você? Imagine cada lista possível de \(m\) mensagens como um ponto.

[[diagram:misleading]]

Agora dê nome ao que está vendo. Uma **hipótese ruim** é uma com risco verdadeiro acima de \(\varepsilon\), e \(\mathcal H_B\) é o conjunto de todas as ruins da sua classe (B de *bad*). Cada oval guarda as listas em que uma hipótese ruim não erra nada. Uma lista que cai em pelo menos um oval é **enganosa**, e \(M\) são todos os ovais juntos.

Uma lista fora de todos os ovais é segura: nenhuma hipótese ruim sobrevive a ela, então o ERM não tem como entregar nada ruim. E sobre aquelas mensagens raras: uma hipótese que sobrevive só porque os erros dela quase nunca chegam não é ruim. Pode colocar em produção, que a promessa continua valendo.

::: fold \(M\) como fórmula e como código
Os rótulos são dados por \(f\), então só as mensagens são aleatórias. A gente escreve \(S|_x = (x_1, \dots, x_m)\), que é \(S\) com os rótulos arrancados. As hipóteses ruins são \(\mathcal H_B = \{ h \in \mathcal H : L_{(\mathcal D, f)}(h) > \varepsilon \}\).

::: formula
\[ \part{m}{M} = \{ \part{tuple}{S|_x} : \part{exists}{\exists h \in \part{bad}{\mathcal H_B}}, \ \part{fits}{L_S(h) = 0} \}. \]

```python
X = [format(v, "04b") for v in range(16)]
f = lambda x: x[0] == x[2] == "1"
H = "F L U N FL FU FN LU LN UN".split()

def h(name, x):
    return all(x["FLUN".index(c)] == "1" for c in name)

def risk(name):
    return sum(h(name, x) != f(x) for x in X) / 16

<<bad|H_B = [n for n in H if risk(n) > 0.2]>>
<<tuple|S_x = ["0001", "1010", "1111", "1100",
       "1000", "1001", "0101", "1110"]>>

def fits(n):
    return <<fits|all(h(n, x) == f(x) for x in S_x)>>

<<m|in_M>> = <<exists|any(fits(n) for n in H_B)>>
print(len(H_B), in_M, [n for n in H_B if fits(n)])
```

```text
9 True ['U']
```

- bad: As hipóteses ruins com \(\varepsilon = 0.2\).
  Here: todas as nove erradas, já que cada uma tem risco verdadeiro de 0,25 ou mais.
- tuple: Uma lista possível de mensagens, sem os rótulos.
  Here: as oito mensagens que os usuários rotularam.
- fits: “Este \(h\) não erra nada em \(S\).” O código compara com \(f\), mensagem por mensagem.
  Here: vale para \(h_U\).
- exists: \(\exists\) se lê “existe pelo menos um”. Basta uma ruim sobreviver.
  Here: o `any` encontra \(h_U\).
- m: \(M\) junta toda lista de mensagens que passa nesse teste.
  Here: as nossas oito mensagens estão nele.
- all: \(M\) é o conjunto das listas de mensagens em que pelo menos uma hipótese ruim não erra nada.
  Here: pergunte sobre a sua lista e a resposta é sim ou não.
:::
:::

E qual é o tamanho de \(M\)? Vamos ver. O laboratório tem as trinta features, com todas as mensagens igualmente prováveis. Você escolhe \(m\), e o laboratório sorteia mil sequências de treino de cada vez e conta as enganosas.

[[lab]]

## Somando os ovais

Agora diminua \(m\) para 15 e compare as duas últimas barras. As contagens dos três grupos somam cerca de 550, mas só cerca de 430 sequências são enganosas. Uma sequência que cai em dois grupos foi contada duas vezes, e somando oval por oval a conta fica ainda mais inchada. Esse desleixo vai ser muito útil.

O tamanho exato de \(M\) depende de como os ovais se sobrepõem, o que é uma bagunça. Já um **teto** é fácil: some o tamanho dos ovais. A sobreposição só faz a soma ficar grande demais, nunca pequena demais. É a cota da união (*union bound*) da lição 1, e cota é o nome matemático do teto: se uma coisa tem chance 0,3 e outra 0,2, a chance de pelo menos uma acontecer é no máximo 0,5.

No mundinho, com \(\varepsilon = 0.2\) e \(m = 20\), são nove ovais. A chance real de uma sequência enganosa é 0,0184. A soma das chances dos nove ovais é 0,0191. Pertinho, e você não precisou calcular uma sobreposição sequer.

Agora deixe a conta mais grosseira ainda, para ela funcionar quando você não sabe nada sobre \(\mathcal D\). Mantenha as duas premissas lá de cima: a verdade está na classe, e os rótulos são sorteios honestos. Cada hipótese ruim erra uma fração das vezes maior que \(\varepsilon\), então passa por um rótulo com chance menor que \(1 - \varepsilon\), e por \(m\) rótulos com chance menor que \((1 - \varepsilon)^m\). Isso é no máximo \(e^{-\varepsilon m}\), que é bem mais fácil de resolver para \(m\). E você não sabe quantas hipóteses são ruins, mas não podem ser mais que \(|\mathcal H|\), o tamanho da classe. Juntando tudo:

::: formula
\[ \part{fail}{\mathcal D^m(\{ S|_x : L_{(\mathcal D, f)}(h_S) > \varepsilon \})} \part{le}{{} \le {}} \part{size}{|\mathcal H|} \, \part{one}{e^{-\varepsilon m}}. \]

```python
import math

H_size = 10
eps, m = 0.2, 20
one = <<one|math.exp(-eps * m)>>
ceiling = <<size|H_size>> * one
print(round(one, 4), round(ceiling, 4))
```

```text
0.0183 0.1832
```

- one: Um teto para a chance de **uma** hipótese ruim sobreviver aos \(m\) rótulos. Esse teto encolhe exponencialmente.
  Here: \(e^{-4} = 0.0183\).
- size: Um teto desses para cada hipótese da classe, todos somados. Conta as boas também, o que só aumenta o total.
  Here: dez deles, 0,1832.
- fail (no code): A chance de sortear uma lista de \(m\) mensagens que leve o ERM a uma hipótese com risco verdadeiro acima de \(\varepsilon\). O programa não calcula essa chance, só o teto dela.
  Here: o valor real é no máximo 0,0184.
- le (no code): “No máximo”. Cada atalho do caminho só podia empurrar o número para cima.
  Here: 0,0184 contra 0,1832, generoso demais: dez vezes o valor real.
- all: A chance de falhar é no máximo o tamanho da classe vezes um fator que cai exponencialmente com o número de rótulos.
  Here: no máximo 0,1832, cerca de 18%.
:::

É muito generoso, mas olhe o que esse teto **não** menciona: nem \(\mathcal D\), nem \(f\), nem qual das vencedoras o ERM pegou. Dá para calcular na sexta sabendo só a sua classe, o seu \(m\) e o seu \(\varepsilon\). O que não dá para calcular é se a verdade está na classe. Essa você vai ter que justificar.

## O teorema

A chefe não quer um teto para a chance de fracasso, ela quer saber por quantos rótulos vai pagar. Então vire a conta do avesso: peça que o teto seja no máximo \(\delta\) e resolva para \(m\).

**Teorema (a garantia da classe finita).** Pegue uma classe finita \(\mathcal H\), o erro que você topa aceitar, \(\varepsilon > 0\), e a chance de fracasso que você topa correr, \(\delta \in (0, 1)\). Rotule qualquer número inteiro \(m \ge \log(|\mathcal H| / \delta) / \varepsilon\) de mensagens, sorteadas i.i.d. Então, sejam quais forem \(f\) e \(\mathcal D\), desde que algum membro de \(\mathcal H\) tenha risco verdadeiro 0: com probabilidade de pelo menos \(1 - \delta\) no sorteio de \(S\), nenhuma hipótese que o ERM possa devolver tem risco verdadeiro acima de \(\varepsilon\).

Em palavras: **se a verdade está na sua classe finita e os rótulos são sorteios honestos, rótulos suficientes fazem o ERM acertar: provavelmente, e aproximadamente.** O “provavelmente” é o \(1 - \delta\), o “aproximadamente” é o \(\varepsilon\). A próxima lição transforma essa expressão numa definição.

::: formula
\[ \part{m}{m} \part{ge}{{} \ge {}} \frac{\part{log}{\log(\part{ratio}{\part{size}{|\mathcal H|} / \part{delta}{\delta}})}}{\part{eps}{\varepsilon}}. \]

```python
import math

H_size = <<size|10>>
delta = <<delta|0.01>>
eps = <<eps|0.2>>
ratio = <<ratio|H_size / delta>>
need = <<log|math.log(ratio)>> / eps
m = <<m|math.ceil(need)>>
print(round(need, 2), m)
```

```text
34.54 35
```

- size: Quantas hipóteses a classe tem.
  Here: as 10 de \(\mathcal H_{\le 2}\) no mundinho.
- delta: A chance de fracasso que você aceita, estritamente entre 0 e 1.
  Here: 0,01.
- ratio: Cresce quando a classe cresce e quando você exige mais confiança.
  Here: \(10 / 0.01 = 1000\).
- log: O logaritmo natural espreme uma razão enorme num número pequeno.
  Here: \(\log 1000 \approx 6.91\).
- eps: O erro que você aceita. Como ele fica embaixo da fração, uma meta mais rígida sai mais cara.
  Here: \(6.91 / 0.2 = 34.54\).
- ge (no code): **Pelo menos** esse tanto. É o bastante, e nada diz que com menos ia falhar.
  Here: 34,54 ou mais.
- m: Rótulo vem inteiro, então arredonde para cima.
  Here: 35.
- all: Essa quantidade de rótulos basta: o logaritmo do tamanho da classe sobre a chance de fracasso, dividido pelo erro que você tolera.
  Here: 35 rótulos compram uma promessa de 99% de no máximo 20% de erro.
:::

Você acabou de provar quase tudo isso. O truque, em três frases: só dá para fracassar numa sequência enganosa; uma sequência só é enganosa se um dos ovais a pegar; e cada oval tem probabilidade de no máximo \(e^{-\varepsilon m}\), porque cada um dos \(m\) rótulos independentes deixa uma hipótese ruim passar com chance de no máximo \(1 - \varepsilon\). Some, exija no máximo \(\delta\), tire o logaritmo.

::: pencil
A chefe está esperando. São trinta features, e digamos que a regra dos spammers usa uma ou duas delas: 465 hipóteses. Ela quer no máximo 5% de erro, e você ofereceu 99% de confiança. Que número de rótulos você entrega a ela?

:::: answer
\(\log(465 / 0.01) / 0.05 = \log(46{,}500) / 0.05 \approx 214.9\), ou seja, **215 rótulos**. Algumas centenas, como no orçamento. Pode comemorar.
::::
:::

::: cauliflower
As versões completas estão logo abaixo, nas caixas que abrem. Você já viu todas as ideias, então elas podem esperar se a vontade é ir para o laboratório.
:::

::: fold A prova completa, em oito passos
*Prova.* Fixe \(f\), \(\mathcal D\), \(\varepsilon\) e \(m\), e suponha a realizabilidade e sorteios i.i.d. Primeiro vamos mostrar que \(\mathcal D^m(\{ S|_x : L_{(\mathcal D, f)}(h_S) > \varepsilon \}) \le |\mathcal H| e^{-\varepsilon m}\).

::: steps
**Todo fracasso acontece numa sequência enganosa.** Vamos chamar de fracasso a lista de mensagens em que pelo menos uma hipótese que o ERM poderia devolver tem risco verdadeiro acima de \(\varepsilon\), e tome essa como \(h_S\). Então \(h_S \in \mathcal H_B\), e a realizabilidade dá \(L_S(h_S) = 0\). Logo \(S|_x \in M\), o que mostra que \(\{ S|_x : L_{(\mathcal D, f)}(h_S) > \varepsilon \} \subseteq M\). (\(\subseteq\) se lê “está contido em”.) Então a probabilidade de fracasso é no máximo \(\mathcal D^m(M)\).
Why: um conjunto não pode ter mais probabilidade que outro que o contém. E \(M\) nem quer saber qual das vencedoras era a ruim, então todas ficam cobertas de uma vez.

**Separe \(M\) por hipótese.** \(M = \bigcup_{h \in \mathcal H_B} \{ S|_x : L_S(h) = 0 \}\), um conjunto para cada oval.
Why: uma lista é enganosa exatamente quando pelo menos uma hipótese ruim sobrevive a ela. O símbolo grandão é o \(\cup\), “união”, feita com toda \(h\) ruim.

**Cota da união.** \(\mathcal D^m(M) \le \sum_{h \in \mathcal H_B} \mathcal D^m(\{ S|_x : L_S(h) = 0 \})\).
Why: é o lema do próximo bloco, usado uma vez para cada conjunto a mais.

**Uma hipótese, usando a independência.** Fixe \(h \in \mathcal H_B\). Então \(\mathcal D^m(\{ S|_x : L_S(h) = 0 \}) = \mathcal D^m(\{ S|_x : \forall i, \ h(x_i) = f(x_i) \}) = \prod_{i=1}^m \mathcal D(\{ x_i : h(x_i) = f(x_i) \})\). (\(\forall i\) se lê “para todo \(i\)”, e \(\prod\) multiplica um fator para cada \(i\).)
Why: os sorteios são independentes, então as chances dos \(m\) acertos se multiplicam. É aqui que o i.i.d. mostra serviço.

**Cada fator é pequeno porque \(h\) é ruim.** \(\mathcal D(\{ x : h(x) = f(x) \}) = 1 - L_{(\mathcal D, f)}(h) \le 1 - \varepsilon\).
Why: acertar é o contrário de errar, e ser ruim é errar com probabilidade acima de \(\varepsilon\). Então o produto é no máximo \((1 - \varepsilon)^m\).

**Troque a potência por uma exponencial.** \((1 - \varepsilon)^m \le (e^{-\varepsilon})^m = e^{-\varepsilon m}\).
Why: \(1 - \varepsilon \le e^{-\varepsilon}\) (próximo bloco). Elevar à potência \(m\) mantém a ordem porque os dois lados não são negativos: se \(\mathcal H_B\) tem algum membro, \(\varepsilon < L_{(\mathcal D, f)}(h) \le 1\), e então \(1 - \varepsilon > 0\). Se \(\varepsilon \ge 1\), não existe hipótese ruim e nada pode falhar.

**Some tudo.** A probabilidade de fracasso é no máximo \(|\mathcal H_B| e^{-\varepsilon m} \le |\mathcal H| e^{-\varepsilon m}\).
Why: cada uma das \(|\mathcal H_B|\) parcelas é no máximo \(e^{-\varepsilon m}\), e \(\mathcal H_B \subseteq \mathcal H\). Não dá para saber o \(|\mathcal H_B|\), que depende de \(\mathcal D\).

**Resolva para \(m\).** \(|\mathcal H| e^{-\varepsilon m} \le \delta \iff \log|\mathcal H| - \varepsilon m \le \log \delta \iff m \ge \dfrac{\log(|\mathcal H| / \delta)}{\varepsilon}\).
Why: tirar o logaritmo mantém a ordem, o log de um produto é a soma dos logs, \(\log e^t = t\), e \(\log a - \log b = \log(a / b)\). (\(\iff\) se lê “exatamente quando”.)
:::

Então, quando \(m\) cumpre a condição, o fracasso tem probabilidade de no máximo \(\delta\), e com probabilidade de pelo menos \(1 - \delta\) vale \(L_{(\mathcal D, f)}(h_S) \le \varepsilon\). \(\blacksquare\)

Com as 465 hipóteses da sala de correio, \(\varepsilon = 0.05\) e \(\delta = 0.01\), o passo 8 fica \(6.14 - 0.05m \le -4.61\), ou seja, \(m \ge 214.9\):

```python
import math
H, eps, delta = 465, 0.05, 0.01
m = math.ceil(math.log(H / delta) / eps)
bound = lambda m: H * math.exp(-eps * m)
print(m, bound(m) <= delta, bound(m - 1) <= delta)
```

Ele imprime `215 True False`: em 215 a cota já desceu até \(\delta\), e em 214 ainda não.
:::

::: fold As duas contas que a gente pegou emprestado, agora com prova
**A cota da união.** Para dois conjuntos \(A, B\) quaisquer e uma distribuição \(\mathcal D\) qualquer: \(\mathcal D(A \cup B) \le \mathcal D(A) + \mathcal D(B)\).

*Prova.* Chame de \(B \setminus A\) a parte de \(B\) que fica fora de \(A\). Então \(A \cup B\) se divide em \(A\) e \(B \setminus A\), que não se sobrepõem, e por isso \(\mathcal D(A \cup B) = \mathcal D(A) + \mathcal D(B \setminus A)\). E \(\mathcal D(B \setminus A) \le \mathcal D(B)\), porque \(B \setminus A\) está dentro de \(B\). \(\square\)

Para \(k\) conjuntos, vá descascando um de cada vez: \(\mathcal D(A_1 \cup \dots \cup A_k) \le \mathcal D(A_1 \cup \dots \cup A_{k-1}) + \mathcal D(A_k)\), e assim por diante até sobrar um.

Aqui vão dois ovais de verdade, para sequências de 5 mensagens: \(A\), onde a \(h_U\) sobrevive, e \(B\), onde sobrevive a \(h_F\).

```python
import random
r = random.Random(2)
X = [format(v, "04b") for v in range(16)]
f = lambda x: x[0] == x[2] == "1"
h_U = lambda x: x[2] == "1"
h_F = lambda x: x[0] == "1"
m, runs = 5, 200000
A = B = AorB = 0
for _ in range(runs):
    S = r.choices(X, k=m)
    a = all(h_U(x) == f(x) for x in S)
    b = all(h_F(x) == f(x) for x in S)
    A, B, AorB = A + a, B + b, AorB + (a or b)
print(round(AorB / runs, 4), round((A + B) / runs, 4))
```

Ele imprime `0.4439 0.475`. Os valores exatos são 0,4434 e 0,4746, e a diferença, 0,0313, é a sobreposição \(\mathcal D^m(A \cap B) = 0.5^5\) (\(\cap\) fica com o que está nos dois), que a soma conta duas vezes.

**A exponencial.** Para todo \(\varepsilon\) real: \(1 - \varepsilon \le e^{-\varepsilon}\).

*Prova.* Seja \(g(a) = e^{-a} - (1 - a)\), a folga entre os dois lados. Então \(g(0) = 0\), e a inclinação é \(g'(a) = 1 - e^{-a}\): negativa para \(a < 0\), positiva para \(a > 0\). Ou seja, \(g\) desce até o 0, sobe depois dele e nunca fica abaixo de \(g(0) = 0\). \(\square\)

[[diagram:tangent]]

```python
import math
for eps in [-0.5, 0, 0.05, 0.2, 0.5, 1, 2]:
    assert 1 - eps <= math.exp(-eps)
    print(eps, round(1 - eps, 4), round(math.exp(-eps), 4))
```

Com \(\varepsilon = 0.05\) ele imprime `0.95` contra `0.9512`, e, com 0,5 no lugar, `0.5` contra `0.6065`.
:::

::: fold Para onde vai a folga, atalho por atalho
O teto foi generoso. Quanto, em cada atalho? No mundinho dá para calcular tudo exatamente: \(\mathcal D\) uniforme, verdade \(h_{FU}\), \(|\mathcal H| = 10\), \(\varepsilon = 0.2\) e nove hipóteses ruins (seis com risco verdadeiro 0,25, uma com 0,375, duas com 0,5). Leia uma linha da esquerda para a direita e veja o número inchar.

| \(m\) | \(\mathcal D^m(M)\) exato | \(\sum_{\mathcal H_B} (1 - L_{\mathcal D}(h))^m\) | \(\lvert\mathcal H_B\rvert (1 - \varepsilon)^m\) | \(\lvert\mathcal H_B\rvert e^{-\varepsilon m}\) | \(\lvert\mathcal H\rvert e^{-\varepsilon m}\) |
|---|---|---|---|---|---|
| 5 | 0,7514 | 1,5817 | 2,9491 | 3,3109 | 3,6788 |
| 10 | 0,2692 | 0,3489 | 0,9664 | 1,2180 | 1,3534 |
| 15 | 0,0737 | 0,0811 | 0,3167 | 0,4481 | 0,4979 |
| 20 | 0,0184 | 0,0191 | 0,1038 | 0,1648 | 0,1832 |
| 25 | 0,0045 | 0,0045 | 0,0340 | 0,0606 | 0,0674 |
| 30 | 0,0011 | 0,0011 | 0,0111 | 0,0223 | 0,0248 |
| 35 | 0,0003 | 0,0003 | 0,0037 | 0,0082 | 0,0091 |

```python
import math, random
r = random.Random(3)
X = [format(v, "04b") for v in range(16)]
f = lambda x: x[0] == x[2] == "1"
H = [(a,) for a in range(4)]
H += [(a, b) for a in range(4) for b in range(a + 1, 4)]
h = lambda c, x: all(x[j] == "1" for j in c)
L = {c: sum(h(c, x) != f(x) for x in X) / 16 for c in H}
eps, m, runs = 0.2, 20, 100000
H_B = [c for c in H if L[c] > eps]
ok = lambda c, S: all(h(c, x) == f(x) for x in S)
draws = (r.choices(X, k=m) for _ in range(runs))
M = sum(any(ok(c, S) for c in H_B) for S in draws)
print(len(H_B), round(M / runs, 4))
print(round(sum((1 - L[c]) ** m for c in H_B), 4),
      round(len(H_B) * (1 - eps) ** m, 4),
      round(len(H) * math.exp(-eps * m), 4))
```

Ele imprime `9 0.0184` e depois `0.0191 0.1038 0.1832`: a linha de \(m = 20\).

Três coisas para notar. A cota da união sai cara quando \(m\) é pequeno, porque os ovais se sobrepõem muito (com \(m = 5\) a cota diz “no máximo 1,58”, o que não diz nada, porque probabilidade nunca passa de 1), e quase nada quando \(m\) é grande. Daí em diante, a maior perda é fingir que toda hipótese ruim tem risco verdadeiro exatamente \(\varepsilon = 0.2\): as de verdade erram pelo menos 25% das vezes e morrem mais depressa. E no \(m = 35\) da própria garantia, a cota diz 0,0091, enquanto a verdade é 0,00025.

Aqui a cota tem que ser folgada, porque precisa valer também no pior dos mundos: um em que quase toda hipótese é ruim, cada uma com risco verdadeiro só um tiquinho acima de \(\varepsilon\), e em que as mensagens que uma erra quase não se repetem nas outras. Lá, quando \(m\) é grande, é difícil duas sobreviverem juntas, então somar é quase exato, e a exponencial é o único atalho que ainda cobra alguma coisa.
:::

## Conserte o bug

Os spammers aprontaram de novo. Nesta semana uma mensagem é spam exatamente quando duas das trinta features estão ligadas, e ninguém vai contar quais. Você tem um orçamento de **300 rótulos**.

A meta é a que você escreveu: errar no máximo 5% das mensagens, com 99% de confiança. Você escolhe duas coisas: a classe em que o aprendiz procura e quantos rótulos comprar. São quatro classes no cardápio.

- **Uma feature:** \(h_j(x) = x_j\). 30 hipóteses.
- **Uma ou duas features:** as sozinhas e todos os pares. São \(\binom{30}{2} = 435\) pares (“30 escolhe 2”, os jeitos de tirar duas entre trinta), então 465 hipóteses.
- **Conjunções de literais:** regras como “FREE e um link e **não** foi enviada à noite”, em que cada feature é exigida ligada, exigida desligada ou ignorada. São \(3^{30} + 1\), cerca de 206 trilhões.
- **Vale tudo:** todos os jeitos de rotular todas as mensagens, \(2^{2^{30}}\) hipóteses. O memorizador mora aqui.

As duas últimas têm todas as regras das pequenas, e mais um monte. Maior é mais seguro, certo? Aperte o botão e descubra. Você ganha quando a garantia banca a sua escolha, dentro do orçamento.

[[lab-act2]]

## Quanto custa um rótulo

Olhe quanto você pagou. Na fórmula, o tamanho da classe fica **dentro de um logaritmo**. Aqui está o cardápio inteiro com \(\varepsilon = 0.05\) e \(\delta = 0.01\):

| classe | \(\lvert\mathcal H\rvert\) | \(\log \lvert\mathcal H\rvert\) | rótulos que bastam para a garantia |
|---|---|---|---|
| uma feature | 30 | 3,40 | 161 |
| uma ou duas features | 465 | 6,14 | 215 |
| conjunções de literais | \(3^{30} + 1\) | 32,96 | 752 |
| vale tudo | \(2^{2^{30}}\) | cerca de \(7.44 \times 10^8\) | cerca de \(1.49 \times 10^{10}\) |

De 30 hipóteses para 465, mais de quinze vezes mais, e o preço vai de 161 para 215. **O preço em rótulos cresce com o logaritmo do tamanho da classe.** Dobrar uma classe custa só \(\log 2 / \varepsilon\), cerca de 14 rótulos. Uma classe fica cara quando o tamanho dela cresce exponencialmente com o número de features, e o vale tudo pede cerca de quinze bilhões de rótulos, mais de dez vezes o número de mensagens que existem.

[[diagram:budget]]

Só que barato não é o mesmo que seguro. A classe de uma feature é a mais barata de todas, e nesta semana não valeu nada: a regra não estava nela, a realizabilidade falhou, e a garantia não prometeu coisa alguma. Não há pilha de rótulos que salve uma classe que não sabe dizer a verdade. Então primeiro escolha uma classe que você tenha um bom motivo para achar que contém a verdade, e depois a menor das classes assim.

::: talk
**Acurácia:** A chefe pode me pedir o dobro de rigor, 0,025 em vez de 0,05.

**Confiança:** Aí ela compra 430 rótulos em vez de 215. Dobrou o rigor, dobrou a conta.

**Acurácia:** E se ela quiser que você seja dez vezes mais exigente, com \(\delta\) descendo de 0,01 para 0,001?

**Confiança:** 261 rótulos. Quarenta e seis a mais, para um décimo do risco.

**Acurácia:** E por que você tem desconto?

**Confiança:** Porque eu fico dentro do logaritmo. Você fica embaixo da barra da fração, dividindo tudo.
:::

## Resumindo, e o próximo bug

::: recap
- O aprendiz só vê \(S\). A distribuição \(\mathcal D\) e a regra verdadeira \(f\) ficam escondidas, e a nota do aprendiz é o risco verdadeiro.
- O ERM fica com uma hipótese com o menor número de erros em \(S\). Se puder escolher qualquer regra, o ERM pode fazer overfitting.
- Com uma classe finita que contém a verdade e sorteios i.i.d., o ERM só falha em sequências enganosas, e \(m \ge \log(|\mathcal H| / \delta) / \varepsilon\) rótulos tornam essas sequências raras.
- Acurácia é cara, confiança é barata, e uma classe maior custa só o logaritmo dela.
:::

Na sexta você entrega à chefe o número 215 e uma frase com “probabilidade” no meio. O filtro vai para o ar, e por um tempo fica tudo quieto.

Aí chega uma reclamação sobre a newsletter semanal. Um usuário marcou como spam, só que outro, lendo a mesmíssima mensagem, marcou como ok. Os dois têm razão, cada um do seu jeito. Agora a sua sequência de treino tem uma mensagem duas vezes com dois rótulos diferentes, e **nenhuma** hipótese de nenhuma classe consegue concordar com os dois. A realizabilidade morreu, e o primeiro passo da sua prova morre junto. O que um aprendiz deve devolver quando nada serve, e o que ainda dá para prometer sobre isso? É o que vem a seguir.

## Ainda com fôlego?

A newsletter pode esperar. Daqui para baixo é sobremesa, na ordem que você quiser.

### Teste o que ficou

Escreva alguma coisa antes de espiar.

**1. Classe barata, rótulos honestos.** A sua classe são as trinta hipóteses de uma feature, e a regra do spam é “FREE e remetente desconhecido”. Você compra 161 rótulos, exatamente o que a fórmula pede com \(\varepsilon = 0.05\), \(\delta = 0.01\). O que dá para dizer sobre o risco verdadeiro da hipótese que o ERM devolve? O que a garantia promete, que passo da prova quebra, e como você perceberia isso olhando só para \(S\)?

::: fold Confira a resposta da pergunta 1
A garantia não promete nada. Com mensagens igualmente prováveis, nenhuma hipótese de uma feature está certa: \(h_F\) e \(h_U\) erram um quarto delas, e as outras 28, metade. Então, seja qual for \(m\), o ERM entrega uma regra que erra pelo menos 25% das mensagens, e a realizabilidade falha. (Outra \(\mathcal D\) muda os números. Só uma bem torta, digamos uma em que remetente desconhecido sempre grita “FREE”, salvaria a \(h_U\).) Quebra o passo 1 da prova, porque esse passo precisa de \(L_S(h_S) = 0\). E daria para perceber: o menor risco empírico da classe sai maior que 0. Com 161 rótulos isso é praticamente certo, já que cada rótulo contradiz a \(h_F\) com chance \(1/4\), e a \(h_U\) também.
:::

**2. Usuários prestativos.** A prova multiplica \(m\) chances. Que premissa permite isso, e o que dá errado se os usuários só rotulam mensagens de uma newsletter de que gostam? E a prova troca \(|\mathcal H_B|\), o número de hipóteses ruins, por \(|\mathcal H|\): por que não ficar com \(|\mathcal H_B|\)?

::: fold Confira a resposta da pergunta 2
A premissa i.i.d. Mensagem escolhida a dedo não é um sorteio novo de \(\mathcal D\), então uma hipótese ruim que acerta em newsletters pode sobreviver muito mais vezes do que \((1 - \varepsilon)^m\) permite, e \(S\) nem precisa se parecer com as suas mensagens. Quanto a \(|\mathcal H_B|\): ele depende de \(\mathcal D\) e de \(f\), que você não conhece. Uma promessa feita para toda \(\mathcal D\) tem que ser escrita com algo que você sabe, e \(|\mathcal H_B| \le |\mathcal H|\).
:::

**3. Uma sexta mais exigente.** Com \(\mathcal H_{\le 2}\) (465 hipóteses), quantos rótulos a garantia pede com \(\varepsilon = 0.02\), \(\delta = 0.05\)? Se passar de 300, o que faz caber no orçamento de novo: afrouxar \(\varepsilon\) para 0,05 ou afrouxar \(\delta\) para 0,5?

::: fold Confira a resposta da pergunta 3
\(\log(465 / 0.05) / 0.02 = 456.9\), então 457: estourou o orçamento. Com \(\varepsilon = 0.05\): \(\log(9300) / 0.05 = 182.8\), então 183, com folga. Com \(\delta = 0.5\): \(\log(930) / 0.02 = 341.8\), então 342, continua estourado, e você estaria prometendo um cara ou coroa. Afrouxe a acurácia.
:::

### Onde o pessoal escorrega

**“A garantia diz 215, então com 200 rótulos o aprendiz falha.”** Não: a garantia diz que 215 bastam. Abaixo disso, fica calada. No mundo do laboratório, sequências enganosas já eram raras com 30 ou 40 rótulos, enquanto o teto \(465 e^{-0.05 m}\) só cai abaixo de 1 em \(m = 123\). Os 215 compram uma promessa para **qualquer** distribuição, inclusive umas que você nunca ia imaginar.

**“Então a minha hipótese tem 99% de chance de ser boa.”** Não: os 99% são do procedimento. Pense em todas as sequências de treino que os usuários poderiam ter rotulado: no máximo uma fração \(\delta\) delas leva o ERM a uma hipótese com risco verdadeiro acima de \(\varepsilon\). Quando você já está com uma \(h_S\) na mão, o teorema não tem como dizer se a sua semana foi uma dessas.

**“Classe finita é coisa de brinquedo.”** Não: no seu computador, toda classe é finita. Existe um número limitado de arquivos de modelo com no máximo 100 MB, e um número limitado de jeitos de ajustar os botões de uma regra quando cada botão é um número na memória. Finita não quer dizer barata, porém: para esses arquivos, \(\log |\mathcal H|\) é cerca de \(5.5 \times 10^8\), quase tão sem esperança quanto o vale tudo. E algumas classes infinitas, como caixas desenhadas em volta de pontos com coordenadas reais, também se revelam seguras. Essa história fica para depois.

### Contando as classes

::: fold De onde vêm os quatro tamanhos, primeiro no mundinho
Com quatro features há \(\binom{4}{2} = 6\) pares. Nas conjunções, cada feature tem três opções, então são \(3 \times 3 \times 3 \times 3 = 81\) regras, mais a que nunca diz spam. No vale tudo, cada uma das \(2^4 = 16\) mensagens recebe um de dois rótulos: \(2^{16}\) hipóteses, a torre \(2^{2^4}\) lida de cima para baixo.

```python
import math
print(math.comb(4, 2), math.comb(30, 2))
print(3 ** 4 + 1, 3 ** 30 + 1)
print(2 ** 2 ** 4)
```

Ele imprime `6 435`, depois `82 205891132094650` e depois `65536`. Com trinta features a torre é grande demais para escrever, então o programa abaixo trabalha com o logaritmo dela:

```python
import math
def m_needed(log_H, eps, delta):
    return math.ceil((log_H + math.log(1 / delta)) / eps)
log_H = {"one feature": math.log(30),
         "one or two features": math.log(30 + math.comb(30, 2)),
         "conjunctions of literals": math.log(3 ** 30 + 1),
         "anything goes": 2 ** 30 * math.log(2)}
for name, v in log_H.items():
    print(name, round(v, 2), m_needed(v, 0.05, 0.01))
```

Ele imprime as linhas da tabela (com os nomes em inglês, como estão no programa), terminando em 161, 215, 752 e 14885222452.
:::

### ERM em código

::: fold Pseudocódigo e quanto custa
```
ERM(H, S):
  best ← nenhuma
  best_errors ← m + 1
  for h in H:
    errors ← 0
    for i = 1..m:
      if h(x_i) ≠ y_i: errors ← errors + 1
    if errors < best_errors:
      best ← h
      best_errors ← errors
  return best
```

No empate, fica a primeira hipótese encontrada, um membro legítimo do argmin. Com realizabilidade, o loop poderia parar na primeira \(h\) sem erros.

**Tempo:** \(m \cdot |\mathcal H|\) avaliações, ou seja, \(O(m \, |\mathcal H| \, T)\) quando uma custa \(T\). Um par lê dois bits, então \(T = O(1)\), e 465 hipóteses em 215 exemplos dão 99.975 avaliações: nada. Conjunções de literais em 752 exemplos dariam cerca de \(1.5 \times 10^{17}\): sem chance na força bruta. Para conjunções existe um atalho, o que o laboratório usou: ficar com todo literal que os exemplos de spam têm em comum. Para outras classes, ninguém promete essa sorte. Essa briga fica para depois.

**Espaço:** uma hipótese campeã e um contador, \(O(1)\) palavras mais uma hipótese, se der para listar as hipóteses da classe uma de cada vez (dois loops aninhados fazem isso para sozinhas e pares). Guardar \(\mathcal H\) inteira custa \(O(|\mathcal H|)\).
:::

::: fold Mão na massa
Só a biblioteca padrão do Python.

1. `erm(H, S)`: `H` é uma lista de funções, `S` é uma lista de pares `(x, y)`, com `x` uma tupla de bits. Devolva **todos** os membros do argmin.
2. `pair_class(d)`: as sozinhas e os pares. Confira que \(d = 30\) dá 465.
3. Reproduza as dez notas do mundinho, com o empate entre \(h_U\) e \(h_{FU}\).
4. Para \(d = 4\), verdade \(h_{FU}\), \(\varepsilon = 0.2\): estime \(\mathcal D^m(M)\) por simulação para \(m = 5, 10, \dots, 35\) e compare com a coluna exata de “Para onde vai a folga”.
5. `labels_needed(size_H, eps, delta)`, e reproduza a tabela de custos. Depois rode a simulação do item 4 com \(d = 30\) (uma mensagem cabe num inteiro, e um par é uma máscara de dois bits) e ache o menor \(m\) com menos de 1% de enganosas. Compare com 215.

```python
def erm(H, S): ...
def pair_class(d): ...
def labels_needed(size_H, eps, delta): ...

if __name__ == "__main__":
    assert len(pair_class(30)) == 465
    assert labels_needed(465, 0.05, 0.01) == 215
    S = [((1, 0, 1, 0), 1), ((1, 1, 0, 0), 0)]
    best = erm(pair_class(4), S)
    assert best and all(h(x) == y for h in best for x, y in S)
```
:::

::: fold Mão na massa: uma solução
Tente a sua primeiro.

```python
import math
import random
from itertools import combinations

def erm(H, S):
    score = [sum(h(x) != y for x, y in S) for h in H]
    low = min(score)
    return [h for h, s in zip(H, score) if s == low]

def pair_class(d):
    def rule(c):
        return lambda x: int(all(x[j] for j in c))
    singles = [(j,) for j in range(d)]
    pairs = list(combinations(range(d), 2))
    return [rule(c) for c in singles + pairs]

def labels_needed(size_H, eps, delta):
    return math.ceil(math.log(size_H / delta) / eps)

def misleading_share(d, m, runs, rng):
    truth = 0b101
    masks = [1 << j for j in range(d)]
    masks += [a | b for a, b in combinations(masks, 2)]
    wrong = [k for k in masks if k != truth]
    hits = 0
    for _ in range(runs):
        S = [rng.getrandbits(d) for _ in range(m)]
        ys = [x & truth == truth for x in S]
        hits += any(all((x & k == k) == y for x, y in zip(S, ys))
                    for k in wrong)
    return hits / runs

rng = random.Random(0)
print(labels_needed(465, 0.05, 0.01))
print([misleading_share(4, m, 2000, rng) for m in (5, 20, 35)])
print(misleading_share(30, 31, 1000, rng))
```

Ele imprime `215`, depois `[0.7525, 0.021, 0.001]` e depois `0.009`. No mundo de trinta features, a fração cai abaixo de 1% com cerca de \(m = 30\), sete vezes menos rótulos do que a garantia pede, porque a garantia tem que cobrir todos os mundos possíveis, e este é só um deles. (A verdade do mundinho é a mesma máscara: os bits 0 e 2 são F e U.)

Para ver as dez notas, imprima `score` dentro de `erm`.
:::
