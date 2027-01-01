# Não existe almoço grátis

## O filtro do Theo, que acredita em tudo

Você ficou sem resposta para o Theo, mas o Theo não ficou esperando. Na segunda, colocou o próprio filtro no ar, e ao meio-dia um usuário já tinha escrito: “Por que tem um FREE CRUISE, CLICK HERE na minha caixa de entrada?”

O Theo não se preocupou. “Essas suas classes de hipóteses, todas tão cuidadosas”, ele disse, “você fica decidindo de antemão no que o aprendiz (o programa que aprende com os exemplos) tem direito de acreditar. O meu filtro não descarta nada, todo jeito possível de rotular toda mensagem possível está na mesa. Viés nenhum! E não venha me dizer que o aprendiz precisa ver todas as mensagens que existem, porque o filtro se vira com muito menos e-mail que isso.”

O Theo chamou a criação dele de **filtro universal**, e você tem que admitir que o discurso é bom. Toda classe que você escolheu até aqui foi uma aposta, e a lição 1 mostrou quanto custa apostar errado. Um filtro que não aposta não tem como perder a aposta.

O cruzeiro passou por um motivo bem sem graça. O filtro do Theo repete o rótulo de qualquer mensagem que já viu e diz ok para tudo o que é novo. “Tudo bem”, disse o Theo, “esse chute foi preguiçoso. Um aprendiz mais esperto acertaria.”

Será que algum aprendiz acerta *toda* tarefa? A gente vai chamar de **aprendiz universal** um aprendiz que, com uma só quantidade \(m\) de exemplos rotulados, muito menor que a quantidade de mensagens, se sai bem seja qual for a verdade. Se existir um, o Theo ganha e você pode parar de se preocupar com classes, mas, se não existir, você deve uma prova ao Theo.

## Um duelo com quatro mensagens

Vamos encolher a sala de correio até dar para conferir tudo na mão. São duas features, F (o assunto diz “FREE”) e L (tem um link), e com elas dá para montar quatro mensagens, 00, 01, 10 e 11, todas com a mesma chance de chegar. Os usuários rotulam \(m = 2\) delas, sorteadas ao acaso, e a mesma pode sair duas vezes.

Agora, o duelo: o Theo mostra o aprendiz dele, e depois **você** escolhe o **alvo** \(f\): a regra secreta que diz quais das quatro mensagens são spam. O alvo, junto com a frequência com que cada mensagem chega, é a **tarefa** de aprendizado. Você pode estudar o aprendiz do Theo antes, e a graça é essa, porque você está caçando uma tarefa em que ele falha.

O primeiro aprendiz dele é o memorizador da lição 1: mensagem vista recebe o rótulo de volta, mensagem inédita recebe ok.

::: guess
Qual alvo pega mais pesado com o memorizador?

- Tudo é ok: Esse o memorizador leva de graça, porque ele diz ok para tudo e não erra nunca.
- Spam exatamente quando o assunto diz FREE: Bem pensado, agora o memorizador erra as mensagens com FREE que não viu, mas as outras inéditas ele ainda acerta de graça. Dá para tirar isso dele também?
+ Tudo é spam: Isso, agora toda mensagem que o memorizador não viu é um erro.
- Tanto faz, ele só não viu o bastante: O quanto o memorizador viu é igual para qualquer alvo. O que muda é quanto custa chutar ok.

---

Com tudo sendo spam, o risco verdadeiro é simplesmente a fração das quatro mensagens que ele não viu. Há \(4 \times 4 = 16\) sorteios igualmente prováveis de duas mensagens:

| os dois sorteios | quantos dos 16 | mensagens inéditas | risco verdadeiro |
|---|---|---|---|
| a mesma duas vezes, como 01, 01 | 4 | 3 | 3/4 |
| duas diferentes, como 01, 10 | 12 | 2 | 2/4 |

Na média dos 16 sorteios: \((4 \cdot \tfrac34 + 12 \cdot \tfrac24)/16 = 9/16 = 0.5625\). Pior que jogar uma moeda.
:::

Tire a média do risco verdadeiro em todos os sorteios que o aprendiz poderia receber, como você faria aqui com os 16, e sai um número só para a tarefa inteira: quanto esse aprendiz erra em e-mail novo, contando junto os sorteios de sorte e os de azar. Esse número tem um nome que você vai usar a lição toda, o **risco verdadeiro esperado**.

O Theo fez um remendo. O segundo aprendiz dele, o **da maioria**, deixa os rótulos votarem: se a maior parte dos rótulos que viu diz spam, as inéditas são spam, e, caso contrário, ok. Contra “tudo é spam”, agora o da maioria é perfeito. Então você trocou de alvo, para “spam exatamente quando o assunto diz FREE”, e contou de novo:

| os dois sorteios | quantos dos 16 | o da maioria diz, para as inéditas | risco verdadeiro |
|---|---|---|---|
| os dois spam | 4 | spam, erra as duas mensagens ok | 2/4 |
| os dois ok | 4 | ok, erra as duas mensagens spam | 2/4 |
| um de cada | 8 | empate, então ok, erra uma mensagem spam | 1/4 |

Isso dá um risco verdadeiro esperado de \((4 \cdot \tfrac24 + 4 \cdot \tfrac24 + 8 \cdot \tfrac14)/16 = 0.375\), e é o pior que você consegue fazer com ele. É melhor que os 0,5625 do memorizador, mas mesmo assim você achou uma tarefa em que o da maioria erra mais de um terço das vezes.

“Mais duro na queda”, disse o Theo, todo satisfeito. “Então, no geral, é o melhor aprendiz. Óbvio.”

Óbvio?

::: /guess

::: fold “Tarefa”, “risco verdadeiro” ou “ERM” enferrujados? Os lembretes, com as fórmulas
**A tarefa.** Uma **tarefa de aprendizado** é o jeito como o e-mail rotulado chega: uma distribuição \(\mathcal D\) sobre pares \((x, y)\). Aqui, \(x\) vem do **domínio** \(\mathcal X\), o conjunto de todas as mensagens que um dia podem chegar, e \(y\) é 1 para spam ou 0 para ok.

**Risco verdadeiro.** O **risco verdadeiro** de uma hipótese \(h\) é a chance de ela rotular errado o próximo par que chegar. Contar um erro como 1 e um acerto como 0 é a **perda 0-1**, a única perda desta lição.

::: formula
\[ \part{risk}{L_{\mathcal D}(h)} = \part{prob}{\mathbb P_{\part{draw}{(x,y) \sim \mathcal D}}\left[\part{wrong}{h(x) \neq y}\right]}. \]

```python
C = ["00", "01", "10", "11"]
f = dict(zip(C, (0, 0, 1, 1)))
h = dict(zip(C, (0, 1, 0, 1)))
<<risk|L_D>> = <<prob|sum(<<wrong|h[x] != f[x]>> <<draw|for x in C>>) / len(C)>>
print(L_D)
```

```text
0.5
```

- wrong: O erro: o rótulo que \(h\) dá à mensagem \(x\) é diferente do rótulo verdadeiro \(y\).
  Here: \(h\) diz spam quando tem link, e 01 é ok. Um erro.
- draw: Uma mensagem rotulada nova é sorteada de \(\mathcal D\). O código não sorteia nada, ele passa pelas quatro.
  Here: cada uma de 00, 01, 10, 11 com chance \(1/4\).
- prob: A probabilidade do erro. Como as quatro são igualmente prováveis, é uma contagem dividida por 4.
  Here: \(h\) erra a 01 e a 10, então \(2/4\).
- risk: A nota em tudo o que \(\mathcal D\) pode mandar, e não só nos exemplos que você tem na mão.
  Here: \(L_{\mathcal D}(h) = 0.5\).
- all: A chance de \(h\) errar uma mensagem nova, sorteada ao acaso.
  Here: metade do e-mail.
:::

**A sequência de treino** \(S = ((x_1, y_1), \dots, (x_m, y_m))\) tem \(m\) exemplos sorteados **i.i.d.**, de forma independente e identicamente distribuída: cada um da mesma \(\mathcal D\), sem que um influencie o outro. A gente escreve \(S \sim \mathcal D^m\).

O **ERM** (lição 2) devolve uma hipótese com o menor número de erros em \(S\). Numa classe finita que contém a verdade, \(m \ge \log(|\mathcal H|/\delta)/\varepsilon\) exemplos levam o risco verdadeiro do ERM a no máximo \(\varepsilon\), com probabilidade de pelo menos \(1 - \delta\). Sem a verdade na classe, \(m \ge 2\log(2|\mathcal H|/\delta)/\varepsilon^2\) exemplos o deixam a menos de \(\varepsilon\) do melhor da classe (lição 4). Aqui, \(|\mathcal H|\) conta as hipóteses e \(\log\) é o logaritmo natural. Para as 16 rotulagens das quatro mensagens, com \(\varepsilon = \delta = 0.1\):

```python
import math

size, eps, delta = 2 ** 4, 0.1, 0.1
print(math.ceil(math.log(size / delta) / eps),
      math.ceil(2 * math.log(2 * size / delta) / eps ** 2))
```

Ele imprime `51 1154`. As duas garantias começam com “fixe uma classe”, e a pergunta do Theo é se precisa mesmo fixar uma. Uma classe com uma garantia desse tipo é o que a lição 3 chamou de **PAC aprendível**.
:::

## Laboratório: vença o adversário

Descubra por conta própria, num mundo um pouco maior: três features, portanto oito mensagens, e \(m = 4\) rótulos sorteados ao acaso. Você escolhe como o filtro do Theo rotula as mensagens que não viu: sempre ok (é o memorizador), sempre spam, maioria ou **vizinho mais próximo**, que copia a mensagem vista mais parecida. Agora são \(2^8 = 256\) alvos. Para cada regra, o laboratório dá a nota exata em cada um deles, sobre todas as \(8^4 = 4{,}096\) sequências de treino possíveis, e depois tira a média das 256 notas. É essa média que quer dizer “no geral”.

Primeiro o palpite: qual regra tem a menor média?

[[lab]]

## Os gêmeos

Dá empate. Toda regra tem média 0,2931 nos 256 alvos, mas toda regra também tem algum alvo que a empurra bem acima de um quarto, e o empate já tinha aparecido no seu duelo. É só dar a nota dos dois aprendizes de lá nos 16 alvos:

| aprendiz | pior alvo | média nos 16 alvos |
|---|---|---|
| memorizador | 0,5625 | 0,28125 |
| maioria | 0,375 | 0,28125 |

Os pontos fracos são diferentes, mas a média é a mesma até a última casa. O motivo é este, e você já viu o truque antes.

Volte às quatro mensagens. Digamos que os dois sorteios foram 01 e 10, então 00 e 11 ficaram sem ser vistas. Olhe para a 11. Pegue qualquer alvo e faça o **gêmeo** dele: os mesmos rótulos em toda parte, menos na 11, que vem com o rótulo trocado. Agora entregue os dois ao aprendiz.

[[diagram:pairing]]

O aprendiz não consegue distinguir os gêmeos. Os dois concordam em todas as mensagens que foram mostradas, então o aprendiz recebe exatamente os mesmos exemplos e devolve exatamente a mesma hipótese. Essa hipótese diz uma coisa sobre a 11, só que um gêmeo diz spam ali e o outro diz ok. **Então, em exatamente um dos dois, o aprendiz erra a 11.**

A lição 1 trocava o rótulo de uma mensagem inédita para juntar hipóteses em pares. Aqui a mesma troca junta alvos em pares. Os 16 alvos se dividem em 8 pares, cada par pega o aprendiz uma vez, então **numa mensagem inédita, exatamente metade de todos os alvos o pega no erro**. E repare que o argumento nunca perguntou como o aprendiz funciona. Pode ser maioria, vizinho mais próximo, rede neural ou bola de cristal: se a resposta depende só dos exemplos que o aprendiz viu, os gêmeos pegam o aprendiz no erro.

Agora é só contar. Dois sorteios mostram no máximo duas mensagens diferentes, então pelo menos metade das quatro continua inédita. Nessas mensagens inéditas, metade dos alvos pega o aprendiz, e metade de pelo menos metade é pelo menos um quarto.

**Na média de todos os alvos, o risco verdadeiro esperado de qualquer aprendiz é de pelo menos \(1/4\).** Um aprendiz que também erra mensagens vistas só piora. Por isso o empate exato só vale para aprendiz que repete os rótulos que viu, como todos estes fazem. E o 0,2931 do laboratório fica um pouco acima de um quarto por um motivo: os sorteios podem se repetir, e aí sobra mais da metade que o aprendiz não viu.

::: fold Deixe o Python dar nota aos dois aprendizes nos 16 alvos
Um alvo é escrito como a tupla \((f(00), f(01), f(10), f(11))\), com 1 para spam. O programa imprime, para cada aprendiz, a média nos alvos, a pior nota e o alvo que a provoca. (No Python, os decimais levam ponto no lugar da vírgula.)

```python
import itertools

C = ["00", "01", "10", "11"]
targets = list(itertools.product([0, 1], repeat=4))
sequences = list(itertools.product(C, repeat=2))

def memorizer(S):
    return lambda x: dict(S).get(x, 0)

def majority(S):
    vote = int(2 * sum(y for _, y in S) > len(S))
    return lambda x: dict(S).get(x, vote)

def expected_risk(A, f):
    g = dict(zip(C, f))
    return sum(A([(x, g[x]) for x in xs])(c) != g[c]
               for xs in sequences for c in C) / (16 * 4)

for A in (memorizer, majority):
    r = {f: expected_risk(A, f) for f in targets}
    worst = max(r, key=r.get)
    print(sum(r.values()) / 16, r[worst], worst)
```

Ele imprime

```
0.28125 0.5625 (1, 1, 1, 1)
0.28125 0.375 (0, 0, 1, 1)
```
:::

::: fold Por que o laboratório deu acima de 1/4
Quando o aprendiz acerta as mensagens que viu, a média dele nos alvos é metade da fração esperada de mensagens que não viu. Essa fração depende só dos sorteios, nunca do aprendiz, e é por isso que todas as regras do laboratório deram o mesmo número. Com \(m\) sorteios entre \(2m\) mensagens igualmente prováveis:

::: formula
\[ \part{all2}{\part{half}{\tfrac12} \part{never}{\left(\part{miss}{1 - \part{hit}{\tfrac{1}{2m}}}\right)^{m}}} \]

```python
m = 2
hit = <<hit|1 / (2 * m)>>
miss = <<miss|1 - hit>>
never = <<never|miss ** m>>
print(never, <<all2|<<half|0.5 *>> never>>)
```

```text
0.5625 0.28125
```

- hit: A chance de um sorteio cair numa certa mensagem.
  Here: \(1/4\).
- miss: A chance de esse sorteio não cair naquela mensagem.
  Here: \(3/4\).
- never: Nenhum dos \(m\) sorteios cai na mensagem. Os sorteios são independentes, então as chances se multiplicam.
  Here: \((3/4)^2 = 9/16\).
- half: Uma mensagem inédita está errada para metade dos alvos.
  Here: metade de \(9/16\).
- all2: A média, em todos os alvos, do risco verdadeiro esperado do aprendiz.
  Here: \(9/32 = 0.28125\), o número do duelo.
:::

A força bruta concorda, aqui com o memorizador em domínios de 2, 4, 6 e 8 mensagens:

```python
import itertools

def average_over_targets(m):
    C = range(2 * m)
    targets = list(itertools.product([0, 1], repeat=2 * m))
    sequences = list(itertools.product(C, repeat=m))
    wrong = sum(f[c] != (f[c] if c in xs else 0)
                for f in targets for xs in sequences for c in C)
    return wrong / (len(targets) * len(sequences) * len(C))

for m in (1, 2, 3, 4):
    formula = (1 - 1 / (2 * m)) ** m / 2
    print(m, round(average_over_targets(m), 4), round(formula, 4))
print(round(0.5 * 2.718281828 ** -0.5, 4))
```

Ele imprime

```
1 0.25 0.25
2 0.2812 0.2812
3 0.2894 0.2894
4 0.2931 0.2931
0.3033
```

Conforme \(m\) cresce, a média sobe na direção de \(e^{-1/2}/2 \approx 0.3033\) e nunca cai abaixo de um quarto. A chance de um sorteio não cair na mensagem vai encostando em 1 enquanto o expoente cresce na mesma velocidade, e \((1 - \frac{1}{2m})^m\) se acomoda em \(e^{-1/2} = 1/\sqrt e \approx 0.6065\).
:::

## Nenhum aprendiz ganha em todo lugar

Você tem uma média, mas o Theo quer uma tarefa, um mundo de verdade em que o filtro dele falhe. Ir de uma coisa à outra é o passo em que o pessoal escorrega, porque há duas médias empilhadas, uma nos alvos e outra nas sequências de treino. Então vamos fazer tudo pequeno o bastante para enxergar as duas ao mesmo tempo.

São duas mensagens, A e B, e **um** rótulo só. Isso dá quatro alvos (ok ou spam para cada mensagem) e dois sorteios possíveis, A ou B. Cada par de alvo e sorteio dá um risco verdadeiro, então a história toda cabe numa grade de oito células.

::: pencil
Invente um aprendiz: seja o que for que mostrem a ele, diga o que ele responde na outra mensagem. (Uma opção: ele repete o rótulo que viu.) Preencha as oito células com o risco verdadeiro dele. Depois tente achar um aprendiz em que as quatro linhas tenham média abaixo de \(1/4\).

:::: answer Confira
Este é o aprendiz que copia na outra mensagem o rótulo que viu:

| alvo (A, B) | viu A | viu B | média da linha |
|---|---|---|---|
| ok, ok | 0 | 0 | 0 |
| ok, spam | 1/2 | 1/2 | 1/2 |
| spam, ok | 1/2 | 1/2 | 1/2 |
| spam, spam | 0 | 0 | 0 |
| **média da coluna** | **1/4** | **1/4** | |

Duas linhas ficam em 1/2, então pode parar de procurar um aprendiz com todas as linhas abaixo de 1/4. Em cada coluna, os quatro alvos são dois pares de gêmeos na mensagem não mostrada, e cada par pega você uma vez, então metade dos alvos pega o seu aprendiz errando em metade do e-mail, e toda coluna tem média de pelo menos 1/4, seja o que for que você tenha inventado.
::::
:::

Leia a grade de dois jeitos. **Coluna por coluna:** fixe o que foi mostrado ao aprendiz, tire a média nos alvos, e os gêmeos dão pelo menos 1/4 em toda coluna. Então a grade inteira tem média de pelo menos 1/4. **Linha por linha:** fixe um alvo e tire a média nos sorteios, que é o risco verdadeiro esperado daquela tarefa. A média das quatro linhas é a média da grade inteira, a mesma que as colunas deram, então a das linhas também é de pelo menos 1/4.

E quatro números com média de pelo menos 1/4 não podem estar todos abaixo disso. **Alguma linha, alguma tarefa, dá ao seu aprendiz um risco verdadeiro esperado de pelo menos 1/4.** Essa é a prova inteira. A prova geral é igual, com uma grade maior e mais conta.

A ordem importa: primeiro você entrega o aprendiz, e só depois alguém examina o aprendiz e escolhe a linha.

Falta uma coisa: um risco *esperado* é uma média nas sequências de treino, mas o Theo só vai receber uma sequência. Será que um quarto na média não pode vir de desastres raros, com quase todo sorteio indo bem? Chame de “sorteio ruim” aquele em que o risco verdadeiro é de pelo menos \(1/8\).

::: guess
O risco médio é de pelo menos 1/4 e nenhum risco passa de 1. Os sorteios ruins podem ser raros até que ponto?

- Raros o quanto você quiser, desde que sejam desastrosos: Nem o pior desastre passa de um risco de 1.
+ Pelo menos 1 sorteio em cada 7: Isso. Olha os sete aqui embaixo.
- Pelo menos 1 sorteio em cada 4: Seria assim se um sorteio bom tivesse risco exatamente 0. Um sorteio bom pode chegar a quase 1/8, e isso ajuda a média a subir.
- Pelo menos metade deles: Um desastre pesa muito, então dá para fechar a conta com menos sorteios ruins.

---

Imagine sete bilhetes de rifa, um para cada um de sete sorteios igualmente prováveis. Um é o desastre total, com risco 1. Nos outros seis, o risco fica um tiquinho abaixo de \(1/8\). Se fosse exatamente \(1/8\), a média daria \((1 + 6 \cdot \tfrac18)/7 = \tfrac14\), na medida. Como os seis ficam um tiquinho abaixo, o desastre precisa sair um tiquinho mais que 1 vez em 7. Se o desastre sair visivelmente menos que isso, não há como a média chegar a um quarto. Portanto, **os sorteios ruins acontecem pelo menos uma vez em cada sete**.
:::

Junte os dois passos e você tem o **teorema No-Free-Lunch**, aquele que a lição 1 prometeu:

**Pegue qualquer aprendiz (qualquer função de exemplos para regras) e dê a ele menos exemplos que a metade do número de mensagens que existem. Há uma tarefa que uma regra resolve perfeitamente e, mesmo assim, com chance de pelo menos 1 em 7, o seu aprendiz devolve uma regra que erra pelo menos 1/8 do e-mail.**

::: /guess

::: talk
**Theo:** O meu filtro não tem viés. Ele não descarta nada!

**Você:** Então o que faz o filtro dizer spam para uma mensagem que nunca viu?

**Theo:** Um critério de desempate. Dos espertos. Vou escolher um bom.

**Você:** Um critério de desempate é um chute sobre o mundo. É o seu viés.

**Theo:** Então vou chutar bem.

**Você:** Em que mundo? O da maioria é perfeito quando tudo é spam e fraco quando spam quer dizer FREE. Todo chute tem um mundo assim.

**Theo:** Então você também está apostando.

**Você:** Estou. A diferença é que eu anoto a minha aposta e chamo de classe.
:::

Repare no que o teorema não diz. Não diz que todo aprendiz é ruim em toda tarefa: o memorizador é impecável quando a resposta é sempre ok. Não diz que a tarefa ruim é difícil: um aprendiz que já contava com ela resolve sem exemplo nenhum. E não diz nada sobre o *seu* e-mail. Diz que, para cada aprendiz, separadamente, existe uma tarefa ruim.

::: cauliflower
O próximo bloco dobrado é o trecho mais comprido da lição: a mesma prova para qualquer domínio e qualquer \(m\), com todos os índices. Na primeira leitura, pode pular. Mas você já tem as três ideias da prova: os gêmeos, os dois jeitos de tirar a média e os sete bilhetes.
:::

::: fold A prova completa, em sete passos
**O enunciado exato.**

**Teorema (No-Free-Lunch).** Tome os rótulos spam ou ok, a perda 0-1, um domínio \(\mathcal X\), qualquer aprendiz \(A\) e qualquer quantidade \(m\) de exemplos menor que \(|\mathcal X|/2\). Existe uma distribuição \(\mathcal D\) sobre mensagens rotuladas que faz estas duas coisas: alguma rotulagem \(f: \mathcal X \to \{0,1\}\) tem \(L_{\mathcal D}(f) = 0\) e, mesmo assim, treinado com \(S \sim \mathcal D^m\), o aprendiz devolve uma hipótese com \(L_{\mathcal D}(A(S)) \ge 1/8\) com probabilidade de pelo menos \(1/7\).

Aqui, um aprendiz é um algoritmo determinístico: ele leva cada sequência de treino \(S\) a uma hipótese \(A(S): \mathcal X \to \{0, 1\}\), uma função de mensagens para rótulos, e a mesma \(S\) sempre dá a mesma. \(|\mathcal X|\) conta as mensagens. \(L_{\mathcal D}(f) = 0\) diz que a tarefa é **realizável**: uma função a resolve. Um **aprendiz universal** seria um \(A\) e um \(m\) menor que metade do número de mensagens que dão risco verdadeiro pequeno, com alta probabilidade, em toda tarefa.

O duelo é este teorema em miniatura, embora o \(m = 2\) dele seja exatamente a metade de quatro, o caso de fronteira com que a própria prova trabalha. Contra “tudo é spam”, o memorizador tem risco verdadeiro de pelo menos \(1/2\) em todo sorteio, então o evento ruim tem probabilidade 1:

```python
import itertools

C, m = ["00", "01", "10", "11"], 2
f = dict(zip(C, (1, 1, 1, 1)))
hits = 0
for xs in itertools.product(C, repeat=m):
    seen = {x: f[x] for x in xs}
    risk = sum(seen.get(c, 0) != f[c] for c in C) / len(C)
    hits += risk >= 1 / 8
print(hits / len(C) ** m, hits / len(C) ** m >= 1 / 7)
```

Ele imprime `1.0 True`.

*Prova.* Os passos 1 e 2 montam uma família de tarefas. Os passos 3 a 6 mostram que alguma tarefa da família dá um risco verdadeiro esperado de pelo menos \(1/4\). O passo 7 transforma isso na probabilidade.

**Passo 1: uma família de tarefas com \(2m\) mensagens.** Como \(m < |\mathcal X|/2\), dá para separar \(2m\) mensagens; chame esse conjunto de \(C\) (\(C \subseteq \mathcal X\), “\(C\) é um subconjunto de \(\mathcal X\)”). Cada jeito de rotulá-las é um alvo, e cada uma das \(2m\) mensagens tem duas opções, então há \(T = 2^{2m}\) alvos \(f_1, \dots, f_T\) (16 no duelo). O alvo \(f_i\) dá a tarefa \(\mathcal D_i\), em que as mensagens de \(C\) chegam com a mesma frequência e trazem os rótulos que \(f_i\) manda.

::: formula
\[ \part{prob}{\mathcal D_i(\{(x, y)\})} = \begin{cases} \part{share}{1/|C|} & \text{se } \part{match}{y = f_i(x)}, \\ \part{other}{0} & \text{caso contrário.} \end{cases} \]

```python
C = ["00", "01", "10", "11"]
f_i = dict(zip(C, (0, 0, 1, 1)))
<<prob|D_i>> = {(x, y): <<share|1 / len(C)>> if <<match|y == f_i[x]>> else <<other|0>>
       for x in C for y in (0, 1)}
print(D_i[("10", 1)], D_i[("10", 0)], sum(D_i.values()))
```

```text
0.25 0 1.0
```

- match: O par traz o rótulo que o alvo \(i\) dá a esta mensagem?
  Here: o alvo é “spam exatamente quando FREE”, então (10, spam) bate e (10, ok) não.
- share: Um par que bate leva a parte de uma mensagem.
  Here: \(1/4\).
- other: Um par com o rótulo errado nunca chega.
  Here: (10, ok) tem probabilidade 0.
- prob: A probabilidade de a tarefa \(i\) mandar exatamente o par \((x, y)\). A chave grande lista os dois casos.
  Here: \(1/4\) para (10, spam).
- all: A tarefa \(i\) manda todas as mensagens de \(C\) com a mesma frequência, sempre com o rótulo que \(f_i\) dá a cada uma.
  Here: quatro pares de \(1/4\), que somam 1.
:::

Então \(L_{\mathcal D_i}(f_i) = 0\), e uma hipótese \(h\) erra exatamente onde discorda de \(f_i\):

::: formula
\[ \part{risk}{L_{\mathcal D_i}(h)} = \part{share}{\frac{1}{2m}} \part{sum}{\sum_{x \in C}} \part{ind}{\mathbb 1[\part{wrong}{h(x) \neq f_i(x)}]}. \]

```python
C, m = ["00", "01", "10", "11"], 2
f_i = dict(zip(C, (0, 0, 1, 1)))
h = dict(zip(C, (0, 1, 0, 1)))
<<risk|L>> = <<share|1 / (2 * m)>> * <<sum|sum(<<ind|int(<<wrong|h[x] != f_i[x]>>)>> for x in C)>>
print(L)
```

```text
0.5
```

- wrong: \(h\) e o alvo \(i\) discordam na mensagem \(x\).
  Here: \(h\) diz spam quando tem link, o alvo quando tem FREE. Eles diferem em 01 e 10.
- ind: A indicadora \(\mathbb 1[\cdot]\) vale 1 quando a afirmação de dentro é verdadeira e 0 quando não é.
  Here: 1 na 01 e na 10.
- sum: Some em todas as mensagens de \(C\): isso conta as discordâncias.
  Here: 2.
- share: Divida pelo número de mensagens, \(|C| = 2m\).
  Here: \(1/4\).
- risk: O risco verdadeiro de \(h\) na tarefa \(i\).
  Here: \(2/4 = 0.5\).
- all: Na tarefa \(i\), o risco verdadeiro é a fração de \(C\) em que \(h\) e \(f_i\) discordam.
  Here: metade.
:::

**Passo 2: a esperança é uma média nas sequências.** Em qualquer uma dessas tarefas, só as mensagens sorteadas mudam de um sorteio para outro. Então liste todos os sorteios possíveis de \(m\) mensagens de \(C\): são \(k = (2m)^m\), \(S_1, \dots, S_k\), e, num sorteio uniforme e independente, cada um tem probabilidade \((1/2m)^m = 1/k\). Escreva \(S_j^i\) para o sorteio \(S_j\) com o rótulo do alvo \(f_i\) colado em cada mensagem (o \(i\) é uma etiqueta, não uma potência). Essa é a sequência de treino que o aprendiz recebe. Com sorteios igualmente prováveis, uma esperança é uma média simples:

::: formula
\[ \part{exp}{\mathbb E_{S \sim \mathcal D_i^m}\left[L_{\mathcal D_i}(A(S))\right]} = \part{avg}{\frac1k} \part{sum}{\sum_{j=1}^{k}} \part{risk}{L_{\mathcal D_i}(\part{learn}{A(S_j^i)})}. \]

```python
import itertools

C, m = ["00", "01", "10", "11"], 2
f_i = dict(zip(C, (1, 1, 1, 1)))
S = list(itertools.product(C, repeat=m))

def risk(xs):
    h = <<learn|{c: f_i[c] if c in xs else 0 for c in C}>>
    return sum(h[c] != f_i[c] for c in C) / len(C)

<<exp|E>> = <<avg|1 / len(S)>> * <<sum|sum(<<risk|risk(xs)>> for xs in S)>>
print(E)
```

```text
0.5625
```

- learn: A hipótese que o aprendiz devolve na \(j\)-ésima sequência, rotulada pelo alvo \(i\).
  Here: o memorizador em “tudo é spam”: spam no que viu, ok no resto.
- risk: O risco verdadeiro dela na mesma tarefa.
  Here: \(3/4\) depois de um sorteio repetido, \(2/4\) depois de dois diferentes.
- sum: Some uma vez para cada sequência.
  Here: quatro riscos de \(3/4\) e doze de \(2/4\).
- avg: Divida pelo número de sequências.
  Here: \(k = 4^2 = 16\).
- exp: O risco verdadeiro esperado na tarefa \(i\): a média do que está nos colchetes, sobre sequências de treino aleatórias.
  Here: \(9/16\), como no duelo.
- all: O risco verdadeiro esperado na tarefa \(i\) é a média simples do risco verdadeiro nas \(k\) sequências.
  Here: 0,5625.
:::

**Passo 3: máximo, média, mínimo.** Escreva \([T]\) para \(\{1, \dots, T\}\), os números dos alvos, e \([k]\) do mesmo jeito. \(\max_{i \in [T]}\) é o maior valor quando \(i\) passa por todos os alvos, \(\min_{j \in [k]}\) é o menor quando \(j\) passa por todas as sequências. Um máximo é pelo menos a média, uma média é pelo menos o mínimo, e duas somas finitas podem trocar de ordem:

::: formula
\[ \begin{aligned} &\part{worst}{\max_{i \in [T]} \frac1k \sum_{j=1}^{k} \part{cell}{L_{\mathcal D_i}(A(S_j^i))}} \\ &\quad \ge \part{rows}{\frac1T \sum_{i=1}^{T} \frac1k \sum_{j=1}^{k} L_{\mathcal D_i}(A(S_j^i))} \\ &\quad = \part{cols}{\frac1k \sum_{j=1}^{k} \frac1T \sum_{i=1}^{T} L_{\mathcal D_i}(A(S_j^i))} \\ &\quad \ge \part{kind}{\min_{j \in [k]} \frac1T \sum_{i=1}^{T} L_{\mathcal D_i}(A(S_j^i))}. \end{aligned} \]

```python
import itertools

C, m = ["00", "01", "10", "11"], 2
F = list(itertools.product([0, 1], repeat=4))
Ss = list(itertools.product(C, repeat=m))

def L(f, xs):
    seen = {x: f[C.index(x)] for x in xs}
    return sum(seen.get(c, 0) != f[C.index(c)] for c in C) / 4

grid = <<cell|[[L(f, xs) for xs in Ss] for f in F]>>
by_target = [sum(row) / len(Ss) for row in grid]
by_seq = [sum(col) / len(F) for col in zip(*grid)]
print(<<worst|max(by_target)>>, <<rows|sum(by_target) / len(F)>>,
      <<cols|sum(by_seq) / len(Ss)>>, <<kind|min(by_seq)>>)
```

```text
0.5625 0.28125 0.28125 0.25
```

- cell: Uma célula da grade: o risco verdadeiro para um alvo e uma sequência.
  Here: 16 linhas por 16 colunas para o memorizador.
- worst: Tire a média de cada linha e pegue a maior: o risco verdadeiro esperado da pior tarefa.
  Here: “tudo é spam”, 0,5625.
- rows: Em vez disso, tire a média das médias das linhas. Essa média das médias não tem como passar da maior das médias.
  Here: 0,28125.
- cols: Os mesmos \(T \cdot k\) números somados na outra ordem, colunas primeiro.
  Here: 0,28125 de novo.
- kind: Fique só com a coluna mais boazinha. Nenhuma média de colunas cai abaixo dela.
  Here: uma sequência com duas mensagens diferentes, 0,25.
- all: O pior alvo é pelo menos tão ruim quanto o alvo médio, e a média é pelo menos o que se consegue na sequência mais boazinha.
  Here: \(0.5625 \ge 0.28125 \ge 0.25\).
:::

[[diagram:averaging]]

Falta mostrar que toda coluna, a ponta direita para uma \(S_j\) fixa, tem média de pelo menos \(1/4\).

**Passo 4: fique só com as mensagens inéditas.** Fixe \(j\) e sejam \(v_1, \dots, v_p\) as mensagens de \(C\) que não estão em \(S_j\). A sequência tem \(m\) posições, então no máximo \(m\) mensagens distintas, e \(p \ge 2m - m = m\). Então, para toda \(h: C \to \{0,1\}\) e todo \(i\):

::: formula
\[ \begin{aligned} \part{full}{L_{\mathcal D_i}(h)} &= \part{all2}{\frac{1}{2m} \sum_{x \in C} \mathbb 1[h(x) \neq f_i(x)]} \\ &\ge \part{unseen}{\frac{1}{2m} \sum_{r=1}^{p} \mathbb 1[h(v_r) \neq f_i(v_r)]} \\ &\ge \part{smaller}{\frac{1}{2p} \sum_{r=1}^{p} \mathbb 1[h(v_r) \neq f_i(v_r)]}. \end{aligned} \]

```python
C, m = ["00", "01", "10", "11"], 2
f_i = dict(zip(C, (1, 1, 1, 1)))
xs = ("01", "01")
h = {c: (f_i[c] if c in xs else 0) for c in C}
v = [c for c in C if c not in xs]
p = len(v)
full = <<all2|sum(h[x] != f_i[x] for x in C) / (2 * m)>>
wrong = sum(h[x] != f_i[x] for x in v)
print(p, <<full|full>>, <<unseen|wrong / (2 * m)>>, <<smaller|wrong / (2 * p)>>)
```

```text
3 0.75 0.75 0.5
```

- full: O risco verdadeiro do passo 1.
  Here: o memorizador depois dos sorteios 01, 01, em “tudo é spam”.
- all2: Por extenso: as discordâncias em todo o \(C\), divididas por \(2m\).
  Here: \(3/4\).
- unseen: Conte só os erros em mensagens inéditas. Jogar fora parcelas que valem 0 ou 1 só pode diminuir uma soma.
  Here: os três erros eram em inéditas, então continua \(3/4\).
- smaller: Agora divida por \(2p\). Como \(p \ge m\), é dividir por pelo menos a mesma coisa.
  Here: \(p = 3\), então \(3/6\).
- all: O risco verdadeiro é pelo menos a metade da fração das mensagens inéditas que \(h\) erra.
  Here: \(0.75 \ge 0.5\).
:::

**Passo 5: de todas as mensagens inéditas para uma.** Coloque \(h = A(S_j^i)\) no passo 4, tire a média em \(i\), troque as duas somas de ordem e use “uma média é pelo menos o mínimo” em \(r\). Aqui, \(A(S_j^i)(v_r)\) é o rótulo que o aprendiz chuta em \(v_r\). Chame de **taxa de flagra** em \(v_r\) a fração dos alvos que o pegam errando ali.

::: formula
\[ \begin{aligned} &\part{avg}{\frac1T \sum_{i=1}^{T} L_{\mathcal D_i}(A(S_j^i))} \\ &\quad \ge \part{mid}{\frac{1}{2p} \sum_{r=1}^{p} \part{catch}{\frac1T \sum_{i=1}^{T} \mathbb 1[A(S_j^i)(v_r) \neq f_i(v_r)]}} \\ &\quad \ge \part{low}{\frac12 \cdot \min_{r \in [p]} \frac1T \sum_{i=1}^{T} \mathbb 1[A(S_j^i)(v_r) \neq f_i(v_r)]}. \end{aligned} \]

```python
import itertools

C, m, xs = ["00", "01", "10", "11"], 2, ("01", "01")
F = list(itertools.product([0, 1], repeat=4))
v = [c for c in C if c not in xs]

def wrong(f, c):
    g = dict(zip(C, f))
    h = {x: (g[x] if x in xs else 0) for x in C}
    return h[c] != g[c]

left = sum(sum(wrong(f, c) for c in C) / 4 for f in F) / 16
catch = <<catch|[sum(wrong(f, r) for f in F) / 16 for r in v]>>
print(<<avg|left>>, <<mid|sum(catch) / (2 * len(v))>>, <<low|0.5 * min(catch)>>)
```

```text
0.375 0.25 0.25
```

- avg: Uma coluna da grade, com a média tirada nos alvos.
  Here: depois dos sorteios 01, 01, dá \(3/8\).
- catch: A taxa de flagra numa mensagem inédita.
  Here: \(1/2\) em cada uma de 00, 10 e 11.
- mid: \(\frac{1}{2p}\sum_r\) é a metade da média nas mensagens inéditas, então isto é metade da taxa de flagra média.
  Here: \(\frac12 \cdot \frac12\).
- low: Troque a média pela mensagem inédita com a menor taxa de flagra.
  Here: \(\frac12 \cdot \frac12\) de novo.
- all: Para uma sequência fixa, o risco na média dos alvos é pelo menos a metade da menor taxa de flagra.
  Here: \(3/8 \ge 1/4 \ge 1/4\).
:::

**Passo 6: os gêmeos.** Fixe \(r\). Junte cada alvo \(f_i\) com o alvo \(f_{i'}\) que concorda com ele em todo o \(C\), menos em \(v_r\). Trocar duas vezes devolve o original, então os \(T\) alvos se dividem em \(T/2\) pares separados. Como \(v_r\) não está em \(S_j\), os gêmeos rotulam a \(S_j\) inteira do mesmo jeito, então \(S_j^i = S_j^{i'}\) e, como \(A\) é uma função da entrada, \(A(S_j^i) = A(S_j^{i'})\). O chute dele em \(v_r\) é igual a exatamente um entre \(f_i(v_r)\) e \(f_{i'}(v_r)\), porque os dois são diferentes. Portanto:

::: formula
\[ \part{pair}{\part{one}{\mathbb 1[A(S_j^i)(v_r) \neq f_i(v_r)]} + \part{twin}{\mathbb 1[A(S_j^{i'})(v_r) \neq f_{i'}(v_r)]}} = \part{total}{1}. \]

```python
C, xs, v = ["00", "01", "10", "11"], ("01", "01"), "00"
f = dict(zip(C, (1, 1, 1, 1)))
g = dict(zip(C, (0, 1, 1, 1)))

def A(S):
    return lambda x: dict(S).get(x, 0)

h = A([(x, f[x]) for x in xs])
h2 = A([(x, g[x]) for x in xs])
one = <<one|int(h(v) != f[v])>>
twin = <<twin|int(h2(v) != g[v])>>
print(one, twin, <<total|<<pair|one + twin>>>>)
```

```text
1 0 1
```

- one: O chute em \(v_r\) está errado para o alvo \(f_i\)?
  Here: “tudo é spam”, e o memorizador diz ok na 00. Errado: 1.
- twin: O mesmo chute está errado para o gêmeo? A linha no \(i'\) só marca o número dele.
  Here: o gêmeo diz que a 00 é ok. Certo: 0.
- pair: Os dois juntos.
  Here: \(1 + 0\).
- total: Sempre um, nunca zero, nunca dois.
  Here: 1.
- all: De cada par de gêmeos, exatamente um pega o aprendiz em \(v_r\).
  Here: o primeiro pega.
:::

Somando os \(T/2\) pares, dá \(T/2\), então \(\frac1T \sum_{i=1}^{T} \mathbb 1[A(S_j^i)(v_r) \neq f_i(v_r)] = \frac12\): toda taxa de flagra é de um meio. Uma conferida com um aprendiz que não segue padrão nenhum, um cara ou coroa que usa a sequência de treino como semente:

```python
import itertools, random

C = ["00", "01", "10", "11"]
targets = list(itertools.product([0, 1], repeat=4))

def A(S):
    rng = random.Random(str(S))
    return {c: rng.randint(0, 1) for c in C}

rates = set()
for xs in itertools.product(C, repeat=2):
    for v in set(C) - set(xs):
        wrong = [A([(x, f[C.index(x)]) for x in xs])[v]
                 != f[C.index(v)] for f in targets]
        rates.add(sum(wrong) / len(targets))
print(rates)
```

Ele imprime `{0.5}`.

Encadeando os passos 2, 3, 5 e 6: para todo \(j\), a média da coluna é de pelo menos \(\frac12 \cdot \frac12 = \frac14\), então o mínimo em \(j\) também é e, portanto, \(\max_{i \in [T]} \mathbb E_{S \sim \mathcal D_i^m}[L_{\mathcal D_i}(A(S))] \ge \frac14\).

**De \(C\) de volta para o \(\mathcal X\) inteiro.** Até aqui o aprendiz devolvia funções em \(C\). Pegue qualquer aprendiz \(A'\) sobre \(\mathcal X\). Em \(\mathcal D_i\), toda sequência de treino fica dentro de \(C\), e o risco verdadeiro de \(A'(S)\) depende só dos valores dele em \(C\), porque \(\mathcal D_i\) não põe probabilidade em nenhum outro lugar. Então seja \(A(S)\) o \(A'(S)\) restrito a \(C\): a cota vale para ele, e os riscos coincidem. Seja \(i^\star\) o alvo que atinge o máximo, faça \(\mathcal D = \mathcal D_{i^\star}\) e estenda \(f_{i^\star}\) ao \(\mathcal X\) inteiro do jeito que quiser, digamos, ok fora de \(C\). Chame de \(f\). Então \(L_{\mathcal D}(f) = 0\), que é a rotulagem perfeita do teorema, e \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A'(S))] \ge \frac14\).

**Passo 7: da média para uma probabilidade.** Seja \(\theta = L_{\mathcal D}(A'(S))\). Esse número é aleatório porque \(S\) é, fica em \([0,1]\) e \(\mathbb E[\theta] \ge 1/4\). Seja \(q = \mathbb P[\theta \ge 1/8]\). Os sorteios ruins contribuem com no máximo 1 cada um, os bons com menos de \(1/8\):

::: formula
\[ \part{floor}{\frac14} \le \part{mean}{\mathbb E[\theta]} \le \part{bad}{1 \cdot q} + \part{good}{\tfrac18 (1 - q)}. \]

```python
q = 1 / 7
bad = <<bad|1 * q>>
good = <<good|1 / 8 * (1 - q)>>
print(<<floor|1 / 4>>, round(<<mean|bad + good>>, 6))
```

```text
0.25 0.25
```

- bad: O máximo que os sorteios ruins conseguem somar: a frequência deles vezes o maior risco que existe.
  Here: com \(q = 1/7\), dá \(1/7\).
- good: O máximo que os outros sorteios conseguem somar: a frequência deles vezes um oitavo.
  Here: \(\frac18 \cdot \frac67\).
- mean: O risco esperado não pode passar dos dois tetos juntos.
  Here: os sete bilhetes com seis arredondados para cima, \(0.25\).
- floor: E ele tem que chegar a um quarto.
  Here: \(0.25\).
- all: O teto da média ainda precisa alcançar um quarto, e isso obriga \(q\) a ser grande o bastante.
  Here: \(q = 1/7\) alcança na conta certa.
:::

Multiplique por 8: \(2 \le 8q + 1 - q\), então \(7q \ge 1\) e \(q \ge 1/7\). Esse é o \(1/7\) que o teorema prometeu. \(\blacksquare\)

**O mesmo passo com a desigualdade de Markov.** Ela diz que uma variável aleatória \(Z\) que nunca é negativa tem \(\mathbb P[Z \ge a] \le \mathbb E[Z]/a\) para todo \(a > 0\): não dá para ela ficar muito acima da própria média com frequência. Faça \(Z = 1 - \theta\) e \(a = 7/8\). Então \(\mathbb P[\theta \le 1/8] \le (3/4)/(7/8) = 6/7\). Logo, \(\mathbb P[\theta \ge 1/8] \ge \mathbb P[\theta > 1/8] \ge 1/7\), a mesma resposta.

E só com a média não dá para subir esse \(1/7\). Um risco que é 1 com probabilidade \(1/7\) e um tiquinho abaixo de \(1/8\) no resto tem média um tiquinho abaixo de um quarto, e basta um tiquinho a mais de probabilidade no 1 para consertar.
:::

## O filtro do Theo no e-mail de verdade

“Muito bonito”, disse o Theo, “mas o meu filtro não vive de quatro mensagens. E-mail de verdade é texto de qualquer tamanho, então existem infinitas mensagens.” E “considerar tudo” quer dizer que a classe dele é *toda* função de mensagens para rótulos.

Infinitas mensagens é a pior notícia que o Theo podia ter escolhido para si mesmo. Escolha a quantidade de rótulos que quiser: o domínio sempre tem mais que o dobro disso em mensagens, então o teorema se aplica e entrega uma tarefa, resolvida perfeitamente por uma hipótese do próprio Theo, em que o filtro dele erra pelo menos um oitavo do e-mail pelo menos uma vez em cada sete. **A classe de todas as funções num domínio infinito não é PAC aprendível.** Não existe “e-mail rotulado suficiente”.

::: fold O enunciado exato, e a prova por contradição
A definição da lição 3: uma classe \(\mathcal H\) é **PAC aprendível** se existem uma função \(m_{\mathcal H}: (0,1)^2 \to \mathbb N\) e um aprendiz tais que, para cada \(\varepsilon, \delta \in (0,1)\), cada distribuição sobre \(\mathcal X\) e cada rotulagem \(f\) para a qual alguma hipótese de \(\mathcal H\) tem risco verdadeiro zero, o aprendiz, rodando com \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) exemplos i.i.d., devolve uma hipótese com risco verdadeiro de no máximo \(\varepsilon\), com probabilidade de pelo menos \(1 - \delta\). Em palavras: a quantidade de exemplos pode depender da acurácia e da confiança que você pede, **nunca da tarefa**.

**Corolário.** Quando existem infinitas mensagens, a classe \(\mathcal H\) de todas as funções de \(\mathcal X\) em \(\{0,1\}\) não é PAC aprendível.

*Prova.* Suponha que seja, e peça ao aprendiz \(A\) da definição mais do que o teorema permite: \(\varepsilon = \delta = 0.1\), abaixo de \(1/8\) e de \(1/7\). A definição dá um número \(m = m_{\mathcal H}(\varepsilon, \delta)\). Um domínio infinito tem mais que \(2m\) mensagens, então o teorema No-Free-Lunch se aplica a exatamente este \(A\) e este \(m\) e produz uma tarefa \(\mathcal D\), resolvida com risco verdadeiro zero por alguma \(f\). Essa \(f\) está em \(\mathcal H\), como toda função, então a tarefa é realizável e a promessa da definição vale para ela: \(L_{\mathcal D}(A(S)) > \varepsilon\) acontece com probabilidade de no máximo \(\delta = 0.1\). Só que o teorema diz que, com probabilidade de pelo menos \(1/7\), \(L_{\mathcal D}(A(S)) \ge 1/8 > \varepsilon\). Uma das duas é falsa, e não é o teorema. \(\blacksquare\)
:::

A saída é o que você vem fazendo o tempo todo. Use o que sabe sobre e-mail para descartar alguns mundos, e escreva esse conhecimento na forma de uma classe menor. E aí aparece a pergunta de verdade: se a classe de todas as funções é rica demais, **até que ponto uma classe deve ser rica?**

## Dois jeitos de errar

Comece pequeno. No mundo de quatro mensagens, seja a verdade “spam quando tem FREE ou link”, de modo que só a 00 é ok. Dê ao aprendiz uma classe de três hipóteses:

- sempre ok,
- spam exatamente quando tem FREE,
- spam exatamente quando tem link *sem* FREE (só a 01).

A melhor das três é “spam quando tem FREE”: ela só erra a 01, um quarto do e-mail. Agora chegam dois exemplos: (01, spam) e (00, ok). A terceira hipótese acerta os dois exemplos e as outras duas erram um, então o ERM pega a terceira, que erra a 10 e a 11, ou seja, metade do e-mail.

Metade do e-mail sai errada: um quarto é culpa da classe, e o outro quarto é culpa dos dois exemplos.

[[diagram:decomposition]]

O primeiro é o **erro de aproximação** \(\varepsilon_{\mathrm{app}}\): o que até a melhor hipótese da classe erra. É o preço da aposta. O segundo é o **erro de estimação** \(\varepsilon_{\mathrm{est}}\): o quanto a escolha do ERM fica devendo para essa melhor, porque o ERM julgou com poucos exemplos.

::: formula
\[ \begin{aligned} \part{risk}{L_{\mathcal D}(h_S)} &= \part{app}{\varepsilon_{\mathrm{app}}} + \part{est}{\varepsilon_{\mathrm{est}}}, \\ &\part{adef}{\varepsilon_{\mathrm{app}} = \min_{h \in \mathcal H} L_{\mathcal D}(h)}, \\ &\part{edef}{\varepsilon_{\mathrm{est}} = L_{\mathcal D}(h_S) - \varepsilon_{\mathrm{app}}}. \end{aligned} \]

```python
C = ["00", "01", "10", "11"]
f = dict(zip(C, (0, 1, 1, 1)))
H = {"keep": (0, 0, 0, 0), "F": (0, 0, 1, 1),
     "L only": (0, 1, 0, 0)}
S = [("01", 1), ("00", 0)]

def L_D(h):
    return sum(h[C.index(x)] != f[x] for x in C) / len(C)

def L_S(h):
    return sum(h[C.index(x)] != y for x, y in S) / len(S)

h_S = min(H, key=lambda n: L_S(H[n]))
app = <<adef|min(L_D(h) for h in H.values())>>
est = <<edef|L_D(H[h_S]) - app>>
print(h_S, <<risk|L_D(H[h_S])>>, <<app|app>>, <<est|est>>)
```

```text
L only 0.5 0.25 0.25
```

- risk: \(h_S\) é uma hipótese que o ERM escolhe em \(S\), uma das que erram menos ali. Este é o risco verdadeiro dela.
  Here: o ERM escolhe “L sem FREE” (no código, `L only`; `keep` é o “sempre ok”), que erra metade do e-mail.
- adef: O menor risco verdadeiro que alguma hipótese da classe tem.
  Here: “spam quando tem FREE”, \(0.25\).
- app: Esse é o erro de aproximação.
  Here: \(0.25\).
- edef: Tudo o que o ERM perde além disso.
  Here: \(0.5 - 0.25\).
- est: Esse é o erro de estimação.
  Here: \(0.25\).
- all: O risco verdadeiro do ERM é o melhor risco verdadeiro da classe mais o quanto a escolha do ERM fica devendo para essa melhor hipótese.
  Here: \(0.5 = 0.25 + 0.25\).
:::

A soma é só contabilidade, mas separar as duas partes é útil porque cada uma tem um remédio diferente.

O **erro de aproximação** depende da classe e da tarefa e de mais nada, então nenhuma quantidade de exemplos mexe nele, e ele é zero quando a classe tem uma regra perfeita. Uma classe maior que contém a antiga não tem como aumentar esse erro, já que todos os candidatos antigos continuam no mínimo. O **erro de estimação** nunca é negativo: a escolha do ERM é alguém da classe, então não tem como ganhar do melhor dela. Ele depende da sorte no sorteio, e se combate com mais exemplos ou com uma classe menor (o que abaixa o pior valor que esse erro pode ter, mas nem sempre o valor que ele tem). A lição 4 já deu um teto: com probabilidade de pelo menos \(1 - \delta\), o erro de estimação é no máximo \(\sqrt{2\log(2|\mathcal H|/\delta)/m}\). Então a promessa cresce com o log do tamanho da classe e encolhe como \(1/\sqrt m\). O erro em si muitas vezes se sai bem melhor que a promessa.

::: fold A cota do erro de estimação: enunciado, números e prova
**Proposição (erro de estimação de uma classe finita).** Seja \(\mathcal H\) finita, seja \(\delta \in (0,1)\) e seja \(S \sim \mathcal D^m\). Então, com probabilidade de pelo menos \(1 - \delta\), \(\varepsilon_{\mathrm{est}} \le \sqrt{2\log(2|\mathcal H|/\delta)/m}\).

Aqui está ela para as 16 rotulagens das quatro mensagens, com \(\delta = 0.1\) e \(m = 50\):

::: formula
\[ \part{est}{\varepsilon_{\mathrm{est}}} \le \part{root}{\sqrt{\frac{\part{log}{2 \log(\part{inside}{2|\mathcal H|/\delta})}}{\part{m}{m}}}}. \]

```python
import math

size, delta, m = 2 ** 4, 0.1, <<m|50>>
inside = <<inside|2 * size / delta>>
log = <<log|2 * math.log(inside)>>
bound = <<root|math.sqrt(log / m)>>
print(round(inside), round(log, 2), round(<<est|bound>>, 2))
```

```text
320 11.54 0.48
```

- inside: Dobre o tamanho da classe e divida pela chance de falhar.
  Here: \(2 \cdot 16 / 0.1 = 320\).
- log: Tire o logaritmo natural e dobre.
  Here: cerca de 11,54.
- m: A quantidade de exemplos.
  Here: 50.
- root: Divida por \(m\) e tire a raiz quadrada.
  Here: cerca de 0,48.
- est: O que o ERM fica devendo fica abaixo disso, a não ser com probabilidade \(\delta\).
  Here: no máximo 0,48.
- all: Com probabilidade de pelo menos \(1 - \delta\), o ERM fica devendo no máximo isto para o melhor da classe.
  Here: 0,48.
:::

*Prova.* Faça \(\varepsilon = \sqrt{2\log(2|\mathcal H|/\delta)/m}\), de modo que \(m = 2\log(2|\mathcal H|/\delta)/\varepsilon^2\). A lição 4 usou a **desigualdade de Hoeffding**, que limita a chance de o risco empírico \(L_S(h)\) de uma hipótese fixa (a fração de erros dela em \(S\)) ir parar longe do risco verdadeiro, e a **cota da união**: a chance de acontecer pelo menos um entre vários eventos é no máximo a soma das chances deles. Juntas, elas dizem que a chance de alguma \(h \in \mathcal H\) ter \(|L_S(h) - L_{\mathcal D}(h)| > \varepsilon/2\) é de no máximo \(2|\mathcal H|\exp(-2m(\varepsilon/2)^2) = 2|\mathcal H|\exp(-m\varepsilon^2/2)\), em que \(\exp(t)\) é \(e^t\). Com o nosso \(m\), \(m\varepsilon^2/2 = \log(2|\mathcal H|/\delta)\), então a cota é igual a \(\delta\). Logo, com probabilidade de pelo menos \(1 - \delta\), a sequência é \(\varepsilon/2\)-representativa: a nota de toda hipótese fica a menos de \(\varepsilon/2\) do risco verdadeiro dela. Dentro desse evento, seja \(h^\star\) uma das melhores hipóteses da classe, de modo que \(L_{\mathcal D}(h^\star) = \varepsilon_{\mathrm{app}}\):

::: formula
\[ \part{pick}{L_{\mathcal D}(h_S)} \le \part{score}{L_S(h_S) + \tfrac{\varepsilon}{2}} \le \part{best}{L_S(h^\star) + \tfrac{\varepsilon}{2}} \le \part{true}{L_{\mathcal D}(h^\star) + \varepsilon}. \]

```python
eps = 0.48
L_S_pick, L_S_best, L_D_pick, L_D_best = 0.3, 0.4, 0.5, 0.25
score = <<score|L_S_pick + eps / 2>>
best = <<best|L_S_best + eps / 2>>
true = <<true|L_D_best + eps>>
print(<<pick|L_D_pick>>, round(score, 2), round(best, 2), round(true, 2))
```

```text
0.5 0.54 0.64 0.73
```

- pick: O risco verdadeiro da escolha do ERM.
  Here: pegue notas inventadas de uma sequência representativa, com \(\varepsilon = 0.48\) e uma escolha de risco verdadeiro 0,5.
- score: No máximo a nota dela em \(S\) mais \(\varepsilon/2\), pela representatividade.
  Here: a nota em \(S\) foi 0,3, então \(0.3 + 0.24\).
- best: O ERM tem a menor nota, então ela não é pior que a nota de \(h^\star\).
  Here: a nota de \(h^\star\) foi 0,4, então \(0.4 + 0.24\).
- true: E a nota de \(h^\star\) está no máximo \(\varepsilon/2\) acima do risco verdadeiro dela.
  Here: o risco verdadeiro dela é 0,25, então \(0.25 + 0.48 = 0.73\).
- all: Numa sequência representativa, a escolha do ERM é no máximo \(\varepsilon\) pior que o melhor da classe.
  Here: \(0.5 \le 0.54 \le 0.64 \le 0.73\).
:::

Subtraindo \(\varepsilon_{\mathrm{app}}\) das duas pontas, sai \(\varepsilon_{\mathrm{est}} \le \varepsilon\). \(\blacksquare\)
:::

## Uma escada de classes

Hora de ver os dois erros brigarem, num mundo em que dá para calcular os dois exatamente. Dê a cada mensagem oito features, portanto são \(2^8 = 256\) mensagens, todas igualmente prováveis. As quatro primeiras são as da lição 1. A verdade, que o aprendiz nunca vê: cada feature vale pontos, e uma mensagem é spam quando os pontos dela chegam a 26, metade dos 52 em jogo.

| feature | o que quer dizer | pontos |
|---|---|---|
| F | o assunto diz “FREE” | 16 |
| L | tem um link | 12 |
| U | o remetente é desconhecido | 8 |
| N | foi enviada à noite | 6 |
| A | tem anexo | 4 |
| R | o *reply-to* é diferente do remetente | 3 |
| M | foi para muita gente | 2 |
| I | é quase só imagem | 1 |

Agora monte uma escada de classes. No degrau \(k\), que se escreve \(\mathcal H_k\), ficam todas as regras que olham só para as primeiras \(k\) features. Uma regra dessas é uma tabelinha com uma linha, uma **célula**, para cada combinação dessas features, e um rótulo em cada célula.

| degrau \(k\) | olha para | células | regras em \(\mathcal H_k\) |
|---|---|---|---|
| 0 | nada | 1 | 2: sempre ok, sempre spam |
| 1 | F | 2 | 4 |
| 2 | F, L | 4 | 16 |
| 3 | F, L, U | 8 | 256 |
| 8 | tudo | 256 | \(2^{256}\) |

Cada célula tem duas opções, então \(|\mathcal H_k| = 2^{2^k}\). Cada degrau contém o de baixo (uma tabela sempre pode ignorar uma feature), e o degrau do topo é toda regra possível: o filtro universal do Theo.

O ERM num degrau é fácil. Cada célula pode ser decidida sozinha, então ele faz uma votação por maioria entre os exemplos que caíram nela. Célula com empate, ou sem exemplo, diz ok. A gente vai chamar de **aprendiz de tabela**. No degrau 8, cada célula é uma mensagem, e ele é o nosso velho amigo, o memorizador.

::: fold A escada em Python: contando os degraus e o erro de aproximação de cada um
Escrito como uma cadeia, \(\mathcal H_0 \subseteq \mathcal H_1 \subseteq \cdots \subseteq \mathcal H_8 = \{\text{todas as } h: \{0,1\}^8 \to \{0,1\}\}\), em que \(\{0,1\}^8\) é o conjunto de todas as cadeias de oito bits. Os três primeiros degraus num mundo de duas features:

```python
import itertools

X = list(itertools.product([0, 1], repeat=2))

def H(k):
    tables = itertools.product([0, 1], repeat=2 ** k)
    cells = list(itertools.product([0, 1], repeat=k))
    return {tuple(dict(zip(cells, t))[x[:k]] for x in X)
            for t in tables}

print([len(H(k)) for k in range(3)])
print(H(0) <= H(1) <= H(2))
```

Ele imprime `[2, 4, 16]` e `True`.

A melhor tabela de um degrau põe em cada célula o rótulo verdadeiro da maioria, e erra a minoria de cada célula. Some as minorias:

```python
import itertools

POINTS = (16, 12, 8, 6, 4, 3, 2, 1)
X = list(itertools.product([0, 1], repeat=8))

def f(x):
    return int(sum(p * b for p, b in zip(POINTS, x)) >= 26)

def approximation_error(k):
    cells = {}
    for x in X:
        cells.setdefault(x[:k], []).append(f(x))
    return sum(min(sum(c), len(c) - sum(c))
               for c in cells.values()) / len(X)

print(sum(map(f, X)))
print([approximation_error(k) * 256 for k in range(9)])
```

Ele imprime `132` (132 das 256 mensagens são spam) e `[124.0, 48.0, 48.0, 26.0, 18.0, 12.0, 8.0, 4.0, 0.0]`: quantas das 256 a melhor tabela de cada degrau erra. De cerca de 0,48, nas regras constantes, até zero no degrau 8, o único que contém a verdade. Acrescentar o L sozinho não ajuda (48 continua 48); ele compensa quando o U entra junto.
:::

Então o degrau 8 é o único sem erro de aproximação nenhum, e o Theo ficou todo contente.

## Conserte o bug

O Theo não vai se convencer na conversa, ele quer ver o filtro dele perder, e quer que você diga o que colocar no ar no lugar.

Cada rodada dá a você um orçamento de rótulos. Você escolhe um degrau, treina com e-mail rotulado ao acaso e coloca no ar o degrau que, na sua opinião, tem o menor risco verdadeiro esperado. O laboratório sabe a verdade, então mostra o erro de aproximação de cada degrau, mas não mostra o erro de estimação: esse você descobre treinando e vendo os resultados se espalharem. O botão de colocar no ar destrava quando o seu degrau e os dois vizinhos já foram treinados, para você sempre ter com o que comparar, e um botão treina os três.

[[lab-act2]]

## Dois erros, um orçamento

O que você equilibra naquele laboratório é o **tradeoff viés-complexidade**. Uma classe mais rica pode baixar o erro de aproximação, mas deixa o erro de estimação crescer, porque há espaço para regras que parecem tão boas quanto a melhor nos seus exemplos, ou até melhores, e são piores em e-mail novo: **overfitting**. Uma classe mais pobre faz o contrário, e pode não ter nada perto da verdade: **underfitting**. O rato, que passou a lição toda calado, resume: “Se a verdade não está no cardápio, não adianta repetir o prato.”

[[diagram:tradeoff]]

E onde fica o melhor degrau depende de quantos dados você tem. Jogue as quatro rodadas primeiro, e as respostas exatas abrem aqui.

Em nenhum dos quatro orçamentos o filtro do Theo ganha. Ele contém a verdade e mesmo assim perde, porque algumas dezenas ou centenas de rótulos, salpicados em 256 células, deixam muitas delas sem nada em que se apoiar. Aqui está o melhor degrau para cada orçamento, calculado exatamente:

| orçamento de rótulos \(m\) | melhor \(k\) | risco verdadeiro esperado dele |
|---|---|---|
| 20 | 3 | 0,162 |
| 50 | 4 | 0,105 |
| 100 | 5 | 0,079 |
| 300 | 6 | 0,040 |
| 500 | 7 | 0,026 |
| 1.000 | 8 | 0,010 |

O filtro do Theo até ganha no fim, com 1.000 rótulos, quase quatro para cada mensagem que existe. Com 256 mensagens dá para pagar 1.000 rótulos, mas com texto de qualquer tamanho nunca vai dar para pagar o bastante.

::: fold Todos os degraus com 50 rótulos: os números, uma simulação e a cota
Calculado exatamente, somando sobre quantos exemplos caem em cada célula e como os votos deles se dividem:

| \(k\) | \(\lvert\mathcal H_k\rvert\) | \(\varepsilon_{\mathrm{app}}\) | risco verdadeiro esperado | \(\varepsilon_{\mathrm{est}}\) esperado |
|---|---|---|---|---|
| 0 | \(2\) | 0,484 | 0,499 | 0,015 |
| 1 | \(2^2\) | 0,188 | 0,188 | 0,000 |
| 2 | \(2^4\) | 0,188 | 0,210 | 0,023 |
| 3 | \(2^8\) | 0,102 | 0,120 | 0,018 |
| 4 | \(2^{16}\) | 0,070 | **0,105** | 0,035 |
| 5 | \(2^{32}\) | 0,047 | 0,156 | 0,109 |
| 6 | \(2^{64}\) | 0,031 | 0,256 | 0,225 |
| 7 | \(2^{128}\) | 0,016 | 0,353 | 0,338 |
| 8 | \(2^{256}\) | 0 | 0,424 | 0,424 |

A mesma coisa em forma de experimento, com 4.000 sequências de treino por degrau:

```python
import itertools, random

POINTS = (16, 12, 8, 6, 4, 3, 2, 1)
X = list(itertools.product([0, 1], repeat=8))
def f(x):
    return int(sum(p * b for p, b in zip(POINTS, x)) >= 26)

def table_erm(S, k):
    cells = {}
    for x, y in S:
        cells.setdefault(x[:k], []).append(y)
    return {c: int(2 * sum(ys) > len(ys))
            for c, ys in cells.items()}

rng, m, trials = random.Random(1), 50, 4000
for k in (1, 3, 4, 5, 8):
    total = 0
    for _ in range(trials):
        S = [(x, f(x)) for x in rng.choices(X, k=m)]
        h = table_erm(S, k)
        total += sum(h.get(x[:k], 0) != f(x) for x in X) / len(X)
    print(k, round(total / trials, 3))
```

Ele imprime `1 0.188`, `3 0.119`, `4 0.105`, `5 0.155` e `8 0.424`, a coluna exata, a menos do ruído da simulação.

O que a cota da proposição diz aqui? Como \(\log|\mathcal H_k| = 2^k \log 2\), e \(\log(2|\mathcal H|/\delta) = \log|\mathcal H| + \log(2/\delta)\):

```python
import math

def estimation_bound(k, m, delta=0.1):
    log_size = 2 ** k * math.log(2)
    return math.sqrt(2 * (log_size + math.log(2 / delta)) / m)

for m in (50, 5000):
    bounds = [estimation_bound(k, m) for k in (1, 4, 8)]
    print(m, [round(b, 3) for b in bounds])
```

Ele imprime `50 [0.419, 0.751, 2.687]` e `5000 [0.042, 0.075, 0.269]`. Com 50 rótulos, a cota não serve para nada de \(k = 5\) para cima, já que nenhum risco passa de 1. Ela vale para qualquer distribuição, e por isso é cautelosa. Ela diz para que lado o erro vai; os números exatos vieram de conhecer \(\mathcal D\). No degrau 8, \(\log|\mathcal H| = 256 \log 2 \approx 177.4\): a cota quer um \(m\) grande comparado com o número de mensagens, que é o No-Free-Lunch visto do outro lado.
:::

Existe uma classe perfeita? Em princípio, sim: a que contém só o preditor de Bayes da lição 3, que dá a cada mensagem o rótulo mais provável dela. O erro de aproximação dela é o risco de Bayes, o piso que nenhuma hipótese fura, e erro de estimação ela não tem, já que não há o que escolher. Mas para escrevê-la é preciso conhecer \(\mathcal D\), e aí você não precisaria aprender. (Alguns autores só contam como erro de aproximação a parte acima do risco de Bayes. Aqui a gente conta tudo.) O que dá para fazer é usar o que você sabe sobre e-mail para montar uma classe pequena *e* perto da verdade. E, na sala de correio de verdade, ninguém mostra o erro de aproximação, então escolher o degrau só pelos dados é um problema à parte. Você vai ver esse problema mais adiante.

## Resumindo

::: recap
- Nenhum aprendiz ganha em todo lugar: com menos exemplos que a metade das mensagens, alguma tarefa que tem solução faz o aprendiz errar pelo menos 1/8 do e-mail pelo menos 1 vez em cada 7.
- O motivo: numa mensagem que ele nunca viu, alvos gêmeos entregam ao aprendiz os mesmos exemplos e discordam sobre a resposta.
- Então, num domínio infinito, “toda regra possível” não é PAC aprendível. Viés não é opcional.
- O risco verdadeiro do ERM é o erro de aproximação (culpa da classe) mais o erro de estimação (poucos exemplos para aquela classe).
- Qual classe é a melhor depende de quantos rótulos você tem.
:::

## O próximo bug

Você explicou ao Theo por que nenhum filtro pode acreditar em tudo, provou isso, depois foi para cima do filtro dele com uma escada, e o Theo ficou quieto.

Já a equipe não ficou quieta, e veio com uma ideia nova: chega de tabelas de sim ou não. O filtro calcula uma **pontuação de spam** para cada mensagem, um número entre 0 e 1, e aprende um corte só: spam quando a pontuação passa de \(t\). Cada número \(t\) de 0 a 1 dá uma regra \(h_t\), então a classe \(\{h_t : t \in [0, 1]\}\) tem uma regra para cada ponto no meio.

São infinitas regras. Todas as suas garantias passam por \(\log|\mathcal H|\), que agora é infinito, então todas ficam mudas. Parece o filtro do Theo de novo. E, no entanto, alguém da equipe testou essa classe com algumas dezenas de rótulos, e a regra se saiu bem em e-mail novo. O que os limiares têm que uma contagem de regras não enxerga?

## Ainda com fôlego?

O Theo pode esperar. O que vem agora é extra, na ordem que você quiser.

### Teste o que ficou

Escreva uma resposta com um motivo antes de abrir o bloco dobrado.

**1. Dez mensagens, dez rótulos.** Existem só \(|\mathcal X| = 10\) mensagens, e o Theo recebe \(m = 10\) rótulos sorteados de maneira uniforme. O teorema se aplica? Se não, o memorizador agora acerta toda tarefa? Ache uma tarefa e calcule o risco verdadeiro esperado do memorizador.

::: fold Confira a resposta da pergunta 1
Não se aplica, porque o teorema pede \(m < 5\), mas isso não é o mesmo que sucesso. Faça toda mensagem ser spam. O memorizador erra exatamente as mensagens que nunca foram sorteadas para ele, e cada uma escapa dos 10 sorteios com chance \(0.9^{10}\). Então o risco verdadeiro esperado do memorizador é \(0.9^{10} \approx 0.35\).
:::

**2. Gêmeos estragados.** Suponha que os gêmeos difiram numa mensagem que *foi* mostrada ao aprendiz. Qual frase do argumento dos gêmeos deixa de ser verdade? E, se toda sequência de treino por acaso tivesse \(m\) mensagens diferentes, de um total de \(2m\), o que o um quarto viraria?

::: fold Confira a resposta da pergunta 2
“Ele recebe exatamente os mesmos exemplos.” Agora os gêmeos rotulam de jeitos diferentes uma mensagem mostrada, então o aprendiz pode devolver duas regras diferentes, e juntá-los em pares não prova nada. Um aprendiz que copia os rótulos vistos acerta nos dois. Com \(m\) mensagens diferentes, exatamente metade fica inédita, e a cota continua sendo \(1/4\): para um aprendiz que acerta as mensagens vistas, exatamente \(1/4\). O 0,04 a mais do laboratório vinha das repetições.
:::

**3. O preço de uma garantia.** Com \(m = 50\), o degrau 3 tem erro de aproximação \(26/256\) e risco verdadeiro esperado \(0.1196\). Qual é o erro de estimação esperado dele? De quantos exemplos a cota \(\sqrt{2\log(2|\mathcal H|/\delta)/m}\) precisa antes de prometer \(\varepsilon_{\mathrm{est}} \le 0.05\) com \(\delta = 0.1\), no degrau 3 e no degrau 8?

::: fold Confira a resposta da pergunta 3
\(0.1196 - 0.1016 = 0.018\). A cota precisa de \(m \ge 2(2^k \log 2 + \log 20)/0.05^2\): 6.833 no degrau 3 e 144.354 no degrau 8. No degrau 3, o que o ERM ficava devendo de verdade com 50 exemplos já era 0,018, então ali a cota é cautelosa demais.
:::

### Os dois algoritmos

Um é o aprendiz de tabela. O outro é o adversário da prova, escrito como programa: entregue um aprendiz, e ele acha a tarefa que o derrota.

::: fold Pseudocódigo e quanto custa
```
TableERM(S, k):
  votos ← hash map vazio: célula → (contagem de spam, total)
  para i = 1..m:
    c ← primeiras k features de x_i
    votos[c].spam += y_i;  votos[c].total += 1
  tabela ← para cada célula c: 1 se 2·spam > total, senão 0
  devolve h(x) = tabela[primeiras k features de x], senão 0

Adversary(A, C, m):
  melhor ← nenhum
  para cada alvo f: C → {0, 1}:
    total ← 0
    para cada sequência (x_1, ..., x_m) em C^m:
      h ← A(((x_1, f(x_1)), ..., (x_m, f(x_m))))
      total += (número de c em C com h(c) ≠ f(c)) / |C|
    se total / |C|^m > risco de melhor:
      melhor ← (f, total / |C|^m)
  devolve melhor
```

Lembre o \(O(\cdot)\) da lição 2: crescimento de no máximo uma constante vezes o que está dentro. O **TableERM** leva tempo \(O(mk)\) e espaço \(O(k \cdot \min(m, 2^k))\), e uma previsão custa tempo esperado \(O(k)\). Nada disso cresce com o tamanho \(2^{2^k}\) da classe: procurar nesta classe é fácil, difícil é só a estatística.

O **Adversary** roda o aprendiz em \(2^{2m} \cdot (2m)^m\) sequências de treino e dá nota a cada resultado em \(2m\) mensagens, então leva tempo \(O(2^{2m}(2m)^m(t_A + m))\), em que \(t_A\) é o tempo que o próprio aprendiz leva, e espaço \(O(m)\) além do que o aprendiz usa. Essa conta explode:

```python
runs = [2 ** (2 * m) * (2 * m) ** m for m in (1, 2, 3, 4)]
print(runs)
```

Ele imprime `[8, 256, 13824, 1048576]`. O 256 é o duelo, e o último é o primeiro laboratório. A prova nunca procura o pior alvo. Ela mostra que a média é alta, e isso basta.
:::

::: fold Mão na massa
Só a biblioteca padrão. Uma mensagem é uma cadeia de oito bits.

```python
import itertools

POINTS = (16, 12, 8, 6, 4, 3, 2, 1)
MESSAGES = [
    "11010000", "11010000", "11010001", "00000000", "11000011",
    "01100101", "10101111", "10110010", "11011101", "00000111",
    "11011010", "01101101", "11000110", "00100111", "10001100",
    "01001100", "11010111", "11111001", "01100111", "01011111",
    "11001111", "11111111", "01110001", "11010111", "00010000",
    "10000010", "10011110", "00101111", "01010111", "10111100",
    "11000101", "01011110", "11111011", "11101111", "01001010",
    "01011010", "01101111", "00011110", "11100011", "00011111",
    "10110101", "11100111", "01000100", "01101100", "00001100",
    "01000001", "01001001", "01111100", "10101001", "10011100"]

def f(x):
    return int(sum(p * int(b) for p, b in zip(POINTS, x)) >= 26)

def memorizer(S):
    table = dict(S)
    return lambda x: table.get(x, 0)

S = [(x, f(x)) for x in MESSAGES]

def table_learner(S, k): ...
def true_risk(h, f): ...
def approximation_error(k, f): ...
def adversary(A, C, m): ...

if __name__ == "__main__":
    app = [approximation_error(k, f) * 256 for k in range(9)]
    assert app == [124, 48, 48, 26, 18, 12, 8, 4, 0]
    assert true_risk(table_learner(S, 4), f) == 20 / 256
    assert true_risk(table_learner(S, 8), f) == 102 / 256
    risks = [true_risk(table_learner(S, k), f) for k in range(9)]
    assert min(range(9), key=risks.__getitem__) == 4
    C2 = ["00", "01", "10", "11"]
    assert adversary(memorizer, C2, 2) == ((1, 1, 1, 1), 0.5625)
    C3 = ["000", "001", "010", "011", "100", "101"]
    assert adversary(memorizer, C3, 3)[1] >= 1 / 4
```

1. Implemente as quatro funções. `table_learner` devolve uma função de mensagens para rótulos; `true_risk` tira a média dos erros nas 256 mensagens; `adversary` recebe um aprendiz (uma função de uma lista de pares `(x, y)` para uma hipótese), a lista `C` e `m`, e devolve o pior alvo (uma tupla de rótulos na ordem de `C`) com o risco verdadeiro esperado dele.
2. Imprima o risco verdadeiro de `table_learner(S, k)` para cada \(k\) e compare com os valores esperados com 50 rótulos. Quais degraus essa sequência em particular tratou bem?
3. Rode `adversary` em `table_learner` com \(k = 1\) sobre as quatro mensagens de dois bits. Qual alvo o vence, e isso é erro de aproximação ou de estimação?
4. Sorteie 2.000 sequências de treino para cada \(m\) = 20, 50, 100 e 300, e ache o melhor \(k\) por simulação.
:::

::: fold Mão na massa: uma solução e as respostas
```python
import itertools

def table_learner(S, k):
    cells = {}
    for x, y in S:
        cells.setdefault(x[:k], []).append(y)
    t = {c: int(2 * sum(v) > len(v)) for c, v in cells.items()}
    return lambda x: t.get(x[:k], 0)

ALL = ["".join(b) for b in itertools.product("01", repeat=8)]

def true_risk(h, f):
    return sum(h(x) != f(x) for x in ALL) / len(ALL)

def approximation_error(k, f):
    best = table_learner([(x, f(x)) for x in ALL], k)
    return true_risk(best, f)

def adversary(A, C, m):
    best = (None, -1.0)
    for labels in itertools.product([0, 1], repeat=len(C)):
        g = dict(zip(C, labels))
        total = 0
        for xs in itertools.product(C, repeat=m):
            h = A([(x, g[x]) for x in xs])
            total += sum(h(c) != g[c] for c in C)
        risk = total / (len(C) ** m * len(C))
        if risk > best[1]:
            best = (labels, risk)
    return best
```

Na tarefa 2, os riscos vezes 256, de \(k = 0\) até 8, são 124, 48, 48, 26, 20, 26, 46, 80, 102. Todo degrau saiu no valor esperado com 50 rótulos ou abaixo dele (o degrau 1 por muito pouco), então essa sequência foi generosa. Na tarefa 3, “spam exatamente quando tem link” o vence com 0,5: a tabela não enxerga o L, então é tudo erro de aproximação. Na tarefa 4, você deve chegar a 3, 4, 5 e 6.
:::

### Onde o pessoal escorrega

**“Não existe almoço grátis quer dizer que aprender é impossível.”** Impossível *sem conhecimento prévio*. Toda tarefa que o teorema constrói é fácil para um aprendiz que já contava com ela.

**“Então todo aprendiz é tão bom quanto qualquer outro.”** Só nas mensagens que não viu, e só na média de *todos* os alvos, cada um contado uma vez. Mas spam não é uma rotulagem aleatória de todo texto, o spam tem estrutura, e uma classe que combina com ela ganha do filtro do Theo.

**“Uma classe maior é mais segura, tem mais chance de conter a verdade.”** Tem mais chance de conter a verdade, sim, mas uma classe maior também contém mais impostores sortudos, e com poucos rótulos eles podem custar mais do que a verdade vale.

**“Erro de aproximação é azar com os dados.”** O erro de aproximação é fixado pela classe e pela tarefa antes de chegar o primeiro exemplo.
