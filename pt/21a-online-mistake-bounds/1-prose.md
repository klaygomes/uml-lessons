# Cotas de erros online

## Os spammers estão de olho

O filtro da [lição 20](../../20-neural-networks/3-page/3-page.html) pegou o triângulo, e com certificado para provar. Na manhã seguinte ele já estava errando de novo.

Dessa vez os spammers não disparam um lote enorme de spam de uma vez. Eles mandam uma mensagem só, olham o que o seu filtro faz com ela e só então escrevem a próxima. O “FREE” no assunto foi barrado? A próxima diz “F.R.E.E”. Uma mensagem com link passou? As cem seguintes têm link. Pode treinar de novo toda noite, se quiser, porque o que o filtro aprendeu é exatamente o que eles param de fazer.

E tem a parte que dói. Quase toda garantia que você conquistou sobre mensagens que nunca viu, da lição 2 à lição 20, começava com a mesma promessa: as mensagens são sorteadas de forma independente de uma distribuição fixa \(\mathcal D\), e você recebe uma sequência de treino \(S \sim \mathcal D^m\) inteira antes de ter que dizer qualquer coisa. Um oponente que lê as suas respostas e reage a elas é o contrário disso, e aqueles certificados não valem mais.

Sobrou um: o teto do Perceptron, da [lição 9a](../../09a-halfspaces-perceptron/3-page/3-page.html), nunca falou em distribuição. Enquanto algum vetor de pesos separar as mensagens com folga, ele faz no máximo \((R/\gamma)^2\) atualizações, em qualquer ordem. É esse tipo de promessa que a gente quer.

Então o que um filtro ainda consegue prometer, quando quem escreve as mensagens está olhando o que ele faz?

## Uma mensagem de cada vez

Vamos deixar claro o jogo novo. As mensagens chegam uma por uma, o filtro tem que decidir na hora, spam ou ok, e só depois um usuário abre a mensagem e bate o martelo. Cada volta desse ciclo é uma **rodada**. Na rodada \(t\):

1. chega uma mensagem \(x_t\);
2. o aprendiz anuncia a **previsão** \(p_t\), com 1 para spam e 0 para ok;
3. o rótulo verdadeiro \(y_t\) é revelado;
4. o aprendiz pode se atualizar antes da próxima rodada.

Um aprendiz (o programa que aprende com os exemplos) que trabalha assim é um **aprendiz online**, e a [lição 1](../../01-learning-needs-a-bias/3-page/3-page.html) chamou esse cenário de **aprendizado online**. Não existe uma fase separada de treino: cada mensagem primeiro é prova e depois vira apostila. A sua nota é o número de **erros**, as rodadas em que \(p_t \neq y_t\), e cada erro é um spam na caixa de entrada de alguém ou uma mensagem de verdade na pasta de spam.

[[diagram:protocol]]

Repare no que sumiu: não existe \(\mathcal D\). As mensagens podem estar decididas de antemão, podem ser aleatórias, ou podem ser escolhidas por alguém que estuda cada passo seu. A gente vai supor o pior e chamar esse alguém de **adversário**: no pior caso ele escolhe o rótulo também, depois de ver a sua previsão. Uma promessa que vale contra o adversário vale contra qualquer coisa.

::: guess
Suponha que o adversário possa mandar a mensagem que quiser e anunciar o rótulo que quiser, depois de ver a sua previsão. Um aprendiz esperto o bastante consegue prometer que acerta de vez em quando?

- Sim, se for bem esperto: Esperto em relação a quê? O rótulo ainda nem foi escolhido quando você faz a previsão.
- Sim, é só seguir a maioria dos rótulos anteriores: Isso pode dar certo com mensagens que não ligam para o que você diz. Estas ligam.
+ Não, ele pode errar todas as vezes: Isso. Você diz uma coisa, e a resposta é “a outra”.

---

O ataque cabe numa linha: espere sair o \(p_t\) e anuncie \(y_t = 1 - p_t\). Dá até para mandar a mesma mensagem em todas as rodadas. Sem nenhuma restrição, ninguém consegue prometer nada.
:::

::: fold O ataque em forma de programa, contra um aprendiz muito sensato
Este aprendiz prevê o rótulo que a mensagem recebeu mais vezes no passado. O adversário lê `p` e responde o contrário. (No Python, os decimais levam ponto no lugar da vírgula.)

```python
def learner(history, x):
    past = [y for (u, y) in history if u == x]
    return int(2 * sum(past) >= len(past)) if past else 0

history, mistakes, T = [], 0, 100
for t in range(T):
    x = (1, 0, 1, 1)
    p = learner(history, x)
    y = 1 - p
    mistakes += p != y
    history.append((x, y))
print(mistakes, "mistakes in", T, "rounds")
```

Ele imprime `100 mistakes in 100 rounds`, ou seja, 100 erros em 100 rodadas. Troque o `learner` por qualquer um que devolva 0 ou 1, e a conta continua em 100.
:::

::: /guess

## Um adversário que não pode mentir

Se os rótulos podem ser qualquer coisa, a mesma mensagem pode ser spam numa rodada e ok na seguinte, e aí não tem nada para aprender. Em vez disso, suponha que existe uma regra de verdade por trás do spam. Você conheceu essa premissa na [lição 2](../../02-a-gentle-start/3-page/3-page.html): é a **realizabilidade**, os rótulos vêm de alguma hipótese de uma classe \(\mathcal H\) que o aprendiz conhece de antemão.

O adversário continua escolhendo todas as mensagens, em qualquer ordem e com a malícia que quiser. Ele pode até deixar para depois a decisão de qual hipótese é a verdadeira. Só que no fim alguma \(h^\star \in \mathcal H\), uma única, tem que concordar com todos os rótulos que ele deu.

E repare no preço. Os spammers podem mudar à vontade o que mandam, mas não o que faz daquilo um spam: “F.R.E.E” é uma mensagem nova, e a única regra verdadeira também tem que chamar essa mensagem de spam. Mais para a frente a gente larga até essa exigência.

A nossa classe de teste é pequena o bastante para caber na cabeça. Uma mensagem são quatro bits FLUN (diz “FREE”, tem link, remetente desconhecido, enviada à noite), e \(\mathcal H_1 = \{h_F, h_L, h_U, h_N\}\): \(h_F\) diz spam exatamente quando o bit F é 1, e as outras três fazem o mesmo com os seus bits. Uma das quatro é a verdade. Quantas vezes o adversário consegue fazer você errar?

Daí sai o jeito novo de dar nota a um aprendiz: conte os seus erros num jogo, depois pegue o pior jogo que um adversário honesto consegue achar, e esse número é a sua nota.

**Definição (cota de erros, aprendizado online).** Um jogo \(S = ((x_1, y_1), \dots, (x_T, y_T))\) é **realizável** por \(\mathcal H\) quando alguma \(h^\star \in \mathcal H\) tem \(y_t = h^\star(x_t)\) em todas as rodadas. \(M_A(S)\) é o número de rodadas em que o aprendiz \(A\) erra, e \(M_A(\mathcal H)\) é o supremo (o maior valor, que pode ser infinito) de \(M_A(S)\) sobre todos os \(S\) realizáveis. Uma cota \(M_A(\mathcal H) \le B \lt \infty\) é uma **cota de erros**, e \(\mathcal H\) é **aprendível online** se algum aprendiz online tem uma.

(Aqui \(B\) é só um número, não o limite de norma das lições de convexidade.) Por enquanto o tempo de execução não conta: um aprendiz lento com uma cota pequena é um bom aprendiz.

Uma cota de erros é o tipo de promessa que dá para assinar: *mande o que quiser; enquanto uma regra da minha classe servir para os seus rótulos, eu vou errar no máximo tantas vezes, para sempre.*

::: fold Leia comigo as duas fórmulas, com um programa do lado
::: formula
\[ \part{mistakes}{M_A(\part{seq}{S})} = \part{count}{\left| \part{set}{\{ t \in \part{range}{[T]} : \part{wrong}{p_t \neq y_t} \}} \right|}, \qquad \part{bound}{M_A(\mathcal H)} = \part{sup}{\sup_{S}} \, M_A(S). \]

```python
A = lambda past, x: 1          # um aprendiz: sempre spam

def M(S):
    p = [A(S[:t], x) for t, (x, y) in enumerate(S)]
    wrong = <<set|[t <<range|for t in range(len(S))>>
             if <<wrong|p[t] != S[t][1]>>]>>
    return <<count|len(wrong)>>

<<seq|S1 = [("1000", 1), ("0100", 0), ("0010", 0), ("0001", 0)]>>
<<seq|S2 = [("0000", 0)] * 100>>
<<mistakes|print(M(S1), M(S2))>>
<<bound|print(<<sup|max(M(S1), M(S2))>>)>>
```

```text
3 100
100
```

- wrong: Uma pergunta de sim ou não sobre a rodada \(t\): a previsão saiu diferente do rótulo revelado depois?
  Here: em 0100 o aprendiz disse spam e o rótulo era ok. Um erro.
- range: \([T]\) é o conjunto dos números das rodadas, \(\{1, 2, \dots, T\}\), em que \(T\) é quantas rodadas teve. O código conta a partir de 0.
  Here: quatro rodadas em `S1`.
- set: As chaves juntam as rodadas em que a resposta é sim. Os dois-pontos se leem “tal que”.
  Here: as rodadas 2, 3 e 4 (o programa lista como 1, 2, 3).
- count: As barras querem dizer “quantos”. Dessa vez ninguém divide: no jogo online a gente conta os erros em vez de tirar a média.
  Here: 3.
- seq: \(S\) é um jogo inteiro, as mensagens e os rótulos \((x_1, y_1), \dots, (x_T, y_T)\). Os dois jogos são honestos: \(h_F\) concorda com todos os rótulos do primeiro, e com todos os do segundo.
  Here: `S2` é uma mensagem ok, repetida cem vezes.
- mistakes: \(M_A(S)\) é o número de erros que o aprendiz \(A\) comete no jogo \(S\).
  Here: 3 em `S1`, 100 em `S2`.
- sup: \(\sup_S\), que se lê “supremo sobre \(S\)”, é o maior valor entre todos os jogos honestos, de qualquer tamanho. É um máximo que pode até ser infinito.
  Here: o programa só consegue testar os dois jogos que recebeu. O \(\sup\) de verdade testa todos.
- bound: \(M_A(\mathcal H)\) é o pior que dá para fazer com \(A\) enquanto os rótulos seguem alguma hipótese de \(\mathcal H\).
  Here: um `S2` mais comprido custa mais, sem parar, então para o “sempre spam” a conta é infinita. O 100 é só o que estes dois jogos mostram.
- all: **\(M_A(S)\) conta os erros de um jogo. \(M_A(\mathcal H)\) é o máximo que um adversário honesto consegue forçar.**
  Here: um aprendiz que nunca aprende não tem limite nenhum.
:::
:::

## Siga um sobrevivente

O aprendiz óbvio vem direto da lição 2. Guarde todas as hipóteses que concordaram com todos os rótulos até agora. Esse conjunto se chama **espaço de versões**, e no começo da rodada \(t\) a gente escreve \(V_t\). No início ele é a classe inteira, \(V_1 = \mathcal H\), e depois de cada rodada você joga fora quem errou:

\[ V_{t+1} = \{ h \in V_t : h(x_t) = y_t \}. \]

Em palavras: ficam as hipóteses de \(V_t\) que concordam com o rótulo que acabou de sair. Para fazer a previsão, escolha um sobrevivente qualquer e faça o que ele manda. Esse aprendiz se chama **Consistent** (de consistente, que concorda com tudo o que já viu). O nosso sempre pega o primeiro sobrevivente na ordem F, L, U, N.

::: pencil
Agora o adversário é você, e você sabe como o Consistent escolhe (o segredo é só seu: qual regra é a verdade). Ache três mensagens que façam o Consistent errar três vezes seguidas, com rótulos que concordem com \(h_N\).

:::: answer
Em cada rodada, mande uma mensagem em que só a regra que ele segue diz spam, e depois diga que é ok.

| \(t\) | mensagem | ele segue | ele diz | rótulo | sobram |
|---|---|---|---|---|---|
| 1 | 1000 | \(h_F\) | spam | ok | L, U, N |
| 2 | 0100 | \(h_L\) | spam | ok | U, N |
| 3 | 0010 | \(h_U\) | spam | ok | N |

Depois disso só sobra \(h_N\), e o Consistent nunca mais erra. Foram três erros, e cada um tirou exatamente uma hipótese.
::::
:::

Será que o adversário conseguia arrancar um quarto erro? Não. Todo erro elimina pelo menos a hipótese que o Consistent escutou, e a verdade nunca é eliminada, porque ela nunca erra. São quatro hipóteses, então no máximo três saem.

**Afirmação (cota de erros do Consistent).** Para uma classe finita, \(M_{\text{Consistent}}(\mathcal H) \le |\mathcal H| - 1\).

::: fold A prova completa, e o jogo inteiro em Python
*Prova.* Rode o Consistent numa sequência realizável qualquer e chame de \(M\) o número de erros dele. Numa rodada com erro, a hipótese \(h\) que ele usou tinha \(h(x_t) = p_t \neq y_t\), logo \(h \notin V_{t+1}\): o espaço de versões encolhe em pelo menos um. Nas outras rodadas ele não cresce, porque \(V_{t+1} \subseteq V_t\). Então, depois de todas as \(T\) rodadas, \(|V_{T+1}| \le |\mathcal H| - M\). A verdade \(h^\star\) tem \(h^\star(x_t) = y_t\) em todas as rodadas, logo, por indução, ela está em todo \(V_t\), e \(|V_{T+1}| \ge 1\). Juntando as duas, \(1 \le |\mathcal H| - M\), ou seja, \(M \le |\mathcal H| - 1\). A sequência era arbitrária, então o supremo obedece à mesma cota. \(\blacksquare\)

```python
H = "FLUN"
h = lambda name, x: int(x[H.index(name)])
consistent = lambda V, x: h(min(V, key=H.index), x)

def play(learn, stream):
    V, M = set(H), 0
    for x, y in stream:
        p = learn(V, x)
        M += p != y
        V = {n for n in V if h(n, x) == y}
        print(x, p, y, "".join(sorted(V, key=H.index)))
    return M

s1 = [("1000", 0), ("0100", 0), ("0010", 0), ("0001", 1),
      ("1111", 1), ("0000", 0)]
print(play(consistent, s1))
```

Ele imprime seis linhas, `1000 1 0 LUN`, `0100 1 0 UN`, `0010 1 0 N`, `0001 1 1 N`, `1111 1 1 N` e `0000 0 0 N`, e depois `3`.
:::

Três erros numa classe de quatro, tudo bem. Numa classe de um milhão, a mesma cota fala em 999.999 erros. Você assinaria embaixo?

## Deixe os sobreviventes votarem

Tem uma ideia melhor. Por que escutar um sobrevivente só? Pergunte a todos e fique com a maioria. Esse aprendiz se chama **Halving** (de cortar pela metade), e quando a votação empata ele diz spam.

::: guess
Você é o adversário contra o Halving nas quatro regras F, L, U, N, e as quatro ainda estão de pé. O que você manda primeiro?

- 1000: Três regras dizem ok, então o Halving diz ok. Se você disser que é ok, desperdiçou a rodada. Se disser que é spam, você ganha o seu erro, mas só sobra uma regra: fim de jogo depois de um.
- 1111: As quatro dizem spam. Dizer que é ok não deixaria nenhuma regra de pé, e isso não é honesto.
+ 1100: Dois contra dois. O Halving tem que escolher um lado, e com qualquer resposta sua você só perde duas regras.

---

O adversário quer os dois grupos empatados. Este é o melhor jogo dele, rodada por rodada:

| \(t\) | mensagem | votos spam : ok | ele diz | rótulo | sobram |
|---|---|---|---|---|---|
| 1 | 1100 | 2 : 2 | spam | ok | U, N |
| 2 | 0010 | 1 : 1 | spam | ok | N |
| 3 | 1111 | 1 : 0 | spam | spam | N |

Dois erros, e mais nenhum. Os sobreviventes vão de 4 para 2 e depois para 1.
:::

[[diagram:version-space]]

::: /guess

O nome já conta por que funciona. Quando o Halving erra, o lado que ele seguiu estava errado, e esse lado tinha pelo menos metade dos votos, e sai inteiro. **Todo erro elimina pelo menos metade dos sobreviventes, e a verdade nunca sai.** E uma pilha não aguenta muitos cortes pela metade: logo sobra uma coisa só.

**Teorema (cota de erros do Halving).** Para uma classe finita, \(M_{\text{Halving}}(\mathcal H) \le \log_2 |\mathcal H|\).

::: fold A votação como fórmula, lida comigo
::: formula
\[ \part{pred}{p_t} = \part{argmax}{\operatorname*{argmax}_{r \in \{0, 1\}}} \part{count}{\left| \part{camp}{\{ h \in V_t : \part{says}{h(x_t) = r} \}} \right|} \qquad (\text{empate vai para } 1). \]

```python
H, V, x = "FLUN", "FLUN", "1100"
<<argmax|votes = {r: <<count|len(<<camp|[h for h in V
                if <<says|int(x[H.index(h)]) == r>>]>>)>>
         for r in (1, 0)}>>
<<pred|p>> = <<argmax|max(votes, key=votes.get)>>
print(votes, p)
```

```text
{1: 2, 0: 2} 1
```

- says: A hipótese \(h\) dá o rótulo \(r\) a esta mensagem?
  Here: \(h_F\) diz 1 em 1100.
- camp: Todos os sobreviventes que dizem \(r\).
  Here: F e L dizem 1; U e N dizem 0.
- count: O tamanho desse grupo, ou seja, os votos de \(r\).
  Here: 2 e 2.
- argmax: O \(\operatorname{argmax}\) pergunta *qual* \(r\) tem mais votos, e não quantos votos ele tem.
  Here: empate. O código lista o 1 primeiro, então o `max` fica com ele.
- pred: O rótulo vencedor é a previsão.
  Here: spam.
- all: **Preveja o rótulo que a maioria dos sobreviventes dá a esta mensagem.**
  Here: \(p_1 = 1\).
:::
:::

Então, para um milhão de hipóteses, o Halving promete no máximo 19 erros, enquanto o Consistent só conseguia prometer 999.999. A classe é a mesma e as mensagens são as mesmas, só mudou quem você escuta.

::: fold A prova, com a única desigualdade de que ela precisa
*Prova.* Pegue uma sequência realizável qualquer e suponha que o Halving erra na rodada \(t\). As hipóteses que disseram \(p_t\) em \(x_t\) estavam erradas, logo todas elas saem; o que fica, \(V_{t+1}\), é o conjunto das que disseram \(y_t = 1 - p_t\). Como \(p_t\) ganhou a votação ou empatou, esse outro lado tinha no máximo metade dos votos: \(|V_{t+1}| \le |V_t| / 2\). Nas rodadas sem erro, \(|V_{t+1}| \le |V_t|\). Então, se há \(M\) erros em \(T\) rodadas, o tamanho foi cortado pela metade pelo menos \(M\) vezes, e a verdade continua lá dentro:

::: formula
\[ \part{one}{1} \le \part{left}{|V_{T+1}|} \le \part{size}{|\mathcal H|} \, \part{half}{2^{-M}}. \]

```python
size, M, left = 4, 2, 1       # o jogo da tabela
print(<<one|1>> <= <<left|left>> <= <<size|size>> * <<half|2 ** -M>>)
```

```text
True
```

- left: Quantas hipóteses sobrevivem às \(T\) rodadas.
  Here: uma, \(h_N\).
- one: A verdade é uma delas, então tem pelo menos uma.
  Here: \(1 \le 1\).
- size: Com quantas a gente começou.
  Here: 4.
- half: \(2^{-M} = 1/2^M\): multiplique por um meio, \(M\) vezes.
  Here: \(M = 2\), ou seja, um quarto.
- all: **Os sobreviventes nunca acabam, e cada erro corta o grupo pelo menos pela metade.**
  Here: \(1 \le 1 \le 4 \cdot \frac14\). Sem folga nenhuma.
:::

Multiplique \(1 \le |\mathcal H| \, 2^{-M}\) por \(2^M\) para chegar a \(2^M \le |\mathcal H|\), e tire o \(\log_2\) dos dois lados: \(M \le \log_2 |\mathcal H|\). \(\blacksquare\)
:::

::: fold Não confie na tabela: deixe o Python jogar com todos os adversários possíveis
A função `worst` é o adversário. A partir do espaço de versões `V`, ela testa toda mensagem `x` e todo rótulo `y` que mantém alguma hipótese viva (`if W`), soma um se o aprendiz errou aquela rodada, e chama a si mesma. Rodadas em que todos os sobreviventes concordam não mudam nada, então ela pula essas (`W != V`). O `max` dela é o \(\sup\) da definição.

```python
from functools import lru_cache
from itertools import product

X, H = list(product([0, 1], repeat=4)), "FLUN"
consistent = lambda V, x: x[H.index(min(V, key=H.index))]
halving = lambda V, x: int(2 * sum(x[H.index(h)] for h in V)
                           >= len(V))

@lru_cache(None)
def worst(V, learn):
    games = [(learn(V, x) != y) + worst(W, learn)
             for x in X for y in (0, 1)
             for W in [frozenset(h for h in V
                                 if x[H.index(h)] == y)]
             if W and W != V]
    return max(games, default=0)

print(worst(frozenset(H), consistent),
      worst(frozenset(H), halving))
```

Ele imprime `3 2`, os dois jogos que você já viu.

E aqui está o Halving numa sequência mais longa, que começa como a da tabela e continua:

```python
H = "FLUN"
h = lambda name, x: int(x[H.index(name)])
halving = lambda V, x: int(2 * sum(h(n, x) for n in V)
                           >= len(V))
V, M = set(H), 0
s2 = [("1100", 0), ("0010", 0), ("1111", 1), ("0001", 1),
      ("0000", 0), ("1001", 1)]
for x, y in s2:
    p = halving(V, x)
    M += p != y
    V = {n for n in V if h(n, x) == y}
    print(x, p, y, len(V))
print(M)
```

Ele imprime `1100 1 0 2`, `0010 1 0 1`, depois quatro linhas sem erro e com um sobrevivente, e no fim `2`. Na lição 2, qualquer hipótese consistente era uma boa resposta. No jogo online, pegar uma qualquer pode custar exponencialmente mais erros do que escolher bem.
:::

::: talk
**Halving:** Pode vir com tudo. Toda vez que você me enganar, você perde pelo menos metade das suas regras.

**Adversário:** Você tem quatro. Metade, metade de novo, e em dois erros acaba a sua graça.

**Halving:** Que bom que a gente concorda.

**Adversário:** E se a classe fosse todos os cortes num score de spam, tão fininhos quanto você quiser?

**Halving:** Aí eu ia ter… infinitos para cortar pela metade.

**Adversário:** Então contar as suas regras não resolve a questão. O que eu quero saber é quantas vezes seguidas eu consigo fazer você errar sem deixar de ser honesto.
:::

## Monte a armadilha

Vamos responder isso da cadeira do adversário. Fazer o aprendiz errar é fácil: espere a previsão e diga o contrário. Difícil é continuar honesto, porque no fim alguma hipótese tem que concordar com tudo o que você disse.

E tem um porém. Que mensagem você manda em segundo lugar? Isso depende do que você disse na rodada 1, que depende do aprendiz. Então não dá para escrever de antemão uma lista de mensagens, você precisa de um plano com ramos.

::: pencil
Faça esse plano para as quatro regras F, L, U, N, com duas rodadas de profundidade. Escolha uma primeira mensagem. Depois escolha uma segunda mensagem para o caso em que você chamou a primeira de ok, e outra para o caso em que chamou de spam. O plano tem que funcionar qualquer que seja a previsão do aprendiz: os quatro jeitos de rotular as duas rodadas têm que deixar alguma regra de pé.

:::: answer
Comece com 1100, que divide as regras em duas contra duas.

- Você disse **ok**: sobram U e N. Mande 0010, que das duas só \(h_U\) chama de spam.
- Você disse **spam**: sobram F e L. Mande 1000, que das duas só \(h_F\) chama de spam.

| rótulos | uma regra que concorda |
|---|---|
| ok, ok | \(h_N\) |
| ok, spam | \(h_U\) |
| spam, ok | \(h_L\) |
| spam, spam | \(h_F\) |

Os quatro caminhos estão cobertos. Então, o que quer que um aprendiz diga, você diz o contrário duas vezes e ainda aponta uma regra que concorda. Outros planos também servem: qualquer primeira mensagem que divida em duas contra duas, e depois uma que divida cada par.
::::
:::

No papel, um plano assim arranca dois erros de qualquer aprendiz que exista. Quer tentar uma terceira?

::: guess
Existe algum outro plano que faça todo aprendiz errar três vezes nestas quatro regras?

- Sim, com mensagens mais espertas: Conte de quantos jeitos três rótulos podem sair, e depois conte as regras.
+ Não, com mensagem nenhuma: Isso. Há mais finais do que regras.

---

Três rodadas podem ser rotuladas de \(2^3 = 8\) jeitos, e cada jeito precisa de uma regra só para ele: dois caminhos diferentes se separam em alguma mensagem, e nenhuma regra responde das duas formas ali. Quatro regras não cobrem oito caminhos.
:::

Agora os nomes. O seu plano é uma **árvore binária**: cada nó guarda uma mensagem. Você começa no de cima, a **raiz**, vai para a esquerda depois do rótulo 0 (ok) e para a direita depois do 1 (spam). A **profundidade** é o número de rodadas que o plano cobre. Uma árvore **completa** de profundidade \(d\) tem uma mensagem para cada situação em todas as \(d\) rodadas, \(2^d - 1\) delas. Este é o plano que você acabou de fazer, de profundidade 2, com os quatro finais:

[[diagram:shattered-tree]]

::: /guess

**Definição (árvore fragmentada, dimensão de Littlestone).** Uma árvore binária completa de mensagens, de profundidade \(d\), é **fragmentada** por \(\mathcal H\) (*shattered*) se, para toda sequência de rótulos \((y_1, \dots, y_d)\), alguma \(h \in \mathcal H\) concorda com todos eles nas mensagens por onde esses rótulos passam. A **dimensão de Littlestone** \(\mathrm{Ldim}(\mathcal H)\) é a maior profundidade de uma árvore fragmentada por \(\mathcal H\). Se existem árvores fragmentadas de toda profundidade, \(\mathrm{Ldim}(\mathcal H) = \infty\).

Você montou uma árvore fragmentada de profundidade 2, e a contagem de caminhos mostra que não existe nenhuma de profundidade 3, então \(\mathrm{Ldim}(\mathcal H_1) = 2\). A palavra “fragmentada” vem emprestada da [lição 6a](../../06a-vc-dimension/3-page/3-page.html), com uma diferença: lá um conjunto fixo de mensagens recebia todas as rotulagens, e aqui a próxima mensagem pode depender dos rótulos que já saíram.

::: fold A mesma definição com os nós numerados, como os artigos escrevem
Numere os nós como num heap: a raiz é o nó 1, e o nó \(i\) tem o filho esquerdo \(2i\) e o filho direito \(2i + 1\). As mensagens são \(v_1, v_2, \dots, v_{2^d - 1}\). Se \(i_t\) é o nó usado na rodada \(t\), então \(i_1 = 1\) e \(i_{t+1} = 2 i_t + y_t\): dobre para descer um nível e some o rótulo para ir para a direita num 1. A árvore é fragmentada quando, para todo \((y_1, \dots, y_d) \in \{0, 1\}^d\), alguma \(h \in \mathcal H\) tem \(h(v_{i_t}) = y_t\) para todo \(t \in [d]\).

A árvore de profundidade 0 não tem nó nenhum, e qualquer hipótese serve para a única sequência de rótulos dela, que é vazia, então toda classe não vazia tem \(\mathrm{Ldim} \ge 0\). Para a classe vazia a gente escreve \(-1\).

```python
from itertools import product

def path(ys):
    i = [1]
    for y in ys[:-1]:
        i.append(2 * i[-1] + y)
    return i

print(path((1, 0)))
v = {1: "1100", 2: "0010", 3: "1000"}
h = [lambda x, k=k: int(x[k]) for k in range(4)]
print(all(any(all(g(v[i]) == y for i, y in zip(path(ys), ys))
              for g in h) for ys in product([0, 1], repeat=2)))
```

Ele imprime `[1, 3]` (os nós usados quando os rótulos são 1 e depois 0) e `True` (a sua árvore é fragmentada).
:::

## Agora o spammer é você

Hora de fazer isso ao vivo, contra um aprendiz que responde, numa classe maior. Cada jogo desenha um caminho que desce por uma árvore, e os jogos novos vão somando ramos.

[[lab]]

## Nenhum aprendiz escapa da árvore

O que você fez na mão funciona com toda classe, e é a primeira metade da resposta.

**Lema (a cota inferior da árvore).** Para todo aprendiz online \(A\), \(M_A(\mathcal H) \ge \mathrm{Ldim}(\mathcal H)\).

*Prova.* Pegue uma árvore fragmentada de profundidade \(d\). O adversário manda a raiz, espera a previsão, anuncia o rótulo contrário, desce por aquele ramo e repete. São \(d\) rodadas e \(d\) erros. E é honesto, porque a árvore é fragmentada: alguma \(h \in \mathcal H\) concorda com o caminho inteiro que foi percorrido. Logo \(M_A(\mathcal H) \ge d\). Tome \(d = \mathrm{Ldim}(\mathcal H)\) ou, se a dimensão é infinita, o \(d\) que você quiser. \(\blacksquare\)

O aprendiz pode ser um gênio, pode até ter uma cópia da sua árvore, e ainda assim tem que falar primeiro.

(Todo aprendiz desta lição é determinístico: com o mesmo passado, dá o mesmo palpite. Um que joga moedas é outra história, que fica para depois.)

## Duas surpresas

Primeiro, o caso sem surpresa. Uma classe finita não aguenta uma árvore funda: uma árvore fragmentada de profundidade \(d\) tem \(2^d\) caminhos e cada um precisa da própria hipótese, então \(\mathrm{Ldim}(\mathcal H) \le \log_2 |\mathcal H|\). O teorema do Halving diz a mesma coisa pelo outro lado, porque \(\mathrm{Ldim}(\mathcal H) \le M_{\text{Halving}}(\mathcal H)\). E quando as mensagens deixam você cortar qualquer grupo de regras bem no meio, dá para chegar a esse teto: a cada rodada sai metade das regras, enquanto sobrarem duas.

A primeira surpresa é **um remetente malandro**. O spam desta semana vem de um remetente entre mil, e você não sabe qual é. A mensagem é só o remetente, e \(h_j\) diz spam exatamente quando o remetente é \(j\). Só pela contagem caberia uma árvore de profundidade 9. A dimensão é **1**. Ponha o remetente 7 na raiz: no ramo do spam só sobra \(h_7\), e uma regra sozinha não dá para dividir de novo. E o mesmo vale para qualquer raiz.

A segunda são os **cortes num score**. A lição 6a conheceu esses cortes como limiares: \(h_\theta(x) = \mathbb 1[x > \theta]\) diz spam quando o score de spam \(x\), em \([0, 1]\), passa de \(\theta\) (“teta”). A indicadora \(\mathbb 1[\cdot]\) vale 1 quando a afirmação lá dentro é verdadeira e 0 quando é falsa. A dimensão VC deles é 1, então no mundo em lote (*batch*) um punhado de rótulos basta para cercar o corte. No jogo online, o adversário faz uma busca binária, como você talvez tenha feito no laboratório. Ele manda \(\frac12\), diz o contrário, depois manda o meio do intervalo de cortes que ainda são possíveis.

Numa grade de scores isso acaba: 16 cortes podem ser divididos pela metade quatro vezes, então a dimensão é 4. Num score contínuo o intervalo nunca se esgota. Então \(\mathrm{Ldim} = \infty\), e **nenhum aprendiz online tem cota de erros nenhuma** para eles. Fácil com mensagens aleatórias, impossível contra mensagens que ficam de olho em você.

::: fold Vinte erros em vinte rodadas, com frações exatas
Este aprendiz faz a previsão com um corte a um terço do caminho dentro do intervalo atual. Troque pela regra que você quiser.

```python
from fractions import Fraction

def learner(x, lo, hi):
    return int(x > (2 * lo + hi) / 3)

lo, hi, stream, mistakes = Fraction(0), Fraction(1), [], 0
for t in range(20):
    x = (lo + hi) / 2
    p = learner(x, lo, hi)
    y = 1 - p
    mistakes += p != y
    stream.append((x, y))
    lo, hi = (lo, x) if y == 1 else (x, hi)
t_star = (lo + hi) / 2
print(mistakes, all(int(x > t_star) == y for x, y in stream))
```

Ele imprime `20 True`: vinte erros, e o corte `t_star`, no meio do intervalo final, concorda com todos os rótulos.
:::

::: fold Calcule você essas dimensões
Este programa usa a divisão na raiz, uma recursão que está provada num quadro que abre mais abaixo. Cada hipótese é guardada como a tupla dos rótulos que ela dá a todas as mensagens.

```python
from functools import lru_cache
from itertools import product

@lru_cache(None)
def ldim(V):
    if not V:
        return -1
    n = len(next(iter(V)))
    splits = [[frozenset(h for h in V if h[x] == r)
               for r in (0, 1)] for x in range(n)]
    return max([1 + min(map(ldim, s)) for s in splits
                if all(s)], default=0)

X = list(product([0, 1], repeat=4))
one_feature = {tuple(x[j] for x in X) for j in range(4)}
senders = {tuple(int(x == j) for x in range(8))
           for j in range(8)}
cutoffs = lambda n: {tuple(int(x > t) for x in range(n))
                     for t in range(-1, n)}
print(ldim(frozenset(one_feature)), ldim(frozenset(senders)),
      ldim(frozenset(cutoffs(7))),
      ldim(frozenset(cutoffs(15))))
```

Ele imprime `2 1 3 4`. Numa grade de scores a dimensão é finita: 3 com 7 scores possíveis, 4 com 15. É o número de passos que a busca binária leva.
:::

## Mais gente ou árvore mais funda?

Então dá para forçar qualquer aprendiz a errar \(\mathrm{Ldim}(\mathcal H)\) vezes. Será que existe um que nunca erra mais do que isso? O Halving não chega a ser esse aprendiz, porque ele conta cabeças, e o adversário não precisa de uma multidão, ele precisa de uma árvore funda.

O que vale a pena olhar é outra coisa. Os sobreviventes também formam uma classe, então têm a própria árvore mais funda. Quando chega uma mensagem, eles se dividem em dois **lados**: as regras que dizem ok e as regras que dizem spam. Cada lado tem a sua dimensão. **“Este lado tem dimensão 1” quer dizer: se a verdade é uma destas regras, o adversário tem um plano que força mais 1 erro, e nenhum plano mais longo.**

Então, quando os dois lados discordam, qual dos dois o aprendiz deve seguir: o que tem mais regras ou o que tem a árvore mais funda? Vamos testar com regras de verdade.

## Um jogo, dois aprendizes

Esta classe foi feita para separar os dois. São oito tipos de mensagem: um sorteio, uma oferta, uma pesquisa e as mensagens de cinco remetentes. E são nove regras.

| regras | dizem spam em |
|---|---|
| A1 a A5 | só no remetente dela, de 1 a 5 |
| B00 | no sorteio |
| B01 | no sorteio e na pesquisa |
| B10 | no sorteio e na oferta |
| B11 | no sorteio, na oferta e na pesquisa |

Primeiro chega um sorteio. As cinco regras A dizem ok e as quatro regras B dizem spam. O lado A são as cinco regras de remetente, como as do remetente malandro, então a dimensão dele é 1. O lado B tem dimensão 2: mande a oferta, depois a pesquisa, e os quatro jeitos de rotular as duas têm uma regra.

::: guess
Cinco regras dizem ok, com dimensão 1. Quatro dizem spam, com dimensão 2. O adversário espera você falar e só então escolhe o rótulo. De que lado você fica?

- Ok, com as cinco: Essa é a escolha do Halving. O adversário diz spam, e você fica de frente com o lado que ainda tem um plano de duas rodadas.
+ Spam, com as quatro: Isso. Se você errar agora, o que sobra é o lado que só guarda mais um erro.

---

Essa escolha é um aprendiz. **Fique com a maior dimensão de Littlestone, e não com o grupo maior** (empate vai para spam). É o **Standard Optimal Algorithm** (algoritmo padrão ótimo), **SOA** para os íntimos. O Halving é a outra escolha. Aqui estão os dois jogos, com o adversário fazendo o melhor que pode. Primeiro o Halving, que segue a multidão:

| rodada | mensagem | ok : spam | o Halving diz | rótulo | sobram |
|---|---|---|---|---|---|
| 1 | sorteio | 5 : 4 | ok | spam | as quatro regras B |
| 2 | oferta | 2 : 2 | spam | ok | B00, B01 |
| 3 | pesquisa | 1 : 1 | spam | ok | B00 |

Três erros. Agora o SOA, que segue a profundidade:

| rodada | mensagem | dimensão ok : spam | o SOA diz | rótulo | sobram |
|---|---|---|---|---|---|
| 1 | sorteio | 1 : 2 | spam | ok | as cinco regras A |
| 2 | remetente 1 | 1 : 0 | ok | spam | A1 |

Dois erros, e só sobra uma regra, então um terceiro não tem como acontecer.
:::

::: pencil
Seja justo com o adversário. Suponha que ele chame o sorteio de spam, e o SOA acerte a rodada 1. Ele ainda consegue espremer três erros do que sobrou?

:::: answer
Não. Sobram as quatro regras B. Na oferta os dois lados têm dimensão 1, então o SOA diz spam, e o adversário diz ok: sobram B00 e B01. Na pesquisa é empate de novo, spam, ok: B00. São dois erros, como antes. Quando o SOA acerta, o adversário gasta uma rodada e não ganha nada com ela.
::::
:::

Então 2 é o melhor que alguém consegue prometer para as nove regras? Uma árvore de profundidade 3 precisaria de uma primeira mensagem em que os *dois* lados tivessem dimensão 2. Na mensagem de um remetente, o lado do spam é uma regra. Na oferta ou na pesquisa, o lado do spam são duas regras. No sorteio, o lado ok são os remetentes malandros, com dimensão 1. Nenhuma mensagem serve, e as regras B já dão profundidade 2. Então a dimensão das nove é **2**, e o SOA chegou lá.

::: /guess

::: fold Confira os dois aprendizes na força bruta
No programa, o sorteio é a mensagem 0, a oferta é a 1, a pesquisa é a 2, e os remetentes vão da 3 à 7. A parte A são as cinco regras de A1 a A5, e a parte B são as quatro regras B.

```python
from functools import lru_cache

A = [(0, 0, 0) + tuple(int(i == j) for i in range(5))
     for j in range(5)]
B = [(1, u, v) + (0,) * 5 for u in (0, 1) for v in (0, 1)]
part = lambda V, x, r: frozenset(h for h in V if h[x] == r)
moves = lambda V: [(x, y, W) for x in range(8) for y in (0, 1)
                   for W in [part(V, x, y)] if W and W != V]

@lru_cache(None)
def ldim(V):
    return max([1 + min(ldim(W), ldim(V - W))
                for x, y, W in moves(V)], default=0)

@lru_cache(None)
def worst(V, learn):
    return max([(learn(V, x) != y) + worst(W, learn)
                for x, y, W in moves(V)], default=0)

big = lambda f, V, x: int(f(part(V, x, 1)) >= f(part(V, x, 0)))
halving = lambda V, x: big(len, V, x)
soa = lambda V, x: big(ldim, V, x)
H = frozenset(A + B)
print(len(H), ldim(H), worst(H, halving), worst(H, soa))
```

Ele imprime `9 2 3 2`: nove hipóteses, dimensão 2, três erros forçados no Halving e dois no SOA. A única diferença entre os dois aprendizes é o que o `big` compara: `len` ou `ldim`.
:::

## Por que o SOA não erra de graça

Esse foi um jogo. Agora, em três passos, por que a história se repete com toda classe. Digamos que os sobreviventes têm dimensão \(d\), o SOA faz a previsão e erra.

1. Suponha que o lado que sobrou *ainda* tenha dimensão \(d\). (Mais do que isso não dá, porque regra só sai, nunca entra.)
2. O SOA escolheu o outro lado porque ele era pelo menos tão fundo quanto este. Então os *dois* lados carregam uma árvore fragmentada de profundidade \(d\).
3. Pendure as duas árvores embaixo desta mensagem. Isso é uma árvore fragmentada de profundidade \(d + 1\), para sobreviventes que tinham dimensão só \(d\).

[[diagram:glue]]

Não pode. Então **todo erro do SOA custa ao adversário pelo menos um nível de árvore**, e só existem \(\mathrm{Ldim}(\mathcal H)\) níveis.

**Teorema (a dimensão de Littlestone decide o aprendizado online).** Para toda classe, \(M_{\text{SOA}}(\mathcal H) = \mathrm{Ldim}(\mathcal H)\), e nenhum aprendiz online tem \(M_A(\mathcal H) \lt \mathrm{Ldim}(\mathcal H)\). Logo \(\mathcal H\) é aprendível online exatamente quando \(\mathrm{Ldim}(\mathcal H) \lt \infty\).

Dá até para contar isso para um amigo. O adversário desce pela árvore mais funda dizendo sempre o contrário, então nenhum aprendiz consegue fazer melhor que \(\mathrm{Ldim}\). O SOA fica com a metade mais funda, então nunca faz pior.

Um aviso honesto. O SOA é o melhor que existe na contagem de erros, mas não no tempo. Calcular aquelas dimensões é vasculhar uma árvore de jogo que pode ser exponencialmente grande.

::: fold A prova completa: a divisão na raiz e depois a cota do SOA
Escolha uma mensagem \(x\) e divida uma classe \(V\) pelo que as hipóteses dela dizem sobre essa mensagem: \(V^{(r)} = \{ h \in V : h(x) = r \}\) para \(r \in \{0, 1\}\). O índice em cima é o nome de um rótulo, e não uma potência.

**Lema (a divisão na raiz).** Para toda classe \(V\) com \(\mathrm{Ldim}(V) \ge 1\),

::: formula
\[ \begin{aligned} \part{whole}{\mathrm{Ldim}(V)} = \part{max}{\max_{x}} \, \Big( & \part{root}{1 +} \\ & \part{min}{\min\big\{ \part{parts}{\mathrm{Ldim}(V^{(0)}), \mathrm{Ldim}(V^{(1)})} \big\}} \Big), \end{aligned} \]

```python
from functools import lru_cache
from itertools import product

X = list(product([0, 1], repeat=4))
V = frozenset(tuple(x[j] for x in X) for j in range(4))

@lru_cache(None)
def ldim(V):
    if not V:
        return -1
    splits = [[frozenset(h for h in V if h[x] == r)
               for r in (0, 1)]
              for x in range(len(next(iter(V))))]
    return <<max|max([>><<root|1 +>> <<min|min(<<parts|ldim(V0), ldim(V1)>>)>>
                <<max|for V0, V1 in splits if V0 and V1], default=0)>>

print(<<whole|ldim(V)>>)
```

```text
2
```

- parts: As duas dimensões, do lado ok e do lado spam, para uma mensagem \(x\).
  Here: para 1100, cada lado tem duas regras e dimensão 1.
- min: Uma árvore de profundidade \(d\) precisa que as *duas* subárvores cheguem a \(d - 1\), então quem manda é o lado mais fraco.
  Here: \(\min\{1, 1\} = 1\).
- root: Some a própria raiz.
  Here: \(1 + 1 = 2\).
- max: O adversário escolhe a melhor raiz, entre as mensagens que deixam os dois lados não vazios.
  Here: com 1100 não dá para melhorar. (O `default=0` cobre uma classe que nenhuma mensagem divide.)
- whole: A dimensão da classe antes da divisão.
  Here: \(\mathrm{Ldim}(\mathcal H_1) = 2\).
- all: **A árvore mais funda põe na raiz a mensagem cujo lado mais pobre é o mais rico possível.**
  Here: 2, como você achou no lápis.
:::

em que o máximo percorre as mensagens \(x\) para as quais as duas partes não são vazias. (Se a dimensão é infinita, leia o máximo como supremo: os valores não têm teto.)

*Prova.* Pegue uma árvore fragmentada de profundidade \(d \ge 1\) com raiz \(x\). Os caminhos que começam com 0 vão para a subárvore da esquerda, e quem atende esses caminhos são hipóteses que também dizem 0 em \(x\), ou seja, \(V^{(0)}\). Então a subárvore da esquerda é uma árvore de profundidade \(d - 1\) fragmentada por \(V^{(0)}\), e a da direita é fragmentada por \(V^{(1)}\). Logo o valor entre parênteses para \(x\) é pelo menos \(d\). E o contrário também vale: ponha \(x\) numa raiz e pendure à esquerda uma árvore fragmentada por \(V^{(0)}\) e à direita uma fragmentada por \(V^{(1)}\), as duas de profundidade \(d - 1\) (corte a mais funda: o topo de uma árvore fragmentada continua fragmentado). O resultado é uma árvore de profundidade \(d\) fragmentada por \(V\). Portanto a maior profundidade é igual ao maior valor entre parênteses. \(\blacksquare\)

Um subconjunto só pode perder dimensão: se \(V' \subseteq V\), toda árvore fragmentada por \(V'\) é fragmentada por \(V\), logo \(\mathrm{Ldim}(V') \le \mathrm{Ldim}(V)\).

```
SOA(H):
  V_1 ← H
  for t = 1, 2, ...:
    receive x_t
    for r in {0, 1}: V_t^(r) ← {h in V_t : h(x_t) = r}
    predict p_t ← argmax over r of Ldim(V_t^(r))   (ties: 1)
    receive y_t
    V_{t+1} ← V_t^(y_t)
```

**Lema (cota de erros do SOA).** \(M_{\text{SOA}}(\mathcal H) \le \mathrm{Ldim}(\mathcal H)\).

*Prova.* Se \(\mathrm{Ldim}(\mathcal H) = \infty\), não há o que provar. Caso contrário, basta mostrar que \(\mathrm{Ldim}(V_{t+1}) \le \mathrm{Ldim}(V_t) - 1\) em toda rodada com erro. A verdade \(h^\star\) está sempre no espaço de versões, logo a dimensão nunca fica abaixo de 0, e ela nunca sobe, porque o espaço de versões só encolhe. Então ela pode cair no máximo \(\mathrm{Ldim}(\mathcal H)\) vezes.

Suponha que a rodada \(t\) tem um erro e, por absurdo, que a dimensão não caiu. Escreva \(d = \mathrm{Ldim}(V_t)\). Como \(V_{t+1} = V_t^{(y_t)} \subseteq V_t\), a dimensão dele é no máximo \(d\), então não cair significa \(\mathrm{Ldim}(V_t^{(y_t)}) = d\). O SOA previu \(p_t\) porque o lado dele tinha a dimensão maior ou empatada, logo \(\mathrm{Ldim}(V_t^{(p_t)}) \ge d\), e por ser um subconjunto ela também é no máximo \(d\). Como \(p_t \neq y_t\), esses são os dois lados \(V_t^{(0)}\) e \(V_t^{(1)}\), ambos de dimensão \(d \ge 0\) e, portanto, ambos não vazios. Pendurar as árvores fragmentadas deles embaixo da raiz \(x_t\) dá uma árvore de profundidade \(d + 1\) fragmentada por \(V_t\) (a divisão na raiz). Isso contradiz \(\mathrm{Ldim}(V_t) = d\). \(\blacksquare\)

Junto com a cota inferior da árvore, isso prova o teorema.
:::

## Conserte o bug: entregue o filtro desta semana

De volta à sala de correio. Agora você tem promessas que não querem saber de onde vêm as mensagens, e é assim que se assina uma. Cada semana tem uma classe e um **orçamento de erros**, o máximo de erros que o filtro pode cometer, para sempre. Dar sorte uma vez não vale nada: você entrega o que consegue provar, e aí um adversário que joga com perfeição tenta quebrar a sua promessa.

[[lab-act2]]

## O que você ganhou, e a quarta de manhã

::: recap
- Contra um adversário sem restrição nenhuma, não dá para prometer nada. Com **realizabilidade**, um aprendiz é avaliado pela **cota de erros** \(M_A(\mathcal H)\).
- Seguir um sobrevivente custa até \(|\mathcal H| - 1\) erros. O **Halving** faz uma votação e paga no máximo \(\log_2 |\mathcal H|\).
- O plano do adversário é uma árvore. \(\mathrm{Ldim}(\mathcal H)\) é a profundidade da mais funda que a classe fragmenta, e dá para forçar qualquer aprendiz a errar essa quantidade de vezes.
- O **SOA** faz a previsão pelo lado mais fundo e nunca erra mais do que isso. Aprendível online quer dizer dimensão de Littlestone finita.
:::

O filtro vai para o ar com uma cota provada, e por alguns dias os spammers não arrumam nada. Aí, na quarta, a mensagem 0110 volta: a newsletter semanal de design da [lição 3](../../03-a-formal-learning-model/3-page/3-page.html), com o link, o remetente desconhecido, sem “FREE”, enviada de dia. O financeiro marca como spam. Uma hora depois o pessoal de design recebe exatamente a mesma mensagem e marca como ok.

Uma mensagem, dois rótulos. Nenhuma hipótese de classe nenhuma consegue concordar com os dois, então o espaço de versões agora está **vazio**, e todos os aprendizes que você acabou de conhecer supunham que isso nunca ia acontecer. O que o Halving faz quando não sobra ninguém para votar? E o que um filtro consegue prometer quando nenhuma hipótese é perfeita? Isso é a lição 21b.

## Ainda com fôlego?

Porção extra para quem quiser, em qualquer ordem. Nada daqui é necessário para seguir em frente.

### O jogo online chega a ser mais fácil que o treino em lote?

Os cortes mostraram que ele pode ser muito mais difícil. O contrário nunca acontece, e a prova é um desenho.

::: fold A dimensão VC nunca é maior que a dimensão de Littlestone
**Teorema.** Para toda classe, \(\mathrm{VCdim}(\mathcal H) \le \mathrm{Ldim}(\mathcal H)\), e a diferença pode ser arbitrariamente grande.

*Prova.* Lembre, da lição 6a, que um conjunto \(\{x_1, \dots, x_d\}\) é fragmentado quando cada uma das \(2^d\) rotulagens dele é dada por alguma hipótese, e \(\mathrm{VCdim}(\mathcal H)\) é o maior \(d\) assim. Pegue um conjunto fragmentado de tamanho \(d\) e monte uma árvore completa de profundidade \(d\) em que todo nó do nível \(i\) guarda \(x_i\). Qualquer que seja o caminho de rótulos, as mensagens visitadas são \(x_1, \dots, x_d\), e o conjunto é fragmentado, então alguma \(h\) dá \(h(x_i) = y_i\) para todo \(i\). A árvore é fragmentada, logo \(\mathrm{Ldim}(\mathcal H) \ge d\). (Se existem conjuntos fragmentados de todo tamanho, existem árvores fragmentadas de toda profundidade.) Para a diferença: os cortes em \([0, 1]\) têm dimensão VC 1 e dimensão de Littlestone \(\infty\). \(\blacksquare\)

Em \(\mathcal H_1\), o conjunto \(\{1100, 1010\}\) é fragmentado: \(h_F, h_L, h_U, h_N\) dão a ele os rótulos (1, 1), (1, 0), (0, 1), (0, 0). Então a árvore com 1100 na raiz e 1010 nos dois filhos também é fragmentada.

```python
from itertools import product

h = [lambda x, k=k: int(x[k]) for k in range(4)]
x1, x2 = "1100", "1010"
print(sorted((g(x1), g(x2)) for g in h))
tree = {1: x1, 2: x2, 3: x2}
path = lambda ys: [1, 2 + ys[0]]
print(all(any(all(g(tree[i]) == y
                  for i, y in zip(path(ys), ys)) for g in h)
          for ys in product([0, 1], repeat=2)))
```

Ele imprime `[(0, 0), (0, 1), (1, 0), (1, 1)]` e `True`. Um conjunto fragmentado é uma árvore cujas mensagens não dependem dos rótulos. Deixar que elas dependam é justamente o poder a mais que um adversário tem.
:::

### Onde o pessoal escorrega

**“Aprendizado online é o aprendizado em lote, um exemplo de cada vez.”** Não: a diferença está em quem escolhe, e não na ordem. O SGD da lição 14a também vê um exemplo por passo, mas cada um é sorteado na hora de \(\mathcal D\). Aqui não se supõe nada sobre a origem deles, e é por isso que os cortes, fáceis em lote, ficam impossíveis.

**“Qualquer hipótese consistente serve.”** Na lição 2 servia. No jogo online, o sobrevivente que você segue pode fazer uma diferença exponencial: \(|\mathcal H| - 1\) erros contra \(\log_2 |\mathcal H|\).

**“A dimensão de Littlestone é a dimensão VC com outro nome.”** Não: ela é pelo menos do mesmo tamanho, e pode ser infinitamente maior.

### Os três aprendizes: o custo, e como programar

::: fold Pseudocódigo e custo por rodada
```
Consistent(H):
  V ← H
  each round: receive x; h ← any member of V; predict h(x)
              receive y; V ← {h in V : h(x) = y}

Halving(H):
  V ← H
  each round: receive x; predict 1 if at least half of V says 1,
              else 0; receive y; V ← {h in V : h(x) = y}

SOA(H):
  V ← H
  each round: receive x; split V into V^(0), V^(1) by h(x);
              predict the r with larger Ldim(V^(r)) (ties: 1)
              receive y; V ← V^(y)
```

O **Consistent** e o **Halving** guardam o espaço de versões: \(O(|\mathcal H|)\) de memória e \(O(|\mathcal H|)\) avaliações de hipótese por rodada, \(O(T |\mathcal H|)\) no total. Para dez regras de uma feature isso não é nada. Para milhões de regras pesa, e para infinitas você não consegue nem escrever a lista. O **SOA** guarda a mesma coisa e ainda precisa de duas dimensões de Littlestone por rodada, uma busca em árvore de jogo que pode crescer exponencialmente com \(|\mathcal H|\) e com o número de mensagens. Esses aprendizes servem para descobrir a verdade sobre uma classe pequena, e não para filtrar milhões de mensagens por dia. Os baratos vêm depois.
:::

::: fold Mão na massa, só com a biblioteca padrão
```python
from itertools import product

X = list(product([0, 1], repeat=4))
H = {name: tuple(x[j] for x in X)
     for j, name in enumerate("FLUN")}
stream = [((1, 0, 0, 0), 0), ((0, 1, 0, 0), 0), ((0, 0, 1, 0), 0),
          ((0, 0, 0, 1), 1), ((1, 1, 1, 1), 1), ((0, 0, 0, 0), 0)]
scores = list(range(15))
thresholds = {t: tuple(int(x > t) for x in scores)
              for t in range(-1, 15)}

def consistent(H, X, stream): ...
def halving(H, X, stream): ...
def ldim(V, X): ...
def soa(H, X, stream): ...

if __name__ == "__main__":
    assert consistent(H, X, stream) == 3
    assert halving(H, X, stream) == 1
    assert ldim(frozenset(H.values()), X) == 2
    assert ldim(frozenset(thresholds.values()), scores) == 4
    assert soa(H, X, stream) == 1
    print("all asserts pass")
```

1. Uma hipótese é a tupla dos rótulos que ela dá às mensagens de `X`, na ordem, e `H` liga os nomes F, L, U, N a essas tuplas. O `consistent` faz a previsão com o primeiro sobrevivente na ordem F, L, U, N e devolve o número de erros dele em `stream`. O `halving` faz a votação, com empate indo para spam, e devolve o número de erros dele.
2. O `ldim(V, X)` devolve a dimensão de Littlestone de um conjunto de tuplas de rótulos, pela divisão na raiz, com \(-1\) para o conjunto vazio. O segundo assert do `ldim` roda a função em 16 cortes sobre 15 scores, em que cada mensagem é a posição dela em `scores`.
3. O `soa` faz a previsão com o lado de maior dimensão, com empate indo para spam, e devolve o número de erros dele. Antes de rodar, descubra na mão em que rodada cai o único erro dele.
4. Depois faça o papel do adversário: escreva `worst(V, learner)`, como no quadro que abre debaixo do Halving, e confira que ela devolve 3 para o Consistent, 2 para o Halving e 2 para o SOA em \(\mathcal H_1\).
:::

### Teste o que ficou

Escreva as respostas, com o raciocínio, antes de abrir as respostas.

**1.** Onde exatamente a prova da cota do SOA usa a regra de previsão? Suponha uma variante que faz a previsão pelo lado de *menor* dimensão de Littlestone. Que passo quebra? Ache uma classe desta lição em que um adversário força essa variante a errar mais de \(\mathrm{Ldim}(\mathcal H)\) vezes.

::: fold Confira a sua resposta da pergunta 1
A regra é usada uma vez só: “O SOA previu \(p_t\) porque o lado dele tinha a dimensão maior ou empatada”, e é isso que põe os *dois* lados na dimensão \(d\). Com o lado menor, um erro deixa de pé o lado maior, a dimensão dele ainda pode ser \(d\), e nada contradiz isso. Você precisa de um momento em que os sobreviventes se dividem de forma desigual e o lado maior é tão fundo quanto todos juntos. Em \(\mathcal H_1\) isso acontece na rodada 2. Primeiro, 1000 deixa \(h_F\) sozinha contra três. A variante fica do lado da solitária e diz spam, você diz ok, e sobram L, U e N, com dimensão 1. Depois, 0100 deixa \(h_L\) sozinha, e com mais um erro sobram U e N, *ainda* com dimensão 1. Aí vem 0010. Chamando todas de ok, são três erros contra uma dimensão de 2. As nove regras também servem: no sorteio, a variante fica do lado dos remetentes malandros e diz ok, você diz spam, e o lado B ainda guarda mais dois erros: 3.
:::

**2.** Agora o score de spam tem 31 valores na grade, e a classe são os 32 cortes sobre eles. Qual é a dimensão de Littlestone dela? O que prometem as cotas do Consistent e do Halving, e quanto o melhor adversário consegue forçar no SOA? Com um orçamento de 5, quais aprendizes você pode entregar? O que muda no intervalo inteiro \([0, 1]\)?

::: fold Confira a sua resposta da pergunta 2
A dimensão é 5, a profundidade da busca binária: \(32 = 2^5\), então nenhuma árvore pode ser mais funda, e cortar o intervalo pela metade dá uma de profundidade 5. A cota do Consistent é 31, a do Halving é 5, e o adversário força exatamente 5 no SOA (a cota inferior da árvore força 5 em qualquer um, e o SOA nunca passa de 5). O Halving e o SOA podem ir para o ar; o Consistent não, por mais sorte que ele dê numa tentativa. Em \([0, 1]\) a dimensão é infinita, então, pela cota inferior da árvore, nenhum aprendiz tem cota de erros nenhuma, e nada vai para o ar.
:::

### Problemas

**Problema 1 (dá para empurrar o Halving até a cota).** Ache uma classe e uma sequência realizável em que o Halving erra exatamente \(\log_2 |\mathcal H|\) vezes. Dá para fazer isso com toda potência de dois?

::: fold Uma dica para o Problema 1
Você quer que toda votação empate. Que classe se divide ao meio a cada mensagem nova?
:::

::: fold A resposta do Problema 1
Sejam as mensagens \(1, \dots, k\) e \(\mathcal H\) todas as \(2^k\) funções delas em \(\{0, 1\}\). Mande a mensagem \(t\) na rodada \(t\). Os sobreviventes são as funções com os rótulos anteriores fixados, e exatamente metade diz 1: empate, então o Halving prevê 1. Dê o rótulo 0. Depois de \(k\) rodadas sobra uma função, então a sequência é realizável, e foram \(k = \log_2 |\mathcal H|\) erros.
:::

**Problema 2 (do online para o lote).** Um aprendiz online \(A\) tem uma cota de erros \(M_A(\mathcal H) < \infty\), e na rodada \(t\) ele faz a previsão com uma hipótese \(h_t\) montada a partir das rodadas anteriores. Dê a ele \(T\) mensagens sorteadas i.i.d. de \(\mathcal D\) e rotuladas por alguma \(h^\star \in \mathcal H\), e depois escolha uma rodada \(r\) ao acaso, com distribuição uniforme em \([T]\). Mostre que \(\mathbb E[L_{\mathcal D}(h_r)] \le M_A(\mathcal H) / T\), em que a esperança é sobre as mensagens e sobre \(r\).

::: fold Uma dica para o Problema 2
A hipótese \(h_t\) foi montada sem ver \(x_t\). Então qual é a chance, dadas as mensagens anteriores, de \(h_t\) errar em \(x_t\)?
:::

::: fold A resposta do Problema 2
\(h_t\) depende só de \(x_1, \dots, x_{t-1}\) e dos rótulos delas, e \(x_t\) é um sorteio novo. Então a chance de um erro na rodada \(t\), dadas as mensagens anteriores, é \(L_{\mathcal D}(h_t)\). Tirando a média sobre tudo e somando as rodadas, \(\sum_t \mathbb E[L_{\mathcal D}(h_t)]\) é o número esperado de erros, que é no máximo \(M_A(\mathcal H)\) porque a sequência é realizável. Escolher \(r\) ao acaso tira a média dos \(T\) termos, logo \(\mathbb E[L_{\mathcal D}(h_r)] \le M_A(\mathcal H) / T\).
:::
