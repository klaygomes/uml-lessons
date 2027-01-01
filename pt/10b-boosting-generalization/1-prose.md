# Boosting nas mensagens novas

## Quero isso por escrito

O filtro de contagem de palavras que o aprendiz (*learner*, o programa que aprende com os exemplos) montou na lição 10a foi para o ar com uma nota de versão toda alegre: “erra 0,9% das mensagens.” Uma semana depois, o jurídico de um cliente quis esse número no contrato, e o advogado fez a pergunta incômoda: “0,9% de **quais** mensagens?”

A resposta é: das vinte mil em que o filtro foi treinado. Esses 0,9% são o risco empírico, e tudo o que a lição 10a provou sobre aquela votação é sobre o risco empírico. Nada daquilo fala da próxima mensagem que vai chegar. Você já viu um histórico impecável assim: o memorizador da lição 1 acertava todas as mensagens que tinha visto, mas no resto não passava de uma moeda.

A sua chefe cuidou da negociação e voltou com um número e um prazo: “**0,20. Até sexta.**” Trocando em miúdos: com probabilidade de pelo menos 95%, o risco verdadeiro do filtro nas mensagens novas é no máximo 0,20, calculado a partir das mensagens rotuladas que você tem em mãos, sem medir nada em mensagens que você não tem.

0,20 parece moleza depois de 0,009. O time tem um plano que parece mais moleza ainda: rodar mais rodadas, já que mais rodadas empurraram os erros para baixo. Só que mais rodadas também fazem o filtro poder virar muito mais coisas, e a lição 4 mostrou o que a flexibilidade custa: quanto mais regras para escolher, maior a chance de a vencedora só parecer boa.

Então quanto cada rodada a mais encarece a promessa? E para quantas rodadas dá para assinar embaixo?

::: fold Lição 10a enferrujada? As cinco coisas de que você precisa
- **Rótulos.** Spam é \(+1\) e ok é \(-1\). A função sinal só responde esses dois: \(\operatorname{sign}(u) = +1\) se \(u > 0\) e \(-1\) nos outros casos, então \(\operatorname{sign}(0) = -1\).
- **Decision stumps.** Um stump olha uma contagem de palavra e compara com um limiar: \(h_{j, \theta, b}(x) = b \cdot \operatorname{sign}(x_j - \theta)\). Numa reta, é \(x \mapsto b \cdot \operatorname{sign}(x - \theta)\). Os stumps são a **classe base** \(B\), e achar o melhor deles, com quaisquer pesos nos exemplos (o ERM em \(B\)), é rápido.
- **AdaBoost** roda \(T\) rodadas. A rodada \(t\) escolhe um stump \(h_t\) com risco ponderado \(\varepsilon_t\) e dá a ele o voto \(w_t = \tfrac12 \log(1/\varepsilon_t - 1)\). O filtro é \(h_s(x) = \operatorname{sign}\big(\sum_{t=1}^T w_t h_t(x)\big)\).
- **O teorema.** Se toda rodada tem \(\varepsilon_t \le \tfrac12 - \gamma\), então \(L_S(h_s) \le Z_T \le e^{-2\gamma^2 T}\), em que \(Z_T = \prod_{t=1}^T 2\sqrt{\varepsilon_t(1 - \varepsilon_t)}\). \(Z_T\) cai a cada rodada; o risco empírico não precisa cair.
- **As mensagens.** Dez contagens de palavras, cada uma de 0 a 5: “free”, “win”, “click”, “offer”, “cash”, “now”, “prize”, “urgent”, “meeting”, “lunch”. Uma mensagem é spam exatamente quando as oito primeiras somam pelo menos 21. Você treina em 20.000 mensagens rotuladas, e o laboratório guarda 50.000 novas à parte.
:::

## Três mensagens, dois stumps

Esqueça as vinte mil mensagens por um momento. Pegue três e ponha numa reta conforme a contagem de uma palavra: 1, 2 e 3. Cada uma é spam ou ok, então há \(2^3 = 8\) jeitos de rotular as três.

Um stump corta a reta uma vez, então, ao longo da reta, a resposta dele muda no máximo uma vez. Um stump sozinho desenha seis das oito rotulagens. As duas encrenqueiras são ok, spam, ok e spam, ok, spam. Agora dê um segundo stump à votação.

::: guess
Uma votação de dois stumps, com os cortes e os votos que você quiser. Quantas das 8 rotulagens de três mensagens essa votação consegue desenhar?

- 6: Isso é o stump sozinho. O segundo ajuda, sim: dê votos opostos aos dois cortes e veja o que acontece entre eles.
+ 7: Isso. Uma das duas encrenqueiras cai, e a outra aguenta firme.
- 8: Tentador, dois cortes para duas mudanças, mas veja o que acontece com as duas pontas da reta.

---

Corte em 1,5 e em 2,5, e faça cada stump dizer \(+1\) acima do próprio corte. Dê voto \(+1\) ao primeiro e \(-1\) ao segundo. Os scores em 1, 2 e 3 são \(0\), \(2\) e \(0\), e um score 0 conta como \(-1\), ok. Ou seja, dá ok, spam, ok, e é uma encrenqueira a menos.

A outra é spam, ok, spam. Para mudar duas vezes, essa rotulagem precisa de um corte em cada intervalo, e a gente pode deixar os dois stumps dizerem \(+1\) acima do corte, já que o sinal pode ficar no voto. Abaixo dos dois cortes, os dois stumps dizem \(-1\). Acima dos dois, os dois dizem \(+1\). Então o score da mensagem 3 é exatamente o negativo do score da mensagem 1, e os dois não podem ser positivos. **Dois stumps desenham 7 das 8.**

[[diagram:reach]]
:::

Já dá para ver um bom pedaço da história: um stump desenha 6, dois desenham 7 e três desenham todas as 8. **Passar de um stump para três deu formas novas ao filtro.** Ganhar formas é bom, porque a regra verdadeira do spam pode precisar de uma forma que poucas rodadas não fazem. E é ruim também, porque um filtro que consegue desenhar qualquer coisa consegue desenhar os seus vinte mil rótulos por coincidência.

::: /guess

## Quanto custa cada rodada a mais

O que o AdaBoost entrega não é um stump, é uma votação de \(T\) stumps, e ela mora numa classe própria, chamada \(L(B, T)\): **toda votação de \(T\) hipóteses base, com os votos que você quiser.**

Para ver uma delas, pegue uma mensagem com “free” uma vez e “click” quatro vezes. Os três stumps das dez mensagens da lição 10a perguntam se “free” passa de 0,5, se “free” passa de 2,5 e se “click” passa de 3,5, então respondem \(+1, -1, +1\). O AdaBoost deu a eles os votos 0,693, 0,973 e 1,282 nessas três rodadas (o programa escreve os três como logaritmos).

::: formula
\[ \begin{aligned} \part{set}{L(B, T)} = \Big\{\, &x \mapsto \part{sign}{\operatorname{sign}\Big( \part{sum}{\sum_{t=1}^T \part{one}{w_t\, h_t(x)}} \Big)} : \\ &\part{w}{w \in \mathbb R^T},\ \part{h}{h_1, \dots, h_T \in B} \,\Big\} \end{aligned} \]

```python
import math

def sign(u):
    return 1 if u > 0 else -1

w = <<w|[math.log(2), math.log(7) / 2, math.log(13) / 2]>>
hs = <<h|[lambda x: 1 if x[0] > 0.5 else -1,
      lambda x: 1 if x[0] > 2.5 else -1,
      lambda x: 1 if x[1] > 3.5 else -1]>>

<<set|def vote(x):>>
    return <<sign|sign(<<sum|sum(<<one|wt * h(x)>>
                    for wt, h in zip(w, hs))>>)>>

print(vote((1, 4)), vote((1, 1)))
```

```text
1 -1
```

- h: \(T\) hipóteses da classe base, podendo repetir.
  Here: os três stumps das dez mensagens da lição 10a: “free” acima de 0,5, “free” acima de 2,5, “click” acima de 3,5. (No Python, os decimais levam ponto no lugar da vírgula.)
- w: Uma lista de \(T\) números reais, um voto por stump.
  Here: 0,693, 0,973 e 1,282.
- one: Cada stump responde \(+1\) ou \(-1\), e o voto diz com que força.
  Here: na mensagem com 1 “free” e 4 “click”, as respostas são \(+1, -1, +1\).
- sum: Some as três respostas, cada uma com a sua força. Isso é o score.
  Here: \(0.693 - 0.973 + 1.282 = 1.003\).
- sign: Score positivo é spam, qualquer outra coisa é ok.
  Here: spam.
- set: As chaves reúnem todas as funções com essa cara, para todas as escolhas de stumps e votos. O código monta só uma delas.
  Here: a nossa votação é um membro de \(L(B, 3)\).
- all: A classe de tudo o que um filtro de \(T\) rodadas poderia vir a ser.
  Here: este programa imprime spam para \((1, 4)\) e ok para \((1, 1)\).
:::

Leia uma votação em duas etapas. Primeiro, os stumps transformam uma mensagem \(x\) numa lista de \(T\) respostas, \(\psi(x) = (h_1(x), \dots, h_T(x))\) (esse é o “psi”). Aquela mensagem virou \((1, -1, 1)\). Depois os votos pesam essa lista e pegam o sinal, o que é exatamente um **semiespaço** da lição 9a, sem termo de viés. Uma votação de stumps é um semiespaço montado em cima de stumps.

Uma classe maior tem um lado bom e um ruim, como a lição 5 mostrou. O melhor membro dela só pode melhorar (o **erro de aproximação**), mas a sua escolha pode acabar mais longe desse melhor (o **erro de estimação**). Esse segundo é um risco, não uma certeza. O número de rodadas \(T\) é o controle que mexe nos dois.

Para assinar qualquer coisa, a gente precisa do segundo em forma de número. E aqui a sala de correio faz um favor: as mensagens possíveis são em número finito. Dez contagens de 0 a 5 dão \(6^{10} = 60{,}466{,}176\) delas. Duas votações que concordam em cada uma dessas são o mesmo filtro, então dá para contar filtros, e a lição 4 sabe o que fazer com uma classe finita.

Comece pelos stumps sozinhos: quantos existem? Uma contagem de 0 a 5 pode ser cortada em 5 lugares, cada corte pode ser lido nas duas direções, e são 10 palavras. Some “sempre spam” e “sempre ok”: \(5 \cdot 2 \cdot 10 + 2 = 102\) stumps diferentes.

Com \(m\) mensagens rotuladas, sorteadas de forma independente da mesma fonte que as mensagens novas, com probabilidade de pelo menos \(1 - \delta\), toda hipótese \(h\) de uma classe finita \(\mathcal H\) tem

::: formula
\[ \part{off}{|L_{\mathcal D}(h) - L_S(h)|} \le \part{root}{\sqrt{\frac{\part{top}{\log(2 \part{size}{|\mathcal H|} / \delta)}}{\part{m}{2m}}}} \]

```python
import math

m, delta = 20_000, 0.05
size = <<size|102>>
top = <<top|math.log(2 * size / delta)>>
<<off|distance>> = <<root|math.sqrt(top / <<m|(2 * m)>>)>>
print(round(distance, 4))
```

```text
0.0144
```

- size: O número de regras diferentes na classe.
  Here: os stumps. 10 palavras, 5 lugares para cortar, 2 direções, mais “sempre spam” e “sempre ok”: 102.
- top: O logaritmo do tamanho da classe, já com a confiança \(\delta\) embutida. Uma classe duas vezes maior só soma \(\log 2\).
  Here: \(\log 4080 \approx 8.3\).
- m: O dobro do número de mensagens rotuladas. Mais rótulos, menor a distância.
  Here: 40.000.
- root: A distância que nenhuma regra da classe ultrapassa.
  Here: 0,0144.
- off: Quanto o risco verdadeiro e o risco empírico de uma regra se afastam, seja qual for o maior. (Barras em volta de um número são o tamanho dele sem o sinal; barras em volta de uma classe contam os membros.)
  Here: cerca de 1,4 ponto no máximo, para os 102 stumps de uma vez.
- all: Toda regra da classe parece, nos seus rótulos, mais ou menos tão boa quanto é de verdade.
  Here: com 95% de confiança, em nenhum stump o risco empírico fica a mais de 0,0144 do risco verdadeiro.
:::

Um stump sozinho é quase honesto. Agora deixe ele votar. Quantos filtros diferentes \(T\) stumps conseguem montar? Primeiro escolha os stumps: no máximo \(102^T\) jeitos. Depois conte o que os votos conseguem fazer com esses stumps. Os votos formam um semiespaço em \(T\) dimensões, uma por stump, e a dimensão VC desse semiespaço é \(T\) (lição 9a). Então o lema de Sauer (lição 6b) permite no máximo \((e \cdot 6^{10}/T)^T\) rotulagens diferentes das \(6^{10}\) mensagens. Multiplique os dois.

::: cauliflower
A conta é curta, mas chatinha, e está no bloco dobrado logo abaixo do teorema. Dá para assinar um contrato sem ela.
:::

Pegue o logaritmo dessa contagem e ponha no lugar em que estava \(\log |\mathcal H|\). Falta mais uma conta a pagar. Você vai testar vários valores de \(T\) e ficar com o que gostar, então a promessa tem que valer para todos os \(T = 1, \dots, 100\) de uma vez. Dê a cada valor uma fatia própria da dúvida, \(\delta/100\), o truque da lição 7a. O 2 da lição 4 e as suas 100 tentativas dão o \(200/\delta\) que você vai ver abaixo. O que sai é o preço que a gente cobra por \(T\) rodadas, chamado de **folga**\((T)\) (nas fórmulas e no código ele aparece como `gap`, o nome em inglês):

::: formula
\[ \operatorname{gap}(T) = \part{root}{\sqrt{\frac{\begin{gathered} \part{size}{\part{stumps}{T \log 102} + \part{split}{T\,(1 + \log 6^{10} - \log T)}} \\ {} + \part{conf}{\log(200/\delta)} \end{gathered}}{\part{m}{2m}}}} \]

```python
import math

m, delta = 20_000, 0.05

def gap(T):
    stumps = <<stumps|T * math.log(102)>>
    split = <<split|T * (1 + 10 * math.log(6) - math.log(T))>>
    conf = <<conf|math.log(200 / delta)>>
    size = <<size|stumps + split>>
    return <<root|math.sqrt((size + conf) / <<m|(2 * m)>>)>>

for T in (1, 10, 20, 40, 60, 100):
    print(T, round(gap(T), 3))
```

```text
1 0.028
10 0.074
20 0.102
40 0.142
60 0.171
100 0.218
```

- stumps: Quais stumps? No máximo 102 opções em cada uma das \(T\) rodadas.
  Here: cerca de \(4.6\) por rodada.
- split: Quais votos? A contagem de Sauer para o semiespaço de cima, em logaritmo.
  Here: cerca de \(1 + 17.9 - \log T\) por rodada.
- size: Os dois juntos são um teto para \(\log |L(B, T)|\), o log do número de filtros diferentes.
  Here: cerca de 794 em \(T = 40\).
- conf: A conta da confiança: \(2/\delta\), vezes 100 pelos 100 valores de \(T\).
  Here: \(\log 4000 \approx 8.3\).
- m: O dobro dos rótulos.
  Here: 40.000.
- root: A raiz quadrada transforma uma contagem numa distância entre riscos.
  Here: \(\operatorname{gap}(40) \approx 0.142\).
- all: O quanto o risco empírico de um filtro de \(T\) rodadas pode estar fazendo o filtro parecer melhor do que é.
  Here: de 3 pontos com uma rodada a 22 pontos com cem.
:::

Olhe a lista que ele imprime. Até \(\operatorname{gap}(1)\) é o dobro do 0,0144 de antes, porque esse valor paga também pela votação em cima e pelas 100 tentativas. A quantidade de filtros que a gente contou cresce a cada rodada, e a folga junto, mais ou menos como \(\sqrt{T}\). Isso dá uma coisa que se pode assinar:

**Teorema (o certificado).** Sejam as \(m\) mensagens rotuladas sorteadas i.i.d. da fonte \(\mathcal D\) das mensagens novas. Com probabilidade de pelo menos \(1 - \delta\) nesse sorteio, toda votação \(h\) de \(T\) stumps, para todo \(T \le 100\), satisfaz
\[ L_{\mathcal D}(h) \le L_S(h) + \operatorname{gap}(T). \]
Tip: Uma votação não erra mais nas mensagens novas do que erra nos seus rótulos, somado um preço pelo número de rodadas, a não ser num sorteio azarado.
Formal: Vale para todas as votações de \(T \le 100\) stumps ao mesmo tempo, com probabilidade de pelo menos \(1 - \delta\) no sorteio i.i.d. das mensagens rotuladas.

**O risco verdadeiro é no máximo o risco empírico mais um preço que cresce com \(T\).** O lado direito a gente chama de **risco certificado**. Você calcula esse número a partir dos seus próprios rótulos, e é ele que vai no contrato.

::: fold Por que a contagem está certa, e por que o certificado sai dela
A gente conta as funções diferentes de \(L(B, T)\) em \(\mathcal X = \{0, \dots, 5\}^{10}\).

::: steps
Conte a classe base. Uma contagem assume seis valores, então há 5 lugares para cortar, em 2 direções, em 10 palavras, mais os dois stumps constantes: \(2 \cdot 10 \cdot 5 + 2 = 102\) funções diferentes em \(\mathcal X\).
Why: dois stumps que concordam em todas as mensagens têm o mesmo risco verdadeiro e o mesmo risco empírico, então só funções diferentes importam.

Escolha os \(T\) stumps, em ordem. Há no máximo \(102^T\) jeitos.
Why: cada rodada escolhe um entre 102.

Fixe essa escolha. As listas \(\psi(x) \in \{\pm 1\}^T\) agora estão fixas, e os votos rotulam essas listas como faz um semiespaço homogêneo em \(\mathbb R^T\). Semiespaços assim têm dimensão VC \(T\) (lição 9a), então fazem no máximo \((e |\mathcal X| / T)^T\) rotulagens de \(|\mathcal X|\) pontos.
Why: é o lema de Sauer (lição 6b). Pode haver menos listas diferentes que mensagens, no máximo \(2^T\). Se há mais de \(T + 1\), Sauer se aplica, e a contagem de Sauer só cresce com o número de pontos; se não, há no máximo \(2^{T+1}\) rotulagens, bem abaixo de \((e|\mathcal X|/T)^T\) para \(T \le 100\).

Multiplique: \(|L(B, T)| \le 102^T (e |\mathcal X| / T)^T\).
Why: todo filtro da classe vem de uma escolha de stumps seguida de uma rotulagem das listas.
:::

*Prova do certificado.* Lição 4: para uma classe finita e \(m\) exemplos i.i.d., a desigualdade de Hoeffding e a cota da união dão, com probabilidade de pelo menos \(1 - \delta'\), \(|L_{\mathcal D}(h) - L_S(h)| \le \sqrt{\log(2 |\mathcal H| / \delta') / (2m)}\) para todo \(h \in \mathcal H\). Aplique isso a \(\mathcal H = L(B, T)\) com \(\delta' = \delta/100\), de modo que \(2/\delta' = 200/\delta\), e use a contagem de cima, cujo logaritmo é \(T(\log 102 + 1 + \log 6^{10} - \log T)\). Pela cota da união em \(T = 1, \dots, 100\), as cem afirmações valem juntas com probabilidade de pelo menos \(1 - \delta\). Guarde só o sentido \(L_{\mathcal D}(h) - L_S(h) \le \operatorname{gap}(T)\). \(\blacksquare\)
:::

::: talk
**Risco Empírico:** Eu sou 0,009. Me põe no contrato.

**Risco Verdadeiro:** Você é 0,009 em vinte mil mensagens que o filtro já estudou.

**Risco Empírico:** Eu sou o único de nós dois que alguém consegue calcular.

**Risco Verdadeiro:** É justo. Ninguém me lê numa tela. Mas sou eu que vou parar na caixa de entrada do cliente.

**Risco Empírico:** Então quão longe um do outro a gente pode estar?

**Risco Verdadeiro:** Depende de quantos filtros disputaram a vaga com você. Se você saiu do meio de uma multidão enorme, pode ter sido só sorte.

**Risco Empírico:** Então me cobre pela multidão.

**Risco Verdadeiro:** Isso é a folga. Some a folga a você, e alguém pode assinar.
:::

::: questions
**O certificado liga para o fato de ter sido o AdaBoost que achou o filtro?** Não. O certificado cobre toda votação de \(T\) stumps, tenha você chegado na votação como for. Por isso dá para usar depois de ter olhado os rótulos.

**Os 95% são sobre o quê?** São sobre a sorte no sorteio das suas 20.000 mensagens. A chance de elas serem tão pouco representativas que algum número certificado saia errado é de no máximo 5%. E isso supõe que as mensagens novas vêm da mesma fonte.

**Por que não separar uns rótulos e testar neles?** É uma boa ideia, e ela tem regras próprias. Fica para mais adiante. Nesta semana o filtro foi montado com todas as vinte mil, então não sobrou mensagem intocada para testar.
:::

::: think
Antes de mexer em qualquer coisa: \(\operatorname{gap}(100)\) é 0,218. Você colocou 100 rodadas no ar. O que o nosso certificado consegue dizer sobre esse filtro, mesmo que o filtro não tivesse errado nada?
:::

## Conserte o bug

É sexta-feira. Você tem as vinte mil mensagens rotuladas, o aprendiz de stumps e um controle só: o número de rodadas \(T\). O jurídico assina quando o risco certificado, \(L_S + \operatorname{gap}(T)\), é **no máximo 0,20**.

Você sabe \(\operatorname{gap}(T)\) antes de treinar qualquer coisa. O risco empírico, só treinando. Teste quantos valores de \(T\) quiser: os cem já foram pagos no \(\delta/100\), então uma segunda tentativa não enfraquece a promessa.

[[lab-act2]]

## Assinado

Para o seu time, a história termina assim. O contrato saiu com um filtro mais curto que o da nota de versão: 40 rodadas, com a promessa de no máximo 0,174. Nas mensagens novas esse filtro errou 0,032, então o teto aguentou com sobra. O filtro de 100 rodadas teria se saído melhor ali, com 0,008. Só que a nossa contagem não deixava prometer isso.

::: guess
O nosso certificado deu 0,227 para o filtro de 100 rodadas. Será que alguém conseguiria assinar esse filtro abaixo de 0,20?

- Não, só a folga já passa de 0,20: É o que a nossa contagem diz. A nossa contagem é toda a verdade sobre a classe?
+ Sim, alguém conseguiria: Isso. E agora vou confessar uma coisa.
- Só com mais rótulos: Mais rótulos resolveriam. Uma coisa que não custa nada também.

---

Nestas mensagens existem só 51 stumps diferentes, se um stump e a imagem dele no espelho contarem como um (um voto negativo transforma um no outro): 10 palavras vezes 5 cortes, mais o constante. Então uma votação de qualquer tamanho é um jeito de pesar esses 51, e depois de 51 rodadas, rodadas a mais não acrescentam filtro nenhum.

Conte desse jeito. Um semiespaço em 51 dimensões faz no máximo \((e \cdot 6^{10}/51)^{51}\) rotulagens, há uma classe só em vez de cem, e uma folga só, **0,139**, cobre qualquer número de rodadas. O filtro de 100 rodadas ganha um certificado de \(0.0088 + 0.1386 \approx\) **0,147**.

A nossa folga não parava de subir porque a nossa contagem era generosa, e não porque a classe não parava de crescer. O contrato assinado continua verdadeiro, já que um teto frouxo não deixa de ser um teto. E vale a pena contar melhor. (Escolha o seu jeito de contar antes de olhar os resultados, como todo o resto.)
:::

::: recap
1. Um filtro de \(T\) rodadas é um membro de \(L(B, T)\), um semiespaço montado em cima de \(T\) stumps. Mais rodadas conseguem desenhar mais formas.
2. Uma classe maior pode se ajustar melhor, e o histórico dela nos seus rótulos quer dizer menos. O nosso preço por \(T\) rodadas é \(\operatorname{gap}(T)\).
3. O **risco certificado** \(L_S + \operatorname{gap}(T)\) é um teto para o risco verdadeiro, não uma previsão. Ele vale com probabilidade de pelo menos \(1 - \delta\) para todos os \(T \le 100\) de uma vez.
4. O risco empírico tende a cair enquanto a folga sobe, então a melhor promessa fica no meio.
:::

O contrato estava assinado, a caixa de entrada estava quieta, e aí a sua chefe leu o anexo. “Por que stumps, e não arvorezinhas com duas perguntas de profundidade? Por que essas dez palavras, e não cinquenta? Quem escolheu?”

O número de rodadas está coberto: você pagou pelos cem valores logo de cara. Mas todos os outros ajustes foram mexidos enquanto alguém olhava os mesmos vinte mil rótulos e ficava com o que parecia melhor neles. Cada escolha feita assim faz esses rótulos favorecerem o filtro um pouco mais, e o certificado nunca ficou sabendo. Alguns desses ajustes deixam a classe muito maior (cinquenta palavras empurram \(\operatorname{gap}(40)\) para além de 0,30), e não tem como pagar por uma escolha que ninguém anotou. Então como escolher as rodadas, a profundidade e as palavras sem enganar a si mesmo?

## A execução inteira, agora que está assinada

Esta parte é opcional, como tudo daqui para baixo. Aqui está uma execução do AdaBoost nas mensagens do laboratório, \(T\) rodadas por linha. A última coluna é o erro nas 50.000 mensagens novas, que uma sala de correio de verdade não teria.

| \(T\) | \(L_S\) | \(Z_T\) | folga | certificado | novas |
|---|---|---|---|---|---|
| 1 | 0,370 | 0,966 | 0,028 | 0,398 | 0,377 |
| 10 | 0,157 | 0,598 | 0,074 | 0,231 | 0,158 |
| 20 | 0,103 | 0,446 | 0,102 | 0,206 | 0,105 |
| 30 | 0,065 | 0,349 | 0,124 | 0,189 | 0,066 |
| 40 | 0,033 | 0,289 | 0,142 | 0,174 | 0,032 |
| 60 | 0,023 | 0,227 | 0,171 | 0,194 | 0,024 |
| 80 | 0,006 | 0,191 | 0,196 | 0,202 | 0,006 |
| 100 | 0,009 | 0,168 | 0,218 | 0,227 | 0,008 |

[[diagram:tradeoff]]

O risco empírico cai depressa, depois se arrasta, e até sobe entre 80 e 100 rodadas, o mesmo sobe e desce que a lição 10a viu em dez mensagens. \(Z_T\) fica acima dele e cai todas as vezes, como o teorema daquela lição prometeu. O risco certificado chega ao fundo em cerca de 0,173, com 39 rodadas. Todo \(T\) de 23 a 74, e por um fio o 76, fica em 0,20 ou menos.

E o erro nas mensagens novas? Continua baixo com 100 rodadas. Nestas mensagens, as rodadas a mais não fizeram muito mal, mas o certificado não tem como saber disso: o certificado precisa valer para qualquer fonte de mensagens e qualquer votação da classe, então cobra pelo que contou da classe.

::: questions
**Mais rodadas não dão um filtro melhor?** Dão um risco empírico menor, em geral, e um preço maior no nosso certificado, com certeza. Aqui, 100 rodadas ganham de 40 nos rótulos, e certificam 0,227 contra 0,174.

**A lição 10a não provou que o AdaBoost aprende?** Provou que o AdaBoost derruba o risco empírico. Mas para as mensagens novas faltava um ingrediente: o tamanho de \(L(B, T)\).

**Então o filtro vai errar 0,174 das mensagens novas?** Não. Isso é um teto, não uma previsão. Com 80 rodadas, o risco certificado é 0,202 e o erro nas novas é 0,006.
:::

O custo em tempo é pequeno. O AdaBoost com stumps leva \(O(dm \log m + Tdm)\) com \(d\) palavras (lição 10a), o certificado leva uma linha de conta por \(T\), e o filtro no ar faz \(T\) perguntas de stump por mensagem.

## Até onde uma votação se dobra?

Três mensagens deram 6, 7 e 8. E quatro? Você escolhe os rótulos e o número de stumps.

[[lab]]

Agora, o porquê do que você acabou de ver, para uma reta com qualquer comprimento. Corte a reta em \(\theta_1 < \theta_2 < \dots < \theta_{r-1}\), faça \(\theta_0 = -\infty\) e \(\theta_r = +\infty\), e dê a cada pedaço \((\theta_{i-1}, \theta_i]\) um rótulo próprio \(\alpha_i \in \{\pm 1\}\). Isso é uma hipótese **constante por partes** \(g_r\), e \(G_r\) é a classe das que têm no máximo \(r\) pedaços.

::: formula
\[ g_r(x) = \part{sum}{\sum_{i=1}^r \part{label}{\alpha_i}\, \part{inside}{\mathbb 1[x \in (\theta_{i-1}, \theta_i]]}} \]

```python
import math

def g(x, thetas, alphas):
    th = [-math.inf] + thetas + [math.inf]
    return <<sum|sum(<<label|a>> for i, a in enumerate(alphas, 1)
               if <<inside|th[i - 1] < x <= th[i]>>)>>

print([g(x, [2, 4], [-1, 1, -1]) for x in (1, 2, 3, 4, 5)])
```

```text
[-1, -1, 1, 1, -1]
```

- inside: 1 se \(x\) está no pedaço \(i\), depois do corte da esquerda e até o corte da direita, e 0 se não.
  Here: o ponto 3 está em \((2, 4]\), o segundo pedaço.
- label: O rótulo daquele pedaço.
  Here: \(+1\).
- sum: Só um pedaço contém \(x\), então só um termo sobrevive.
  Here: os outros dois termos são 0.
- all: Ache o pedaço em que \(x\) cai e devolva o rótulo dele.
  Here: cada corte pertence ao pedaço da esquerda, então o 2 recebe \(-1\) e o 4 recebe \(+1\).
:::

O caso mais difícil é o que alterna, \(\alpha_i = (-1)^i\): cada corte vira o rótulo. Uma votação de \(T\) stumps consegue desenhar qualquer escada dessas com \(T\) pedaços:

::: formula
\[ \begin{gathered} h(x) = \part{sign}{\operatorname{sign}\Big( \part{sum}{\sum_{t=1}^T \part{vote}{w_t}\, \part{stump}{\operatorname{sign}(x - \theta_{t-1})}} \Big)} \\ \part{first}{w_1 = \tfrac{(-1)^T}{2}}, \quad \part{rest}{w_t = (-1)^t \ (t \ge 2)} \end{gathered} \]

```python
def sign(u):
    return 1 if u > 0 else -1

def staircase(T, thetas):
    w = [<<first|(-1) ** T / 2>>]
    w += <<rest|[(-1) ** t for t in range(2, T + 1)]>>
    th = [-1] + thetas
    return lambda x: <<sign|sign(<<sum|sum(<<vote|w[t]>> * <<stump|sign(x - th[t])>>
                              for t in range(T))>>)>>

for T in range(1, 8):
    thetas = [2 * t for t in range(1, T)]
    h = staircase(T, thetas)
    piece = lambda x: 1 + sum(x > th for th in thetas)
    assert all(h(x) == (-1) ** piece(x) for x in range(2 * T))
print("h equals g for T = 1, ..., 7")
```

```text
h equals g for T = 1, ..., 7
```

- stump: O stump \(t\) passa de \(-1\) para \(+1\) no corte \(\theta_{t-1}\).
  Here: para \(T = 4\), os stumps 2, 3 e 4 viram em três cortes.
- first: O primeiro stump tem \(\theta_0 = -\infty\), então sempre diz \(+1\). O meio voto dele é um deslocamento.
  Here: para \(T = 4\), é \(+\tfrac12\). O código põe um limiar em \(-1\), abaixo de todas as contagens.
- rest: Os outros votos se alternam, então cada corte que você atravessa mexe o score em 2, para cima, depois para baixo.
  Here: \(+1, -1, +1\).
- vote: Cada resposta vezes o seu voto.
  Here: o voto do stump 3 é \(-1\).
- sum: O score em cada pedaço.
  Here: \(-0.5, 1.5, -0.5, 1.5\).
- sign: O score nunca é 0, e o sinal dele vira a cada corte.
  Here: \(-, +, -, +\).
- all: Um stump por corte, votos alternados e um deslocamento de meio voto.
  Here: o programa confere isso de um a sete stumps.
:::

[[diagram:staircase]]

Aquele sinal em \(w_1\) faz diferença: com \(+\tfrac12\) para todo \(T\), a votação estaria certa nos \(T\) pares e diria \(+1\) em todo lugar nos ímpares. E, na reta inteira, nenhum stump é constante, mas, num número finito de pontos, um limiar abaixo de todos faz o serviço.

Agora lembre a dimensão VC da lição 6a, o tamanho do maior conjunto de pontos que uma classe consegue **fragmentar** (*shatter*: rotular de todos os jeitos possíveis). Pegue \(T\) pontos diferentes quaisquer na reta e uma rotulagem qualquer deles. Corte entre vizinhos com rótulos diferentes: no máximo \(T\) pedaços, e os rótulos se alternam. Se o primeiro pedaço é \(-1\), uma escada desenha isso (os stumps que sobram ganham voto 0). Se é \(+1\), troque o sinal de todos os votos. Então toda rotulagem sai desenhada, e \(\operatorname{VCdim}(L(B, T)) \ge T\). **Numa reta, onde um corte pode ir para qualquer lugar, mais rodadas querem dizer uma classe mais rica, sem teto.** (Com as contagens das mensagens a história é outra: com seis valores cada uma, só existem aqueles 51 stumps, contando um stump e a imagem dele no espelho como um só.)

O valor exato depende de \(T\) ser ímpar: é \(T + 1\) com \(T\) ímpar e \(T\) com \(T\) par.

::: fold Por que ímpar e par são diferentes
Entre dois pontos vizinhos, o score só muda se houver um limiar ali, então \(T\) stumps mudam de sinal no máximo \(T\) vezes. Uma rotulagem alternada de \(T + 2\) pontos precisa de \(T + 1\) mudanças, então a dimensão VC é no máximo \(T + 1\).

Em \(T + 1\) pontos, qualquer rotulagem com menos de \(T\) mudanças é uma escada com no máximo \(T\) pedaços. Só as alternadas precisam dos \(T\) stumps como cortes de verdade entre os pontos. Embuta a direção \(b\) de cada stump no voto dele, de modo que todos digam \(+1\) acima do limiar. À esquerda de todos os cortes o score é \(-\sum_t w_t\), à direita de todos é \(+\sum_t w_t\): as duas pontas são números opostos.

Com \(T\) ímpar, uma rotulagem alternada começa e termina com rótulos diferentes, o que encaixa: votos \(\pm 1\) alternados desenham essa rotulagem. Então \(T + 1\) pontos são fragmentados. Com \(T\) par, a rotulagem começa e termina com o mesmo rótulo. Se esse rótulo é \(-1\), os votos \(+1, -1, +1, -1, \dots\) resolvem: somam 0, então as duas pontas têm score 0 (ok), e o score entre elas vai 2, 0, 2 e assim por diante. Se é \(+1\), tanto \(-\sum_t w_t\) quanto \(\sum_t w_t\) teriam que ser positivos. Impossível, então a dimensão VC é exatamente \(T\). Com \(T = 2\), é o spam, ok, spam do começo da lição.
:::

Então, na reta, a classe cresce pelo menos como \(T\). E, na outra direção, ela também não cresce muito mais depressa, para qualquer classe base de dimensão VC pelo menos 3: **a menos de um logaritmo, a dimensão VC da votação é no máximo \(T\) vezes a da classe base.** O nosso certificado não precisou disso, já que dava para contar filtros num conjunto finito de mensagens. Na reta inteira, onde não há o que contar, a ferramenta é esta. (Os stumps numa reta têm dimensão VC 2. A cota de Sauer vale com qualquer \(d\) que seja pelo menos a dimensão VC, então ali você usa 3.)

::: fold O tamanho da classe de votações: enunciado, prova e números
**Lema (a dimensão VC de uma votação).** Seja \(B\) uma classe base com \(d = \operatorname{VCdim}(B)\), e suponha \(T \ge 3\) e \(d \ge 3\). Então
\[ \operatorname{VCdim}(L(B, T)) \le T(d + 1)\big(3 \log(T(d + 1)) + 2\big). \]
Tip: Deixar \(T\) regras votarem permite fragmentar só cerca de \(T\) vezes mais pontos que a classe de onde essas regras vêm, a não ser por um fator de logaritmo.
Formal: Para \(T \ge 3\) e \(d = \mathrm{VCdim}(B) \ge 3\).

(Aqui \(d\) é uma dimensão VC, e não o número de palavras. O valor \(d = 3\) abaixo é só de exemplo.)

A gente usa duas ferramentas. O **lema de Sauer** (lição 6b): uma classe de dimensão VC \(d\) faz no máximo \((em/d)^d\) rotulagens de \(m > d + 1\) pontos. E os **semiespaços homogêneos** em \(\mathbb R^T\) têm dimensão VC \(T\) (lição 9a), então fazem no máximo \((em/T)^T\) rotulagens de \(m > T + 1\) pontos.

*Prova.* Seja \(C = \{x_1, \dots, x_m\}\) um conjunto que \(L(B, T)\) fragmenta.

**Com \(m\) pequeno já está resolvido.** Com \(d, T \ge 3\), temos \(T(d+1) \ge 3(d + 1)\) e \(T(d+1) \ge 4T\), e \(3\log(T(d+1)) + 2 \ge 3 \log 12 + 2 > 1\). Então o lado direito do lema passa tanto de \(d + 1\) quanto de \(T + 1\), e se \(m \le \max(d, T) + 1\) não há nada a provar. Daqui em diante, \(m > d + 1\) e \(m > T + 1\).

**Conte as rotulagens.** Uma hipótese de \(L(B, T)\) rotula \(C\) em duas etapas. Primeiro ela escolhe \(h_1, \dots, h_T \in B\). Só importa como cada \(h_t\) rotula \(C\), e há no máximo \((em/d)^d\) rotulagens dessas, logo no máximo \((em/d)^{dT}\) escolhas de \(T\) delas. Depois, com essas fixas, as listas \(\psi(x_1), \dots, \psi(x_m)\) ficam fixas, e o semiespaço as rotula de no máximo \((em/T)^T\) jeitos. Então \(C\) tem no máximo \((em/d)^{dT} (em/T)^T\) rotulagens.

**Simplifique.** Como \(d \ge 3 > e\), \(e/d < 1\) e \((em/d)^{dT} < m^{dT}\). Como \(T \ge 3\), \((em/T)^T < m^T\). Então a contagem é menor que \(m^{(d+1)T}\).

**Use a fragmentação.** Todas as \(2^m\) rotulagens de \(C\) acontecem, logo \(2^m < m^{(d+1)T}\). O lado esquerdo dobra a cada ponto novo e o direito é só uma potência de \(m\), então isso falha quando \(m\) é grande. Tirando os logaritmos,
\[ m < a \log m, \qquad a = \frac{(d + 1)T}{\log 2}. \]
Tip: O número de pontos fragmentados é menor que um múltiplo fixo do próprio logaritmo, o que impede que esse número seja grande.
Formal: De \(2^m < m^{(d+1)T}\), tirando os logaritmos.

**Transforme isso numa cota para \(m\).** Afirmação: para \(a > 0\) e \(x > 0\), se \(x \ge 2a \log a\), então \(x \ge a \log x\). Se \(a \le \sqrt e\), a função \(x - a \log x\) é mínima em \(x = a\) (a derivada \(1 - a/x\) muda de sinal ali), onde vale \(a(1 - \log a) \ge 0\), logo \(x \ge a \log x\) para todo \(x > 0\). Se \(a > \sqrt e\), então \(2 \log a > 1\), logo \(2a \log a > a\), e \(x - a \log x\) cresce para \(x > a\). Em \(x = 2a \log a\) ela vale \(a \log\big(a / (2 \log a)\big)\), que não é negativo porque \(a - 2 \log a\) é mínimo em \(a = 2\), onde vale \(2 - 2 \log 2 > 0\). Então a afirmação vale. Leia ao contrário: \(m < a \log m\), logo \(m < 2a \log a\).

**Abra o \(a\).**
\[ 2a \log a = \frac{2}{\log 2}(d+1)T \Big( \log((d+1)T) + \log\frac{1}{\log 2} \Big). \]
Tip: Isto escreve o limite do número de pontos trocando o nome curto por aquilo que ele representa.
Com \(2/\log 2 \approx 2.885\) e \(\log(1/\log 2) \approx 0.367\), isso é no máximo \((d + 1)T\big(2.885 \log((d+1)T) + 1.06\big) \le (d + 1)T\big(3 \log((d+1)T) + 2\big)\). Então todo conjunto fragmentado é menor que a cota do lema. \(\blacksquare\)

**Números**, para \(d = 3\) e \(T = 10\). O programa compara logaritmos: acha o maior \(m\) em que a contagem ainda permite \(2^m\) rotulagens, depois a cota intermediária \(2a \log a\), depois a cota do lema, e o lema de novo em \(T = 40\) e 100.

::: formula
\[ \part{need}{2^m} \le \part{count}{\part{base}{(em/d)^{dT}}\, \part{half}{(em/T)^{T}}} \]

```python
import math

def fits(m, d, T):
    base = <<base|d * T * math.log(math.e * m / d)>>
    half = <<half|T * math.log(math.e * m / T)>>
    return <<need|m * math.log(2)>> <= <<count|base + half>>

d, T = 3, 10
m = max(m for m in range(T + 2, 2000) if fits(m, d, T))
a = (d + 1) * T / math.log(2)
lemma = T * (d + 1) * (3 * math.log(T * (d + 1)) + 2)
print(m, round(2 * a * math.log(a)), round(lemma))
for T in (40, 100):
    print(T, round(T * 4 * (3 * math.log(T * 4) + 2)))
```

```text
307 468 523
40 2756
100 7990
```

- base: As escolhas de \(T\) rotulagens da classe base: uma contagem de Sauer por rodada.
  Here: \(dT = 30\) fatores de \(em/3\).
- half: A contagem de Sauer para o semiespaço de cima.
  Here: 10 fatores de \(em/10\).
- count: Multiplique os dois, o que em logaritmos é uma soma.
  Here: um teto para as rotulagens de \(m\) pontos.
- need: O que fragmentar \(m\) pontos exige.
  Here: \(2^{307}\) ainda cabe embaixo do teto, \(2^{308}\) não.
- all: Para fragmentar, a classe precisa fazer todas as rotulagens, então \(2^m\) não pode passar da contagem.
  Here: nenhum conjunto de 308 pontos é fragmentado. O 523 do lema, mais simples, é mais frouxo, e também é quase linear em \(T\).
:::
:::

## Uma votação que encontra rostos

Com contagens, stumps e votos também se montou um dos detectores mais conhecidos da visão computacional, o detector de rostos de Viola e Jones. Esta imagem pequena em tons de cinza, 24 por 24 pixels, é um rosto? Então \(\mathcal X\) é o conjunto das matrizes \(24 \times 24\) de níveis de cinza, e os rótulos são \(\pm 1\).

Cada hipótese base é \(h(x) = f(g(x))\): um número \(g\) lido da imagem, e depois um stump \(f\) sobre esse número. Cada \(g\) é um retângulo \(R\) dentro da imagem mais uma de quatro máscaras. Estique a máscara sobre \(R\) e subtraia umas somas de pixels de outras: duas metades lado a lado (A) ou uma em cima da outra (B), três faixas, com as duas de fora subtraídas da do meio (C), ou quatro quartos, uma diagonal contra a outra (D).

[[diagram:haar]]

Um retângulo fica definido por dois lados horizontais e dois verticais, escolhidos entre 25 linhas da grade em cada direção:

```python
rectangles = (25 * 24 // 2) ** 2
print(rectangles, 24 ** 4, 4 * rectangles)
```

Ele imprime `90000 331776 360000`: 90.000 retângulos, abaixo de \(24^4\) (uma conta grosseira por cima), logo no máximo 360.000 escolhas de \(g\). (Na prática são menos, já que uma máscara precisa de um retângulo que ela consiga dividir por igual: com estas quatro, 134.736. O conjunto dos autores difere um pouco, e o número que eles dão é de mais de 180.000.) O aprendiz fraco é o aprendiz de stumps da lição 10a passando por todos eles: calcule cada \(g\) em cada imagem de treino uma vez, depois ache o melhor stump para os pesos atuais. O primeiro passo é rápido graças a um truque chamado **imagem integral**, e o Problema 2 pede que você o invente.

E o que o boosting escolheu primeiro? Uma medida comparando a faixa dos olhos com a faixa do alto das bochechas, já que os olhos costumam ser mais escuros. Depois uma comparando os olhos com a ponte do nariz. Ninguém contou ao boosting que rosto tem olho.

## Teste o que ficou

::: pencil
Quatro mensagens com contagens 1, 2, 3, 4. Três stumps cortam em 1,5, 2,5 e 3,5, cada um dizendo \(+1\) acima do próprio corte, com votos \(1, -1, 1\). Quais são os quatro scores e rótulos? Por que nenhuma votação de três stumps consegue desenhar \(+, -, +, -, +\) em cinco mensagens? Por que nenhuma votação de dois stumps consegue desenhar os seus quatro rótulos?

:::: answer Confira
Os scores são \(-1, 1, -1, 1\), então os rótulos são \(-, +, -, +\). Entre dois vizinhos, o score só muda onde há um limiar. Três stumps fazem no máximo 3 mudanças de sinal, e \(+, -, +, -, +\) precisa de 4. A sua rotulagem \(-, +, -, +\) precisa de 3, uma a mais do que dois stumps têm.
::::
:::

::: pencil
O certificado repartiu \(\delta = 0.05\) entre 100 valores de \(T\). Reparta entre 1.000. O que acontece com \(\operatorname{gap}(40)\), com \(m = 20{,}000\), e com os valores de \(T\) que passam?

:::: answer Confira
\(\operatorname{gap}(40)\) vai de 0,1416 para 0,1418, e o risco certificado em 40, de 0,1742 para 0,1744. Os valores que passam continuam sendo de 23 a 74, mais o 76. Dez vezes mais opções só acrescentam \(\log 10 \approx 2.3\) dentro da raiz, ao lado de cerca de 802. Escolher entre mais valores de \(T\) sai quase de graça. Mudar a própria classe, com mais palavras ou árvores mais fundas, não: isso mexe no termo grande.
::::
:::

::: pencil
Os seus stumps têm uma vantagem de \(\gamma = 0.05\) em qualquer repesagem, e \(m = 20{,}000\). Depois de quantas rodadas a lição 10a promete um risco empírico de exatamente 0? Calcule nesse ponto o lema do bloco dobrado “O tamanho da classe de votações”, com \(d = 3\). O que o lema consegue prometer sobre as mensagens novas?

:::: answer Confira
É preciso ter \(e^{-2\gamma^2 T} < 1/m\), então \(T > \log(20{,}000)/0.005 \approx 1980.7\): tome \(T = 1{,}981\). O risco empírico é um múltiplo de \(1/m\) menor que \(1/m\), logo é 0. O lema dá cerca de 229.265, mais que os 20.000 rótulos, então esse argumento não promete nada aqui. É o argumento que perdeu o fôlego, e não uma prova de que o filtro decorou: nestas mensagens há só 51 stumps, e contar com eles continua funcionando.
::::
:::

::: pencil
**Problema 1.** Prove que a votação em escada \(h\) de cima é igual a \(g_T\) com \(\alpha_i = (-1)^i\).

:::: answer Confira
Tome \(x\) no pedaço \(s\), \((\theta_{s-1}, \theta_s]\). Os stumps \(t \le s\) dizem \(+1\) e os outros, \(-1\), então o score é \(2P_s - P_T\), em que \(P_s = w_1 + \dots + w_s\). Aqui \(P_s = \tfrac{(-1)^T}{2} + \mathbb 1[s \text{ par}]\), porque os votos seguintes, \(+1, -1, +1, \dots\), somam 1 depois de um número ímpar deles e 0 depois de um número par. Com \(T\) par, \(P_T = \tfrac32\); com \(T\) ímpar, \(P_T = -\tfrac12\). Nos dois casos, o score é \(\tfrac32\) para \(s\) par e \(-\tfrac12\) para \(s\) ímpar. O sinal dele é \((-1)^s\).
::::
:::

::: pencil
**Problema 2 (a imagem integral).** Para uma imagem \(A\) de \(24 \times 24\), seja \(I(A)\) a matriz \(B\) com \(B_{i,j} = \sum_{i' \le i,\ j' \le j} A_{i',j'}\): tudo o que está acima e à esquerda, incluindo a própria posição. Mostre que \(B\) se calcula em tempo linear no tamanho de \(A\), e que com ela todo \(g\) leva tempo constante.

:::: answer Confira
Preencha \(B\) linha por linha com \(B_{i,j} = A_{i,j} + B_{i-1,j} + B_{i,j-1} - B_{i-1,j-1}\), tomando como 0 as entradas fora da imagem. É uma quantidade fixa de trabalho por pixel. A soma nas linhas de \(a\) a \(b\) e colunas de \(c\) a \(d\) é \(B_{b,d} - B_{a-1,d} - B_{b,c-1} + B_{a-1,c-1}\): quatro consultas, seja qual for o tamanho. Cada \(g\) é uma combinação fixa de 2, 3 ou 4 somas de retângulos, então um número fixo de consultas (6, 8 ou 9, já que vizinhos compartilham cantos).
::::
:::
