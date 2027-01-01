# Comprimento de descrição e a navalha de Occam

## Pague pelo que você diz

O suporte (o *help desk*) pediu o seu filtro. O spam que chega lá é phishing, e no e-mail do suporte bastam duas perguntas:

```
se pede uma senha:                        spam
senão, se o remetente é desconhecido:     spam
em qualquer outro caso:                   ok
```

“Pede uma senha” é a feature mais nova do catálogo, a número 20. Você rodou o aprendiz da vez (o programa que aprende com os exemplos), o SRM da lição 7a, ou minimização do risco estrutural, em 1.500 mensagens rotuladas, que era o que o suporte conseguia pagar. E o SRM achou exatamente essa lista, a certa, entre tudo o que podia ter escolhido.

Aí o revisor fez a pergunta de sempre: “Certificado como?”. Ele queria um certificado de no máximo 0,20, ou seja, a garantia de que o risco verdadeiro (a chance de errar a próxima mensagem) não passa desse número, a não ser em 5% de sorteios azarados (é o \(\delta = 0.05\)). O seu certificado dizia **0,2381**. Reprovado.

Onde foi que desandou? A lição 7a separou as listas de decisão por **tamanho**: o número de perguntas ou o maior número de feature, o que for maior. O certificado que o SRM dá a uma lista é o **risco empírico** \(L_S\) dela, a fração das suas mensagens rotuladas que ela erra, mais uma **folga** que depende do tamanho. Veja três deles.

| tamanho \(n\) | melhor \(L_S\) nesse tamanho | folga | certificado |
|---|---|---|---|
| 3 | 0,2840 | 0,0618 | 0,3458 |
| 6 | 0,2753 | 0,0810 | 0,3564 |
| 20 | 0,0880 | 0,1501 | **0,2381** |

Olhe a última linha. O ajuste é ótimo: 132 erros em 1.500, menos até do que os rótulos que os usuários marcam errado nesse fluxo, que são, em média, um em cada dez. O que mata é a folga: a sua lista usa a feature 20, o tamanho dela é 20, e existem cerca de \(8.41 \times 10^{24}\) listas de tamanho 20 ou menos, ou seja, 8,4 septilhões.

Para piorar, o SRM reservou para o tamanho 20 só uma fatia pequena dos 5% que pode gastar errando. Esta é a conta que vai dentro da raiz quadrada da folga.

| o que você paga | logaritmo natural |
|---|---|
| a multidão | 58,09 |
| a fatia | 6,49 |
| o orçamento | 3,00 |
| **total** | **67,57** |

A multidão é \(\log(2 \cdot 8.41 \times 10^{24})\), a fatia é \(\log(1/w(20))\) e o orçamento é \(\log(1/\delta)\), o preço de só poder errar 5% das vezes.

Divida pelo dobro de rótulos, 3.000, tire a raiz quadrada e sai a folga: 0,1501.

Sua colega já veio com a solução. “Abri um pull request. A gente sabe que o tamanho é 20. Ponha o orçamento *inteiro* lá.”

::: guess
Imagine que ela pudesse ter apostado tudo no tamanho 20 antes de ver um rótulo sequer. Que certificado a lista receberia?

- Menos de 0,20, problema resolvido: A fatia é só 6,49 dos 67,57. Tirar a fatia da conta não resolve tanto assim.
+ Ainda acima de 0,20: Isso. A multidão de 8,4 septilhões continua na conta, e é de longe o item mais caro.
- Cerca de 0,09, só o ajuste: Com um número finito de rótulos, folga nenhuma some.

---

A conta diminui 6,49, a folga vai para 0,1427 e o certificado para \(0.088 + 0.1427 = 0.2307\), e continua reprovado. E nenhum outro tamanho salva você: os menores não ajustam melhor que 0,2753, e os maiores não ajustam melhor que 0,088, com uma multidão ainda maior para pagar. **Com esses rótulos, não existe jeito de dividir o orçamento por tamanho que chegue a 0,20.**
:::

O bug é esse: a sua lista diz muito pouco, só duas perguntas, mas o SRM cobra dela pela turma em que ela caiu, e a turma são septilhões de monstrengos compridos que, por acaso, não passam do tamanho dela.

Então a pergunta de hoje é esta: uma regra pode pagar só pelo que ela diz?

::: /guess

::: fold A fórmula da folga, e a tabela do SRM para todos os tamanhos até 20
Da lição 7a: \(\mathcal H_n\) é a classe das listas de tamanho no máximo \(n\), e \(w(n)\) é a fração do orçamento \(\delta\) que o tamanho \(n\) recebe. Os pesos que o revisor assinou são \(w(n) = 6/(\pi^2 n^2)\).

::: formula
\[ \part{gap}{\varepsilon_n(m, w(n)\delta)} = \part{root}{\sqrt{\part{half}{\frac{\part{log}{\log\big(\part{crowd}{2|\mathcal H_n|}/\part{share}{(w(n)\delta)}\big)}}{2m}}}}. \]

```python
import math

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

n, m, delta = 20, 1500, 0.05
share = <<share|6 / (math.pi**2 * n**2) * delta>>
crowd = <<crowd|2 * size_H(n)>>
log = <<log|math.log(crowd / share)>>
gap = <<root|math.sqrt(<<half|log / (2 * m)>>)>>
print(f"{size_H(n):.3e}", round(log, 2), <<gap|round(gap, 4)>>)
```

```text
8.412e+24 67.57 0.1501
```

- share: A parte dos seus 5% que o tamanho \(n\) recebeu. Quanto menor a fatia, mais cara ela sai.
  Here: \(w(20)\delta = 0.00152 \cdot 0.05\).
- crowd: \(|\mathcal H_n|\) conta as listas de tamanho no máximo \(n\). O 2 paga o “alto demais ou baixo demais”.
  Here: duas vezes \(8.41 \times 10^{24}\).
- log: O logaritmo natural de multidão dividida por fatia. Ele transforma números enormes em números modestos.
  Here: 67,57.
- half: Mais rótulos encolhem isto.
  Here: \(67.57 / 3000 = 0.0225\).
- root: A raiz quadrada põe o número na mesma escala de um risco.
  Here: \(\sqrt{0.0225}\).
- gap: O tanto que o SRM soma ao risco empírico.
  Here: 0,1501.
- all: A folga de uma lista é decidida por quantas listas têm o tamanho dela ou menos, e pela fatia que esse tamanho recebeu. A lista em si não entra na conta.
:::

Agora a tabela, com as mesmas 1.500 mensagens rotuladas. “Melhor \(L_S\)” é o menor risco empírico entre as listas de tamanho até aquele.

| tamanho \(n\) | melhor \(L_S\) | folga | certificado |
|---|---|---|---|
| 1 | 0,3087 | 0,0446 | 0,3533 |
| 2 | 0,3087 | 0,0543 | 0,3629 |
| 3 | 0,2840 | 0,0618 | 0,3458 |
| 4 | 0,2820 | 0,0686 | 0,3506 |
| 5 | 0,2767 | 0,0749 | 0,3516 |
| 6 | 0,2753 | 0,0810 | 0,3564 |
| 7 a 19 | 0,2753 | 0,0869 a 0,1458 | 0,3622 a 0,4211 |
| 20 | 0,0880 | 0,1501 | 0,2381 |

Os tamanhos de 1 a 19 não conseguem perguntar pela feature 20. Sem a pergunta da senha, o melhor que uma lista faz é um risco verdadeiro de 0,3: “remetente desconhecido, spam; senão, ok”, por exemplo, deixa passar o quarto das mensagens que pede senha e vem de remetente conhecido. Listas maiores que o tamanho 20 não ajustam melhor estas mensagens, e a folga delas é maior ainda. Com os pesos assinados, esse mesmo fluxo de rótulos só chegaria a um certificado de 0,20 com cerca de 3.300 rótulos, mais que o dobro do orçamento.
:::

::: fold A lição 7a num cartão, e os dois fluxos de e-mail desta lição
- Uma **lista de decisão** \(h = ((j_1, b_1), \dots, (j_k, b_k); b_0)\) é uma corrente de perguntas, cada uma sobre uma feature diferente, lida de cima para baixo: na primeira pergunta cuja feature \(j_i\) está presente, responda \(b_i\) (1 é spam, 0 é ok). Se nenhuma disparar, responde o padrão \(b_0\). A lista do suporte é \(((20, 1), (3, 1); 0)\).
- As features de 1 a 6 são F (“FREE”), L (um link), U (remetente desconhecido), N (enviada à noite), A (um anexo) e R (uma resposta). As features de 7 a 19 nunca aparecem no e-mail do suporte.
- O **tamanho** \(n(h)\) é o maior entre o número de perguntas e o maior número de feature, e vale no mínimo 1. Há \(|\mathcal H_n| = 2\sum_{k=0}^{n} 2^k\, n!/(n-k)!\) listas de tamanho no máximo \(n\): 158 para \(n = 3\), 151.946 para \(n = 6\).
- O **fluxo do suporte**: as features de 1 a 6 e a 20 estão presentes, cada uma, com probabilidade 1/2, independentemente. Os rótulos seguem a lista do suporte, e cada um é trocado com probabilidade 0,1.
- O **fluxo da caixa principal** é montado do mesmo jeito, só com as features de 1 a 6, e os rótulos seguem \(f = ((3, 1), (1, 0), (2, 1), (5, 0), (4, 1); 0)\).
- Nos dois, uma lista que discorda da verdade numa fração \(p\) das mensagens tem risco verdadeiro \(L_{\mathcal D}(h) = 0.1 + 0.8p\). O **ERM** devolve uma lista com o menor risco empírico da classe dele. O risco verdadeiro se divide em **erro de aproximação** (o melhor da classe) mais **erro de estimação** (o quanto a sua lista fica atrás dessa melhor).
- **Desigualdade de Hoeffding** (lição 4): a média de \(m\) números independentes entre 0 e 1 raramente se afasta muito da esperança dela. **Cota da união**: a chance de acontecer pelo menos um evento ruim é no máximo a soma das chances de cada um.
- Uma **função de pesos** dá a cada tamanho uma fração \(w(n)\) de \(\delta\), com \(\sum_n w(n) \le 1\). **A cota do SRM**: com probabilidade pelo menos \(1 - \delta\), toda lista tem \(L_{\mathcal D}(h) \le L_S(h) + \varepsilon_{n(h)}(m, w(n(h))\delta)\). O **SRM** entrega uma lista com o menor lado direito. Na caixa principal, ela é uma lista de três perguntas com 300 rótulos (certificado 0,2715) e é \(f\) com 1.000 (0,1938).
- Uma classe é **PAC aprendível agnosticamente** (lição 3) quando um único número de rótulos, fixado antes de qualquer dado, põe o aprendiz no máximo \(\varepsilon\) acima do melhor da classe, com probabilidade pelo menos \(1 - \delta\), em qualquer distribuição. Ela tem **convergência uniforme** (lição 4) quando rótulos suficientes deixam todas as hipóteses, ao mesmo tempo, a no máximo \(\varepsilon\) do risco verdadeiro. O teorema fundamental (lição 6a) diz que, com rótulos de sim ou não, as duas coisas valem exatamente quando a dimensão VC é finita.
- Ela é **aprendível não uniformemente** (lição 7a) quando o número de rótulos também pode depender da hipótese \(h\) com que você está competindo, mas nunca da distribuição. É assim que o SRM aprende toda união enumerável de classes com convergência uniforme.
:::

## Esqueça o tamanho: um preço para cada lista

O SRM divide o orçamento entre *classes*, uma por tamanho. Por que parar aí? Dê a cada lista uma fatia só dela.

E dá para fazer isso: todas as listas cabem numa fila comprida, \(h_1, h_2, \dots\), e aí cada uma é uma classezinha à parte, com um único membro. A fatia dela no orçamento é \(w(h)\delta\), em que \(w(h)\) é o peso dela, e todos os pesos juntos somam no máximo 1.

E classe de um só é a mais fácil que existe. Sem cota da união, sem multidão: Hoeffding sozinho diz que, numa lista escolhida de antemão, o erro medido em \(m\) rótulos fica a mais de \(\varepsilon\) do risco verdadeiro com chance no máximo \(2e^{-2m\varepsilon^2}\). Com \(m = 300\) e \(\varepsilon = 0.1\), dá menos de 0,005.

Então a linha da “multidão” some da conta. Sobram o peso da própria lista e a confiança que você pediu. Peso grande é lista barata, peso minúsculo é lista cara.

Que beleza. Agora, quem vai escolher um peso para cada uma de infinitas listas?

## Escreva em bits

Tem um truque que escolhe todos de uma vez: escreva cada lista como uma cadeia de 0s e 1s e faça cada lista pagar pelo comprimento da cadeia dela.

Você precisa de um jeito de escrever uma lista que um programa consiga ler de volta. Comece por um número de feature. Escreva em binário e ponha na frente um `0` para cada dígito depois do primeiro.

| feature | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| escrita | `1` | `010` | `011` | `00100` | `00101` |
| bits | 1 | 3 | 3 | 5 | 5 |

Os zeros avisam ao leitor o tamanho do número (conte os zeros e depois leia um dígito a mais que isso), então não precisa de vírgula.

Agora uma lista inteira, pergunta por pergunta. Um `1` quer dizer “lá vem uma pergunta”, depois vem a feature, depois o bit do rótulo (1 para spam, 0 para ok). No fim, um `0` avisa que acabaram as perguntas, e aí vem o padrão. Duas listas, escritas na mão:

- “Tudo é spam” não tem pergunta: `0`, e depois o padrão `1`. Fica `01`, **2 bits**.
- “Remetente desconhecido, spam; senão, ok” é `1` `011` `1`, depois `0` `0`. Fica `1011100`, **7 bits**.

::: pencil
Sua vez. Escreva em bits a lista do suporte: senha (feature 20) → spam, remetente desconhecido → spam, senão ok. Quantos bits dá?

:::: answer Confira
A feature 20 é `10100` em binário, cinco dígitos, então leva quatro zeros na frente: `000010100`. A lista é `1` `000010100` `1`, depois `1` `011` `1`, depois `0` `0`: `100001010011011100`, **18 bits**. Metade deles vai só para dizer que é a feature 20.
::::
:::

Um jeito de escrever hipóteses como este tem nome.

**Definição (linguagem de descrição).** Uma **linguagem de descrição** para \(\mathcal H\) é uma função \(d: \mathcal H \to \{0,1\}^*\) que dá a cada hipótese \(h\) uma cadeia \(d(h)\) de 0s e 1s, a descrição dela. O comprimento dessa cadeia é o **comprimento de descrição** de \(h\), que se escreve \(|h|\). A linguagem é **livre de prefixo** se, para quaisquer duas hipóteses diferentes \(h, h'\), \(d(h)\) não é um prefixo de \(d(h')\).

O asterisco em \(\{0,1\}^*\) quer dizer cadeias de qualquer comprimento. Livre de prefixo é o que você acabou de ver funcionando: nenhuma descrição é o começo de outra, então quem lê sempre sabe onde uma termina. A nossa tem essa propriedade. Cada sinalizador diz se vem uma pergunta, cada número de feature anuncia o próprio comprimento, e depois do `0` final sobra exatamente um bit.

```python
def gamma(j):
    b = bin(j)[2:]
    return "0" * (len(b) - 1) + b

def code(tests, default):
    out = ""
    for j, b in tests:
        out += "1" + gamma(j) + str(b)
    return out + "0" + str(default)

print(code([], 1), code([(3, 1)], 0))
f = [(3, 1), (1, 0), (2, 1),
     (5, 0), (4, 1)]
print(len(code(f[:3], 0)),
      len(code(f, 0)))
```

Ele imprime `01 1011100` e depois `15 29`: a lista de três perguntas da lição 7a ocupa 15 bits, e a lista \(f\), de cinco perguntas, ocupa 29.

## Cada bit a mais corta o peso pela metade

Agora vem o peso: **uma lista descrita em \(|h|\) bits recebe o peso \(2^{-|h|}\).** Um meio por bit. “Tudo é spam” leva \(1/4\), a lista de 7 bits leva \(1/128\).

Só que os pesos têm que somar no máximo 1, senão você está distribuindo mais orçamento do que tem. E estes, ficam dentro de 1? Teste primeiro um conjunto pequeno livre de prefixo: `0`, `10`, `110`, `111`. Dá \(\frac12 + \frac14 + \frac18 + \frac18 = 1\). É exatamente o orçamento inteiro, e não dá para encurtar palavra nenhuma sem que ela vire o começo de outra, o que não é coincidência.

**Lema (desigualdade de Kraft).** Se \(S \subseteq \{0, 1\}^*\) é um conjunto de cadeias livre de prefixo, então

::: formula
\[ \part{sum}{\sum_{\sigma \in S}} \part{weight}{\frac{1}{2^{\part{len}{|\sigma|}}}} \part{cap}{{} \le 1}. \]

```python
S = ["0", "10", "110", "111"]
lengths = [<<len|len(s)>> for s in S]
weights = [<<weight|1 / 2**n>> for n in lengths]
total = <<sum|sum(weights)>>
<<cap|print(total, total <= 1)>>
```

```text
1.0 True
```

- len: \(|\sigma|\) (sigma) é o comprimento de uma cadeia.
  Here: 1, 2, 3 e 3.
- weight: Divida por dois uma vez para cada símbolo.
  Here: 0,5, 0,25, 0,125, 0,125.
- sum: Some os pesos de todas as cadeias do conjunto.
  Here: 1,0.
- cap: Um conjunto livre de prefixo nunca estoura.
  Here: cai bem em cima de 1.
- all: Num código livre de prefixo, os pesos somam no máximo 1.
:::

(Aqui \(S\) é um conjunto de cadeias, e não a sua sequência de treino.)

O truque da prova é jogar moedas e ver que cadeia elas soletram. Pegue uma cadeia de 7 bits: os sete primeiros lançamentos soletram exatamente ela com chance \(1/128\). E, como o código é livre de prefixo, uma mesma série de lançamentos não pode bater com duas palavras de código diferentes. Chances de coisas que não podem acontecer juntas se somam, e chance nenhuma passa de 1.

[[diagram:kraft-tree]]

Tire o “livre de prefixo” e a coisa quebra na hora. Em `0`, `01`, `1`, a palavra `0` é o começo de `01`, e a soma dá \(\frac12 + \frac14 + \frac12 = 1.25\).

::: fold A prova completa, e o que a figura quer dizer
*Prova.* Comece com um \(S\) finito e seja \(L\) o comprimento da cadeia mais longa dele. Jogue uma moeda honesta \(L\) vezes, com faces 0 e 1. Para cada \(\sigma \in S\), seja \(E_\sigma\) o evento “os primeiros \(|\sigma|\) lançamentos soletram \(\sigma\)”.

::: steps
**Uma cadeia.** \(\mathbb P[E_\sigma] = 2^{-|\sigma|}\).
Why: os lançamentos são independentes, e cada um bate com o seu símbolo com probabilidade 1/2.

**Nunca duas ao mesmo tempo.** Para duas cadeias diferentes \(\sigma, \sigma' \in S\), os eventos \(E_\sigma\) e \(E_{\sigma'}\) não podem acontecer juntos.
Why: se acontecessem, as duas cadeias seriam começos da mesma série de lançamentos, então a mais curta seria prefixo da mais longa (ou elas seriam iguais). Ser livre de prefixo proíbe isso.

**Somar.** \(\sum_{\sigma \in S} 2^{-|\sigma|} = \mathbb P\big[\bigcup_{\sigma \in S} E_\sigma\big] \le 1\).
Why: as probabilidades de eventos disjuntos se somam, e probabilidade nenhuma passa de 1.

**\(S\) infinito.** Todo subconjunto finito de \(S\) também é livre de prefixo, então toda soma parcial da série é no máximo 1, e a série também. \(\blacksquare\)
Why: uma série de termos positivos é o limite das somas parciais dela.
:::

A figura: leia os lançamentos como os dígitos binários de um número entre 0 e 1. As séries que começam com \(\sigma\) ocupam então um trecho dessa reta com largura \(2^{-|\sigma|}\): `0` é dono da primeira metade, `10` do trecho de 0,5 a 0,75. Palavras livres de prefixo são donas de trechos que nunca se sobrepõem, dentro de uma reta de comprimento 1.
:::

::: fold Conferir no código das listas: sobrou peso sem usar?
Pegue todas as listas com no máximo duas perguntas sobre as features de 1 a 8, cada pergunta sobre uma feature diferente.

```python
import itertools

def gamma(j):
    b = bin(j)[2:]
    return "0" * (len(b) - 1) + b

def code(tests, default):
    body = "".join("1" + gamma(j) + str(b) for j, b in tests)
    return body + "0" + str(default)

C = [code(list(zip(js, bs)), d)
     for k in range(3)
     for js in itertools.permutations(range(1, 9), k)
     for bs in itertools.product((0, 1), repeat=k)
     for d in (0, 1)]
clash = any(a != b and b.startswith(a) for a in C for b in C)
print(len(C), clash, sum(2 ** -len(c) for c in C))
```

Ele imprime `482 False 0.782470703125`: nenhuma palavra de código é o começo de outra, e a soma dá cerca de 0,78. Com mais features e mais perguntas, ela vai subindo, mas só até cerca de 0,87. Então sim, sobrou peso sem usar!

Para onde ele foi? Para cadeias como “se U, spam; se U, ok”, que perguntam duas vezes pela mesma feature. Elas não soletram lista nenhuma, então a fatia delas fica parada. Conte essas cadeias também e a soma dá exatamente 1, em três contas.

**Números de feature.** Um número com \(k + 1\) dígitos binários custa \(2k + 1\) bits, e existem \(2^k\) números assim (o 1 sozinho, depois o 2 e o 3, depois do 4 ao 7). Então cada grupo soma \(2^k / 2^{2k+1} = 1/2^{k+1}\), e \(\frac12 + \frac14 + \frac18 + \cdots = 1\). Em símbolos, com \(\lfloor x \rfloor\) querendo dizer “arredonde \(x\) para baixo”, a feature \(j\) custa \(2\lfloor \log_2 j \rfloor + 1\) bits, e \(\sum_j 2^{-(2\lfloor \log_2 j \rfloor + 1)} = 1\).

**Uma pergunta.** Um bit sinalizador, um número de feature e um bit de rótulo, com dois rótulos para escolher: \(2 \cdot \frac12 \cdot \frac12 \cdot 1 = \frac12\). O fim (um sinalizador e um bit de padrão) também soma \(2 \cdot \frac14 = \frac12\).

**Todos os comprimentos.** As cadeias com \(k\) perguntas somam \((\frac12)^k \cdot \frac12\), e \(\sum_{k \ge 0} (\frac12)^k \cdot \frac12 = 1\).

```python
import math

feature = sum(2.0 ** -(2 * math.floor(math.log2(j)) + 1)
              for j in range(1, 2**20))
one_test = 2 * feature * 0.25
total = sum(one_test**k * 0.5 for k in range(200))
print(round(feature, 6), round(one_test, 6), round(total, 6))
```

Ele imprime `0.999999 0.5 0.999999`. A conta das *cadeias* fecha. O que se perde são só as cadeias que nenhuma lista usa, e isso não faz mal nenhum: Kraft pede no máximo 1.
:::

::: questions
**Cada lista já tem a sua própria cadeia. Por que insistir no livre de prefixo?** Porque sem isso os pesos podem somar mais que 1, e aí as fatias que você distribui somam mais que os seus 5%. O certificado estaria prometendo uma coisa que você não pagou.
:::

Ou seja, qualquer linguagem de descrição livre de prefixo dá os pesos, todos de uma vez.

## O certificado, bit por bit

Junte as peças: uma lista, a fatia \(2^{-|h|}\delta\) só dela, Hoeffding para essa lista e uma cota da união sobre todas as listas.

A gente vai testar isso no e-mail da lição 7a, que vamos chamar de **caixa principal**, para não confundir com o do suporte. Lá, o spam segue uma lista de cinco perguntas chamada \(f\).

**Teorema (a cota MDL).** Seja \(\mathcal H\) uma classe de hipóteses e \(d: \mathcal H \to \{0, 1\}^*\) uma linguagem de descrição livre de prefixo para ela. Então, para todo tamanho de amostra \(m\), todo \(\delta \in (0, 1)\) e toda distribuição \(\mathcal D\), com probabilidade pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), para todo \(h \in \mathcal H\),

::: formula
\[ \part{true}{L_{\mathcal D}(h)} \le \part{fit}{L_S(h)} + \part{root}{\sqrt{\part{half}{\frac{\part{bits}{|h|} + \part{budget}{\log(2/\delta)}}{2m}}}}. \]

```python
import math

LS, bits = 0.17, 7
m, delta = 100, 0.05
budget = <<budget|math.log(2 / delta)>>
top = <<bits|bits>> + budget
gap = <<root|math.sqrt(<<half|top / (2 * m)>>)>>
<<true|print(round(<<fit|LS>> + gap, 4))>>
```

```text
0.4012
```

- bits: O comprimento de descrição desta lista, e só dela.
  Here: 7, para “remetente desconhecido, spam” na caixa principal.
- budget: O preço da confiança que você quer. Não depende da lista.
  Here: \(\log 40 = 3.689\).
- half: Mais rótulos deixam cada bit mais barato.
  Here: \(10.689 / 200\), com 100 rótulos.
- root: A folga.
  Here: 0,231.
- fit: A fração dos seus rótulos que a lista erra.
  Here: 0,17.
- true: É o que você quer saber. Tirando um sorteio azarado de rótulos, o risco verdadeiro é no máximo o ajuste mais a folga.
  Here: no máximo 0,4012.
- all: Tirando 5% de sorteios azarados, o risco verdadeiro de toda lista é no máximo o ajuste dela mais uma folga, e mais bits querem dizer folga maior.
:::

Repare no que *não* está aí. Nem tamanho de classe, nem outras listas. **A sua lista paga pelos bits dela.**

Quem tem olho afiado vai reclamar que uma fatia de \(2^{-|h|}\) custa \(|h|\) vezes \(\log 2\), cerca de 0,69 por bit, então 18 bits deviam custar 12,5. E custam! O teorema arredonda para 18 para a fórmula ficar limpa, e um teto sempre pode ser arredondado para cima. E o “orçamento”, que custava 3,00 na conta por tamanho, agora é \(\log(2/\delta) = 3.69\): o \(\log 2\) a mais é o “alto demais ou baixo demais” de Hoeffding, que antes se escondia dentro da multidão.

E \(\mathcal H\) pode ser gigantesca. A cota cobre todas as listas ao mesmo tempo, então você pode olhar os rótulos, pegar qualquer lista e continuar assinando embaixo.

::: fold A prova: é o SRM com uma lista por classe
*Prova.* Hipóteses diferentes recebem descrições diferentes (uma cadeia é prefixo dela mesma, então descrições iguais quebrariam a condição de ser livre de prefixo). Logo \(\{d(h) : h \in \mathcal H\}\) é um conjunto livre de prefixo, e Kraft dá \(\sum_h 2^{-|h|} \le 1\). Isso também faz de \(\mathcal H\) uma classe enumerável, já que as cadeias são enumeráveis.

::: steps
**Uma lista por classe.** Escreva \(\mathcal H\) como \(h_1, h_2, \dots\), tome \(\mathcal H_n = \{h_n\}\) e \(w(n) = 2^{-|h_n|}\).
Why: esses pesos somam no máximo 1, que é tudo o que o SRM pede deles.

**Cada classe tem convergência uniforme.** Os erros de uma lista em \(x_1, \dots, x_m\) são \(\mathbb 1[h(x_i) \ne y_i]\) (1 quando erra, 0 quando não), números i.i.d. em \([0, 1]\) com esperança \(L_{\mathcal D}(h)\). Então \(\mathbb P[|L_S(h) - L_{\mathcal D}(h)| > \varepsilon] \le 2e^{-2m\varepsilon^2}\), e a folga dela é \(\varepsilon_n(m, \delta) = \sqrt{\log(2/\delta)/(2m)}\).
Why: a desigualdade de Hoeffding, resolvida para \(\varepsilon\).

**Aplique a cota do SRM.** Com probabilidade pelo menos \(1 - \delta\), todo \(h\) tem \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{(\log(2^{|h|}) + \log(2/\delta))/(2m)}\).
Why: o teorema da cota do SRM, da lição 7a, com fatia \(w(n)\delta\). Dividir \(2/\delta\) por \(2^{-|h|}\) acrescenta \(\log(2^{|h|}) = \log(1/w(n))\) ao logaritmo.

**Arredonde para cima.** \(\log(2^{|h|}) = |h| \log 2 \le |h|\). \(\blacksquare\)
Why: \(\log 2 \approx 0.693\), e um numerador maior só afrouxa a cota.
:::

Com os pesos que você quiser, não só os que vêm de códigos, desde que sejam positivos, somem no máximo 1 e tenham sido escolhidos antes dos rótulos, o terceiro passo fica assim: com probabilidade pelo menos \(1 - \delta\), todo \(h\) tem \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{(-\log w(h) + \log(2/\delta))/(2m)}\), e o SRM com uma lista por classe devolve

\[ \operatorname*{argmin}_{h \in \mathcal H} \bigg[ L_S(h) + \sqrt{\frac{-\log w(h) + \log(2/\delta)}{2m}} \bigg]. \]
Tip: Escolha a regra com a menor soma de duas coisas: quanto ela erra nos seus rótulos, e um preço que é tanto maior quanto menor for o peso dela.
Formal: Exige \(w(h) > 0\), \(\sum_h w(h) \le 1\) e pesos escolhidos antes dos rótulos.

Um peso é no máximo 1, então \(-\log w(h)\) é um custo que nunca é negativo, e quanto menor o peso, maior o custo. Para a lista de 7 bits o custo é \(\log 128 = 4.852\). O teorema arredonda isso para 7, e é por isso que esta versão dá 0,3767 enquanto o teorema diz 0,4012.

```python
import math

cost = -math.log(2.0 ** -7)
top = cost + math.log(2 / 0.05)
print(round(cost, 3), round(0.17 + math.sqrt(top / 200), 4))
```

Ele imprime `4.852 0.3767`.
:::

A própria cota sugere um aprendiz: entregue o que tiver o menor lado direito. É a regra do **comprimento mínimo de descrição**, o **MDL** (*minimum description length*).

Aqui embaixo, quatro listas encaram as mesmas 100 mensagens rotuladas da caixa principal: “tudo é spam”, “remetente desconhecido, spam”, a lista de três perguntas e \(f\). Cada uma vai escrita como a sua palavra de código, ao lado da fração de erros.

::: formula
\[ \part{mdl}{\mathrm{MDL}(S)} \in \part{argmin}{\operatorname*{argmin}_{h \in \mathcal H}} \bigg[ \part{fit}{L_S(h)} + \part{gap}{\sqrt{\frac{\part{bits}{|h|} + \log(2/\delta)}{2m}}} \bigg]. \]

```python
import math

m, delta = 100, 0.05
f = ("101111101010"
     "11001010100100100")
seen = {"01": 0.35,      # tudo spam
        "1011100": 0.17, # U: spam
        "101111101010100": 0.12,
        f: 0.11}

def bracket(h):
    top = <<bits|len(h)>>
    top += math.log(2 / delta)
    fit = <<fit|seen[h]>>
    <<gap|gap = math.sqrt(top / (2 * m))>>
    return fit + gap

for h in seen:
    value = round(bracket(h), 4)
    print(len(h), value)
best = <<argmin|min(seen, key=bracket)>>
<<mdl|print(best)>>
```

```text
2 0.5187
7 0.4012
15 0.4257
29 0.5143
1011100
```

- bits: O comprimento da palavra de código da própria lista.
  Here: quatro candidatas de 2, 7, 15 e 29 bits, cada uma escrita como a sua palavra de código.
- fit: O risco empírico dela nos rótulos.
  Here: 100 rótulos da caixa principal. Listas mais compridas ajustam melhor: 0,35, 0,17, 0,12, 0,11.
- gap: Listas mais compridas também pagam mais.
  Here: passando de 7 bits, o preço sobe mais depressa do que o ajuste melhora.
- argmin: Não é o menor valor, é a lista que chega nele. Pode haver empate, por isso é um conjunto.
  Here: o programa testa quatro listas. O MDL procura em \(\mathcal H\) inteira.
- mdl: O MDL devolve uma das vencedoras.
  Here: `1011100`, “remetente desconhecido, spam”.
- all: Entregue uma lista em que o ajuste mais o preço dos bits seja o menor possível.
:::

Com mais rótulos, o MDL pode bancar listas mais compridas. Na caixa principal, ele entrega 2 bits com 30 rótulos (“tudo é spam”), 7 bits com 100, a lista de três perguntas, de 15 bits, com 300 e com 1.000, e \(f\), de 29 bits, com 3.000.

E a linguagem não precisa falar de listas. Pegue todos os filtros que dá para escrever em alguma linguagem de programação e descreva cada programa pelo arquivo-fonte dele, em bits, com o comprimento do arquivo escrito na frente, como um número de feature. Isso também é livre de prefixo. Então a cota MDL cobre todo programa que você um dia possa escrever.

## Duas etiquetas de preço

Hora de ver quanto custa uma lista, por tamanho e por bits. Aqui você não precisa de rótulo nenhum: os dois preços podem ser lidos antes de chegar a primeira mensagem.

[[lab]]

::: fold O que era para ter achado
Nenhum dos dois preços é melhor em todo lugar. A lista do suporte é curta de dizer, mas fica numa classe de tamanho enorme, então os bits ganham de lavada. A lista \(f\) tem tamanho pequeno e descrição comprida, então o tamanho ganha.

[[diagram:two-prices]]
:::

## A navalha de Occam, e a pegadinha

Olhe de novo a cota MDL. Duas listas ajustam os seus rótulos igualmente bem, e a mais curta ganha o certificado melhor. Em palavras: **quando duas listas ajustam igualmente bem, a que gasta menos bits para ser dita merece a promessa mais forte.**

Essa é a **navalha de Occam**, que leva o nome de Guilherme de Ockham, um lógico inglês do século XIV. E aqui não é questão de gosto: quanto mais comprida a descrição, mais rótulos a lista precisa para um risco empírico pequeno querer dizer um risco verdadeiro pequeno.

Sua colega e o revisor têm opiniões.

::: talk
**Colega:** Ótimo, curto é verdadeiro. Então eu escrevo uma linguagem em que a lista que melhor ajusta os meus rótulos tem cinco bits.

**Revisor:** Escreve quando?

**Colega:** Depois da rodada, claro. Senão, como eu vou saber qual é a lista?

**Revisor:** Então os seus pesos dependem dos rótulos. A prova distribui as fatias primeiro e só depois olha os dados.

**Colega:** Tá. Então qual é a linguagem *certa*? Tem lista que gasta 5 bits na minha e 4.000 na sua.

**Revisor:** Vale qualquer uma das duas. Só escolha antes de olhar.
:::

O revisor tem razão, e a ideia toda é essa. **O comprimento de descrição é uma propriedade da linguagem, não da lista.** O que torna um certificado honesto é que a linguagem, e portanto o peso de cada lista, foi fixada antes de a sequência de treino ser sorteada.

Pense no caso mais simples. Escolha uma hipótese só, antes de ver qualquer dado, por mais esquisita que ela seja, e Hoeffding dá \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{\log(2/\delta)/(2m)}\). Uma linguagem de descrição espalha a aposta: um pouquinho dos seus 5% em cada lista, bastante nas curtas. Qualquer divisão é válida, desde que o dinheiro esteja na mesa antes de os rótulos chegarem. Essa aposta adiantada é o que a lição 1 chamou de viés, o conhecimento que você traz antes dos dados.

[[diagram:commit-order]]

## Conserte o bug

De volta ao suporte, com o trato do revisor por escrito:

- a lista entregue precisa de um certificado de no máximo **0,20**, com \(\delta = 0.05\);
- o plano (como dividir o orçamento, e quantos rótulos) é escrito **antes** de qualquer rótulo ser sorteado;
- um lote de rótulos pode ter no máximo 1.500 mensagens, e cada mensagem custa dinheiro.

O suporte quer o plano mais barato que passe do sarrafo em pelo menos 9 lotes a cada 10. Não adianta contar com a sorte: cada vez que você sorteia no laboratório, sai um lote novo.

[[lab-act2]]

## O que você já sabe fazer

::: recap
- Uma linguagem de descrição é livre de prefixo quando nenhuma descrição é o começo de outra. Aí os pesos \(2^{-|h|}\) somam no máximo 1 (Kraft).
- Com isso, toda lista ganha o seu próprio certificado, \(L_S(h) + \sqrt{(|h| + \log(2/\delta))/(2m)}\), e o MDL entrega a lista de menor certificado.
- A linguagem tem que ser escrita antes dos rótulos. Uma lista não fica mais verdadeira por ser curta.
- Tamanho e bits são duas apostas diferentes. A lista do suporte é barata em bits, e \(f\) é barata em tamanho.
:::

## O próximo bug

O revisor assinou a mudança do suporte, os dois filtros foram para o ar com certificado, e a sua colega ficou muito orgulhosa dos 18 bits dela.

Aí o pessoal de operações rodou o filtro principal no e-mail de verdade, com centenas de features em uso, e o treino não terminou nunca.

Claro que não terminou. Para ter certeza de que achou a melhor lista, o SRM não pode parar até chegar a um tamanho tão grande que só a folga desse tamanho já empate com o melhor certificado encontrado. Com 1.000 rótulos na caixa principal, isso quer dizer procurar em listas de tamanho até 21: cerca de \(3.5 \times 10^{26}\) delas. Com o MDL é a mesma coisa: ele teria que olhar códigos de até 95 bits. Mil rótulos dão e sobram para a estatística. Para a computação, não há esperança.

Até aqui você só perguntou de quantos exemplos um aprendiz precisa. Quando é que aprender fica difícil por causa do *tempo*, e não dos dados?

## Ainda com fôlego?

Operações pode esperar até amanhã. Daqui para baixo é sobremesa, na ordem que você quiser.

### Teste o que ficou

Escreva alguma coisa antes de espiar. Resposta errada com um motivo vale mais que resposta certa sem.

**1. Quebre Kraft.** Que frase da prova (está no quadro que abre, em “Cada bit a mais corta o peso pela metade”) usa o fato de o código ser livre de prefixo? Para o código `0`, `01`, `1`, diga dois eventos desse código que se sobrepõem. E suponha que o código das listas perdesse o sinalizador de fim, de modo que uma lista fosse escrita como as perguntas seguidas do bit padrão. Ache duas listas cujos códigos passam a se chocar.

::: fold Confira a resposta da pergunta 1
O passo “Nunca duas ao mesmo tempo”: dois eventos só poderiam acontecer juntos se uma cadeia fosse prefixo da outra. Para `0`, `01`, `1`, os eventos de `0` e de `01` acontecem os dois quando os lançamentos começam com 01, e a soma dá 1,25. Sem o sinalizador de fim, “tudo é spam” é `1`, e qualquer lista que começa com uma pergunta também começa com `1`, por exemplo \(((1, 0); 0)\), que ficaria `1100`.
:::

**2. Uma lista curta contra uma melhor.** Em 300 rótulos, uma lista tem 15 bits e risco empírico 0,12, e outra tem 29 bits e risco empírico 0,10. Qual delas o MDL prefere com \(\delta = 0.05\), e por quanto? Se os dois riscos empíricos ficarem como estão, qual é o menor \(m\) em que o MDL passa para a lista de 29 bits?

::: fold Confira a resposta da pergunta 2
\(\log 40 = 3.689\). A lista de 15 bits fica com \(0.12 + \sqrt{18.689/600} = 0.2965\), a de 29 bits com \(0.10 + \sqrt{32.689/600} = 0.3334\). O MDL fica com a curta, por 0,037. A lista mais comprida ganha quando \(\sqrt{32.689/(2m)} - \sqrt{18.689/(2m)} < 0.02\), o que acontece pela primeira vez em \(m = 2{,}431\).
:::

### A busca, e quando ela pode parar

::: fold SRM e MDL em pseudocódigo, a regra de parada e o custo dela
```
SRM(S, δ):
  conhecimento prévio: H = H_1 ∪ H_2 ∪ ..., cada uma com folga ε_n
                       pesos w(1), w(2), ... com Σ w(n) ≤ 1
  return h em argmin sobre h ∈ H de
         L_S(h) + ε_{n(h)}(m, w(n(h)) · δ)

MDL(S, δ):
  conhecimento prévio: H enumerável, descrita por uma linguagem
                       livre de prefixo, |h| o comprimento de d(h)
  return h em argmin sobre h ∈ H de
         L_S(h) + sqrt((|h| + log(2/δ)) / (2m))
```

Os dois procuram o argmin numa classe infinita, então os dois precisam de um jeito de parar. A lição 7a parou o SRM com o **SRM-nested**: quando as classes são encaixadas, uma dentro da outra, e a folga \(g_n = \varepsilon_n(m, w(n)\delta)\) não diminui quando \(n\) cresce, rode o ERM em \(\mathcal H_1\), depois em \(\mathcal H_2\), e assim por diante, e pare assim que \(g_n\) sozinha alcançar a melhor cota até ali. Um risco empírico nunca fica abaixo de 0, então daí em diante nenhum tamanho maior pode ganhar. O MDL para do mesmo jeito, percorrendo as hipóteses em ordem de comprimento.

```
MDL-em-ordem(S, δ):
  best ← +∞
  for ℓ = 1, 2, 3, ...:
    g ← sqrt((ℓ + log(2/δ)) / (2m))
    if g ≥ best: stop
    for each h com |h| = ℓ:
      if L_S(h) + g < best: best ← L_S(h) + g; ship ← h
  return ship
```

**Custo.** Existem no máximo \(2^\ell\) cadeias de comprimento \(\ell\), então procurar até o comprimento \(\ell^*\) olha menos de \(2^{\ell^* + 1}\) palavras de código. Cada uma é decodificada e testada em \(m\) mensagens, em tempo \(O(\ell^*)\) por mensagem, de modo que a busca leva tempo \(O(m \ell^* 2^{\ell^*})\) (\(O(\cdot)\) quer dizer “cresce no máximo na proporção de”). O comprimento maior manda em tudo. O SRM-nested tem o mesmo formato, \(O(m N |\mathcal H_N|)\) até o tamanho de parada \(N\).

A lição 7a podia parar o SRM no tamanho 6 na caixa principal, porque lá só aparecem as features de 1 a 6, e aí os tamanhos maiores se comportam igual nos dados. Um aprendiz no e-mail de verdade não tem como saber disso. Até onde a regra de parada tem que ir quando o aprendiz não sabe?

```python
import math

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

def eps(n, m, delta):
    share = 6 / (math.pi**2 * n**2) * delta
    return math.sqrt(math.log(2 * size_H(n) / share) / (2 * m))

for m, best in ((300, 0.2715), (1000, 0.1938), (3000, 0.151)):
    n = 1
    while eps(n, m, 0.05) < best:
        n += 1
    print(m, n - 1, f"{size_H(n - 1):.2e}")
```

O loop para no primeiro tamanho cuja folga sozinha já é grande demais, então o último tamanho vasculhado é o anterior. Ele imprime `300 13 1.68e+14`, `1000 21 3.53e+26` e `3000 36 8.43e+52`. Com o MDL não é melhor. Com 1.000 rótulos, a melhor cota do MDL na caixa principal é 0,2227, então a busca não pode parar antes de um comprimento \(\ell\) com \(\ell \ge 2m \cdot 0.2227^2 - \log 40\).

```python
import math

m, best = 1000, 0.2227
ell = 2 * m * best**2 - math.log(40)
top = math.ceil(ell) - 1
print(round(ell, 1), top, f"{2.0 ** (top + 1):.2e}")
```

Ele imprime `95.5 95 7.92e+28`: todos os códigos de até 95 bits.
:::

### Um aprendizado mais fraco

Existe uma promessa ainda mais fraca que a da lição 7a, e o seu memorizador da lição 1 cumpre. Sério.

::: fold Consistência, e por que o memorizador passa
Um aviso sobre um nome repetido. Na lição 1, uma *hipótese* era consistente quando concordava com todos os exemplos. Aqui, **consistência** é uma propriedade de uma *regra de aprendizado*, emprestada da estatística, e não tem nada a ver com aquela.

Em palavras: com rótulos suficientes, uma regra consistente chega a no máximo \(\varepsilon\) acima de qualquer hipótese que você apontar, mas “suficientes” pode depender do próprio fluxo de mensagens.

**Definição (consistência).** Seja \(Z\) um domínio, \(\mathcal P\) um conjunto de distribuições de probabilidade sobre \(Z\) e \(\mathcal H\) uma classe de hipóteses. Uma regra de aprendizado \(A\) é **consistente** em relação a \(\mathcal H\) e \(\mathcal P\) se existe uma função \(m^{\mathrm{CON}}_{\mathcal H}: (0,1)^2 \times \mathcal H \times \mathcal P \to \mathbb N\) tal que, para todo \(\varepsilon, \delta \in (0, 1)\), todo \(h \in \mathcal H\) e todo \(\mathcal D \in \mathcal P\), se \(m \ge m^{\mathrm{CON}}_{\mathcal H}(\varepsilon, \delta, h, \mathcal D)\), então, com probabilidade pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), \(L_{\mathcal D}(A(S)) \le L_{\mathcal D}(h) + \varepsilon\). Se \(\mathcal P\) é o conjunto de todas as distribuições, \(A\) é **universalmente consistente** em relação a \(\mathcal H\).

Aqui \(Z\) é o conjunto dos pares de mensagem e rótulo, \(\mathcal X \times \{0,1\}\). A única mudança em relação ao aprendizado não uniforme é o \(\times \mathcal P\) a mais: o tamanho da amostra pode ler a distribuição também. Então um aprendiz não uniforme para \(\mathcal H\) é universalmente consistente para ela (é só \(m^{\mathrm{CON}}\) ignorar \(\mathcal D\)).

A volta não vale. Faça o **Memorize** devolver, para uma mensagem \(x\), o rótulo da maioria das cópias de \(x\) na sequência de treino, e um rótulo padrão fixo se \(x\) nunca apareceu. Sobre qualquer domínio enumerável com um conjunto finito de rótulos, o Memorize é universalmente consistente para a classe de todos os classificadores. Só que, num domínio infinito, essa classe não é nem aprendível não uniformemente, como a lição 7a mostrou. Então consistência é estritamente mais fraca, e o vilão da lição 1 cumpre essa promessa.

Por que o Memorize chega lá no fim? Pegue primeiro o caso sem ruído. O Memorize só pode errar em mensagens que nunca viu, então o risco verdadeiro é no máximo a probabilidade das não vistas, a **massa não vista** (*missing mass*). A média dessa massa é

::: formula
\[ \part{mean}{\mathbb E_{S}\Big[\sum_{x} \mathcal D(x)\, \mathbb 1[x \notin S]\Big]} = \part{sum}{\sum_x} \part{prob}{\mathcal D(x)} \part{missed}{\big(\part{once}{1 - \mathcal D(x)}\big)^{m}}. \]

```python
def missing(p, m):
    missed = [<<missed|<<once|(1 - q)>>**m>> for q in p]
    return <<sum|sum>>(<<prob|q>> * x for q, x in zip(p, missed))

geometric = [2.0 ** -x for x in range(1, 200)]
<<mean|print(round(missing(geometric, 10), 4))>>
```

```text
0.1312
```

- once: A chance de um sorteio não ser a mensagem \(x\).
  Here: \(1/2\) para a mensagem mais comum, que chega metade das vezes.
- missed: Ficou de fora nos \(m\) sorteios, que são independentes.
  Here: \((1/2)^{10}\), cerca de um em mil.
- prob: Dê a cada mensagem o peso da frequência com que ela chega.
  Here: \(0.5 \times 0.5^{10} = 0.0005\). A mensagem 4, com \(1/16\), acrescenta 0,033.
- sum: Some sobre todas as mensagens.
  Here: as mensagens de 1 a 199 de um fluxo em que a mensagem \(x\) tem probabilidade \(2^{-x}\).
- mean: A massa não vista esperada. \(\mathbb 1[x \notin S]\) vale 1 quando \(x\) não está entre as mensagens de treino. A média de uma soma é a soma das médias, e a média dessa indicadora é a chance de \(x\) ficar de fora.
  Here: 0,1312 depois de 10 rótulos.
- all: As mensagens não vistas pesam, em média, a probabilidade de cada uma vezes a chance de ela ficar de fora \(m\) vezes seguidas.
:::

Num domínio enumerável, essa média vai para 0 quando \(m\) cresce: separe um número finito de mensagens que carregam toda a probabilidade, menos 0,01. O resto soma no máximo 0,01, seja qual for \(m\), e cada um dos termos separados, que são finitos, desaparece. Mas a *velocidade* disso depende inteiramente de \(\mathcal D\).

A definição pede mais que uma média: “com probabilidade pelo menos \(1 - \delta\)”. Daí até lá é um pulo. Um risco nunca é negativo, então, se a média do risco é minúscula, o risco raramente é grande (desigualdade de Markov: \(\mathbb P[\text{risco} > \varepsilon] \le \text{média}/\varepsilon\)).

Com rótulos ruidosos, falta mais uma ideia. Compare o Memorize com o preditor ótimo de Bayes da lição 3, que classificador nenhum supera. Uma mensagem daquele grupo finito é rotulada muitas e muitas vezes, então o voto da maioria acaba se firmando no rótulo mais provável (quando dois rótulos empatam como mais prováveis, tanto faz um ou outro). O resto pesa no máximo 0,01. Então a média do quanto o Memorize passa do risco de Bayes vai para 0. Essa diferença também nunca é negativa, e Markov termina o serviço.

```python
def missing(p, m):
    return sum(q * (1 - q) ** m for q in p)

geometric = [2.0 ** -x for x in range(1, 200)]
for m in (10, 100, 1000):
    g = round(missing(geometric, m), 4)
    print(m, g, round((1 - 1e-6) ** m, 4))
```

Ele imprime `10 0.1312 1.0`, `100 0.0143 0.9999` e `1000 0.0014 0.999`. A última coluna é um fluxo com um milhão de mensagens igualmente prováveis: depois de 1.000 rótulos, o Memorize não viu quase nada. A consistência promete que um dia o aprendiz dá conta de qualquer fluxo, e nunca diz quando.

**Por que isso não derruba o No-Free-Lunch?** A lição 5 provou que nenhum aprendiz aprende todos os classificadores num domínio infinito. Repare na ordem das escolhas. O No-Free-Lunch diz: para todo aprendiz e todo \(m\), existe uma distribuição e uma rotulagem em que o aprendiz, com \(m\) exemplos, tem boa chance de falhar. A consistência diz: para toda distribuição e rotulagem, existe um \(m\), que depende das duas, a partir do qual o Memorize tem boa chance de acertar. Um fixa \(m\) primeiro e depois escolhe um mundo ruim. O outro fixa o mundo primeiro e depois escolhe \(m\).

[[diagram:quantifiers]]
:::

::: fold Qual dos três tipos de aprendizado você quer?
Há três promessas na mesa. O PAC dá um único número de rótulos para toda hipótese e toda distribuição. O não uniforme deixa o número depender da hipótese, e a consistência, da distribuição também. Ponha cada um para trabalhar no suporte.

**O filtro foi um fiasco. E agora?** Com um aprendiz PAC, você consegue limitar o erro de estimação, então o que sobrar é culpa da classe: arranje uma classe melhor. Com um não uniforme, você volta para os seus pesos. Já o aprendiz consistente só dá de ombros: não sabe nem dizer quantos rótulos a mais resolveriam.

**Dá para assinar embaixo deste filtro hoje?** Com PAC ou não uniforme, dá: risco empírico mais um termo que você calcula. A consistência não oferece termo nenhum. (Rótulos guardados à parte, um conjunto de validação, sempre conseguem estimar o risco, e isso fica para mais adiante.)

**Para quantos rótulos o suporte deve fazer orçamento?** Só o PAC dá um número de antemão para empatar com o melhor da classe, e esse melhor ainda pode ser ruim. Os outros dois precisariam conhecer a melhor hipótese, e a consistência, o fluxo de mensagens também.

**Onde entra o que eu sei?** No PAC: na classe, aprendida por ERM (e o No-Free-Lunch diz que em algum lugar tem que entrar). No não uniforme: nos pesos, aprendidos por SRM. Isso é uma mão na roda para a **seleção de modelos**: se você trava o tamanho em 6, o ERM faz overfitting (a tabela de 30 rótulos da lição 7a), se trava em 1, faz underfitting, e o SRM deixa os dados escolherem, ao preço de um pouco mais de erro de estimação. O outro preço é que você não sabe mais de antemão de quantos rótulos precisa. Na consistência não tem onde colocar o que você sabe. O Memorize não sabe nada.

**Um aprendiz consistente não é mais seguro, já que no fim ele chega ao risco de Bayes?** “No fim” pode demorar mais do que o seu e-mail vai durar. E dá para enxertar consistência em quase qualquer aprendiz: num domínio enumerável com um conjunto finito de rótulos, rode um aprendiz não uniforme, pedindo mais confiança à medida que os rótulos se acumulam, e só fique com a resposta desse aprendiz se a cota estiver abaixo de um limiar que vai encolhendo até 0. (Deixe a chance de falha encolher devagar o bastante para que a cota ainda consiga acompanhar.) Senão, volte para o Memorize. O resultado é consistente para qualquer classificador.
:::

### Onde o pessoal escorrega

**“Descrição mais curta é mais verdadeira.”** Não: falta dizer em que linguagem ela é curta.

**“Vou escolher a linguagem em que o meu vencedor fica curto.”** Só se for antes dos rótulos. Depois deles, a cota da união vai cobrir fatias que você nunca distribuiu.

**“O MDL é sempre melhor que o SRM.”** Não: no suporte é verdade. Na caixa principal, com 1.000 rótulos, o SRM com os pesos assinados certifica \(f\) com 0,1938, enquanto o melhor certificado do MDL é 0,2227, para a lista de três perguntas: os 29 bits de \(f\) custam mais que a fatia do tamanho 5.

### Mão na massa

::: fold O desafio: o MDL só com a biblioteca padrão
Comece pela sua solução do exercício de código da lição 7a: `predict`, `draw`, `lists` e `true_risk` vêm sem mudar nada.

```python
import itertools
import math
import random
from collections import Counter

TRUTH = (((3, 1), (1, 0), (2, 1), (5, 0), (4, 1)), 0)
HELP = (((20, 1), (3, 1)), 0)

def predict(h, x): ...
def draw(m, seed, d=6, noise=0.1): ...
def lists(n): ...
def true_risk(h, d=6, noise=0.1): ...
def code_len(h): ...
def mdl(S, delta=0.05, n_max=6): ...

if __name__ == "__main__":
    assert code_len(TRUTH) == 29 and code_len(HELP) == 18
    assert sum(2.0 ** -code_len(h) for h in lists(4)) <= 1
    value, h = mdl(draw(100, 7))
    assert code_len(h) == 7 and round(value, 4) == 0.4012
    value, h = mdl(draw(1000, 7))
    assert code_len(h) == 15 and round(value, 4) == 0.2227
    assert round(true_risk(h), 3) == 0.125
    print("all asserts pass")
```

1. `code_len` é o comprimento de descrição do código das listas de “Escreva em bits”.
2. `mdl` procura em todas as listas sobre as features de 1 a `n_max` e devolve `(value, h)`. Neste fluxo isso é exato: uma pergunta sobre uma feature posterior nunca dispara, então só acrescenta bits.
3. Reproduza a escadinha do MDL na caixa principal: 2 bits com 30 rótulos, 7 com 100, 15 com 300 e com 1.000, e 29 com 3.000.
4. Mais difícil: o suporte. Sorteie as features de 1 a 6 e depois a 20, nessa ordem, com um único gerador, rotule com `HELP` e procure nas listas sobre essas sete features. Força bruta é lenta, são mais de dois milhões de listas, então aproveite os prefixos: faça recursão nas perguntas, levando junto as mensagens em que nenhuma pergunta disparou ainda. Com a semente 7 e 1.500 rótulos, o MDL deve entregar uma lista de 18 bits.
:::

::: fold Uma solução, e a busca do suporte
Tente a sua primeiro. Um assert que você fez passar dá muito mais gosto que um copiado.

```python
import itertools
import math
import random

TRUTH = (((3, 1), (1, 0), (2, 1), (5, 0), (4, 1)), 0)

def predict(h, x):
    tests, default = h
    for j, b in tests:
        if x[j - 1]:
            return b
    return default

def draw(m, seed, d=6, noise=0.1):
    rng, S = random.Random(seed), []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(d))
        flip = rng.random() < noise
        S.append((x, predict(TRUTH, x) ^ int(flip)))
    return S

def lists(n):
    for k in range(n + 1):
        for feats in itertools.permutations(range(1, n + 1), k):
            for labels in itertools.product((0, 1), repeat=k):
                for default in (0, 1):
                    yield tuple(zip(feats, labels)), default

def true_risk(h, d=6, noise=0.1):
    X = list(itertools.product((0, 1), repeat=d))
    off = sum(predict(h, x) != predict(TRUTH, x) for x in X)
    p = off / len(X)
    return noise + (1 - 2 * noise) * p

def code_len(h):
    tests, _ = h
    return sum(2 + 2 * j.bit_length() - 1 for j, b in tests) + 2

def mdl(S, delta=0.05, n_max=6):
    counts = {}
    for x, y in S:
        counts.setdefault(x, [0, 0])[y] += 1
    best = (math.inf, None)
    for h in lists(n_max):
        wrong = sum(c[1 - predict(h, x)]
                    for x, c in counts.items())
        top = code_len(h) + math.log(2 / delta)
        gap = math.sqrt(top / (2 * len(S)))
        value = wrong / len(S) + gap
        if value < best[0]:
            best = (value, h)
    return best

for m in (30, 100, 300, 1000, 3000):
    value, h = mdl(draw(m, 7))
    print(m, code_len(h), round(value, 4))
```

Ele imprime `30 2 0.5746`, `100 7 0.4012`, `300 15 0.3098`, `1000 15 0.2227` e `3000 29 0.1718`: a escadinha dos bits.

No suporte, leve adiante só as mensagens que nenhuma pergunta pegou ainda. Cada pergunta nova resolve de uma vez por todas as mensagens em que ela dispara.

```python
import math
import random

def help_desk(m, seed):
    rng, S = random.Random(seed), []
    for _ in range(m):
        x = {j: rng.random() < 0.5
             for j in (1, 2, 3, 4, 5, 6, 20)}
        y = int(x[20] or x[3])
        S.append((x, y ^ int(rng.random() < 0.1)))
    return S

def mdl_help(S, delta=0.05):
    best = (math.inf, 0, None)

    def search(left, tests, used, wrong, bits):
        nonlocal best
        junk = sum(y for x, y in left)
        for default, miss in ((0, junk), (1, len(left) - junk)):
            top = bits + 2 + math.log(2 / delta)
            fit = (wrong + miss) / len(S)
            value = fit + math.sqrt(top / (2 * len(S)))
            if value < best[0]:
                best = (value, bits + 2, (tests, default))
        for j in (20, 1, 2, 3, 4, 5, 6):
            if j in used:
                continue
            fired = [(x, y) for x, y in left if x[j]]
            rest = [(x, y) for x, y in left if not x[j]]
            ones = sum(y for x, y in fired)
            for b in (0, 1):
                miss = ones if b == 0 else len(fired) - ones
                search(rest, tests + ((j, b),), used | {j},
                       wrong + miss,
                       bits + 2 * j.bit_length() + 1)

    search(S, (), frozenset(), 0, 0)
    return best

print(mdl_help(help_desk(1500, 7)))
```

Ele imprime `(0.17302721026062567, 18, (((20, 1), (3, 1)), 0))`: a lista de 18 bits do suporte, certificada com 0,1730.
:::
