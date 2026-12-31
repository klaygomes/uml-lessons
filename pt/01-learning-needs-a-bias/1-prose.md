# Sem viés não se aprende

## O filtro que gabaritou tudo o que já tinha visto

O seu filtro de spam novinho acabou de mandar o primeiro relatório, e está uma beleza: **100%**, ele acerta todas as mensagens que os usuários rotularam, sem um errinho sequer.

Aí o telefone começa a vibrar. A caixa de entrada está lotada de spam! Sorteio, boleto falso, “FREE” em letras garrafais. Você vai olhar as mensagens que o filtro nunca tinha visto, só que nelas ele acerta mais ou menos o mesmo que uma moeda jogada para o alto.

Esta é a sala de correio. A sua empresa recebe milhares de mensagens por dia, boa parte delas spam, e quem está construindo o aprendiz, o programa por trás do filtro que aprende com os exemplos, é você. Algumas mensagens as pessoas rotulam na mão, “spam” ou “ok”, e o aprendiz tem que rotular todo o resto.

A versão um foi para o ar na semana passada, e você ficou com um certo orgulho. Ela guarda todas as mensagens que algum usuário já rotulou, e quando uma delas chega de novo, devolve o rótulo do usuário. Quando chega uma mensagem que ela nunca viu, vai no seguro e diz “ok”.

Como é que um programa acerta tudo o que mostraram para ele, mas não presta para mais nada? E o que é, exatamente, fazer melhor? Essa é a primeira pergunta da teoria do aprendizado, e tem dois bichos trabalhando nela para a gente.

## Um rato, um pombo e um comedouro

Primeiro, o rato. Quem já tentou envenenar rato conhece a parte irritante: dificilmente você ganha uma segunda chance. O rato prova só uma lasquinha de qualquer comida desconhecida e espera para ver o que o estômago acha. Se a lasquinha só deixa o rato enjoado, pronto: naquela isca ele não encosta mais, e quem vai recolher é você. Isso se chama **aversão à isca** (em inglês, *bait shyness*).

Melhor ainda, a bronca não é só com aquela lasquinha: sirva para o rato uma coisa que ele nunca viu, mas com o mesmo cheiro e o mesmo gosto, e ele vira as costas. Julgar o novo pelo velho desse jeito é **generalização**, o coração do aprendizado.

A sua versão um não sabe fazer isso. O que ela faz é **aprender decorando**: repete o rótulo da mensagem exata que guardou e dá de ombros para todo o resto. Troque uma palavra de um spam e ele passa batido. O que você queria era um filtro que descobrisse o que os spams têm em comum e comparasse cada mensagem nova com isso.

Só que pular de alguns casos para uma regra, o tal do **raciocínio indutivo**, não vem com garantia. Para ver o que pode dar errado, passe um minuto na pele de um pombo.

Você está com fome, dentro de uma caixa com um comedouro que abre de tempos em tempos. Nada do que você fizer vai apressar a coisa, mas ninguém contou isso para você. O comedouro abre. O que você estava fazendo bem nessa hora? Por acaso, estava virando a cabeça. Interessante, então você vira mais um pouco. De tanto virar a cabeça, é bem provável que esteja virando quando o comedouro abrir de novo. Está provado! Algumas sessões depois, você é um pombo com um método, e o almoço não para de chegar para confirmar.

O psicólogo B. F. Skinner montou essa caixa, viu a maioria dos pombos inventar rituais próprios e chamou isso de superstição. Os pombos também generalizaram, só que a partir de uma coincidência.

Então os dois bichos aprenderam com exemplos, e os dois acabaram com uma regra que bate com o que viram. Só que uma regra é útil e a outra é uma bobagem, com o mesmo truque dando resultados opostos. Guarde essa charada.

## Um mundo que cabe na palma da mão

Uma caixa de entrada de verdade é grande demais para caber na cabeça, então vamos encolher o mundo até caber num guardanapo. Cada mensagem é descrita por apenas quatro **features** de sim ou não:

- F: o assunto diz “FREE” (grátis, em inglês).
- L: a mensagem tem um link.
- U: o remetente é desconhecido (*unknown*).
- N: foi enviada à noite (*night*).

A gente escreve uma mensagem como quatro bits, nessa ordem. Assim, 1011 quer dizer: diz “FREE”, sem link, remetente desconhecido, enviada à noite. Com quatro bits dá para montar exatamente \(2^4 = 16\) mensagens. Ao conjunto de todas elas a gente vai chamar de \(\mathcal X\), o **domínio**. Cada mensagem ganha um rótulo de \(\mathcal Y = \{0, 1\}\), em que 1 quer dizer spam e 0 quer dizer ok.

Agora um segredo que a gente sabe e o aprendiz não: neste mundinho, uma mensagem é spam exatamente quando o assunto diz “FREE”. O resto é ruído. Essa é a regra verdadeira, que a gente vai chamar de \(f\), então \(f(x)\) é o primeiro bit de \(x\).

Os usuários rotulam oito mensagens. Uma mensagem rotulada é um **exemplo**, que se escreve \(z = (x, y)\): uma mensagem \(x\) e o rótulo dela, \(y\). Os exemplos, na ordem em que o aprendiz recebe, formam a **sequência de treino** \(S = (z_1, \dots, z_8)\). (Você vai ouvir muito “conjunto de treino”. A gente diz sequência porque a mesma mensagem pode aparecer duas vezes, e a ordem de chegada também conta.) A nossa é esta.

| i | mensagem FLUN | rótulo |
|---|---|---|
| 1 | 1111 | spam |
| 2 | 0000 | ok |
| 3 | 1110 | spam |
| 4 | 1011 | spam |
| 5 | 0001 | ok |
| 6 | 0100 | ok |
| 7 | 1101 | spam |
| 8 | 0010 | ok |

O que o aprendiz entrega de volta é uma **hipótese**: uma regra que dá um rótulo a toda mensagem possível, e não só às que ele já viu. Formalmente, é uma função \(h: \mathcal X \to \mathcal Y\). (Também chamam de preditor ou classificador; aqui a gente vai de hipótese.) Um **aprendiz** (*learner*) é o algoritmo que transforma uma sequência de treino numa hipótese.

A versão um é um aprendiz que a gente vai chamar de **memorizador**. A hipótese dele diz: se \(x\) é uma das mensagens de treino, devolva o rótulo dela; senão, devolva 0. Hora de dar nota.

::: pencil
O memorizador nunca viu estas oito mensagens: 0011, 0101, 0110, 0111, 1000, 1001, 1010 e 1100. Quantas delas ele erra?

:::: answer
Quatro. Ele diz “ok” para as oito. As quatro que começam com 0 são mesmo mensagens ok, então essas ele acerta por pura sorte. As outras quatro, 1000, 1001, 1010 e 1100, dizem “FREE”. Errou, errou, errou, errou. Nas mensagens que nunca viu, ele acerta exatamente a metade, e olha aí a sua moeda.
::::
:::

[[diagram:messages]]

Ou seja: no que ele nunca tinha visto, a nota dele foi a de uma moeda. Contando os erros em todas as mensagens, vistas e não vistas, são 4 em 16.

Com isso temos duas notas, e é bom conhecer uma de cada vez.

A primeira é a que dá para calcular hoje mesmo. O **risco empírico** \(L_S(h)\) é a fração dos exemplos de treino que \(h\) erra. Experimente com “remetente desconhecido é spam”, que vamos chamar de \(h_U\), só nos exemplos 6, 7 e 8. Acerta no 0100, erra no 1101, erra no 0010: \(2/3\). Para \(m\) exemplos quaisquer, essa conta fica como está aqui embaixo, com o Python do lado. (No Python, os decimais levam ponto no lugar da vírgula.)

::: formula
\[ \part{risk}{L_{\part{sample}{S}}(h)} = \part{divide}{\frac{1}{m}} \part{count}{\left| \part{set}{\{ i \in \part{range}{[m]} : \part{wrong}{h(x_i) \neq y_i} \}} \right|}. \]

```python
h_U = lambda x: x[2]
bits = ["1111", "0000", "1110", "1011",
        "0001", "0100", "1101", "0010"]
<<sample|S = [(tuple(map(int, b)), int(b[0])) for b in bits]>>
<<set|mistakes = [i <<range|for i, (x, y) in enumerate(S, 1)>> if <<wrong|h_U(x) != y>>]>>
<<risk|L_S>> = <<count|len(mistakes)>> <<divide|/ len(S)>>
print(mistakes, L_S)
```

```text
[7, 8] 0.25
```

- wrong: Uma pergunta de sim ou não sobre o exemplo \(i\): o rótulo que a hipótese dá à mensagem \(x_i\) é diferente do rótulo \(y_i\) que o usuário deu? “Sim” quer dizer erro.
  Here: o exemplo 7 é 1101, e é spam. \(h_U\) vê um remetente conhecido e diz ok. Sim, é um erro.
- range: \([m]\) é a abreviação da lista de posições \(\{1, 2, \dots, m\}\): exemplo 1, exemplo 2, até o exemplo \(m\). Repare no começo: a matemática conta a partir de 1, então o código diz `enumerate(S, 1)`.
  Here: \(m = 8\), então passe pelas posições de 1 a 8.
- set: As chaves juntam todas as posições em que a resposta é sim. Leia os dois-pontos como “tais que”: as posições \(i\) tais que \(h\) erra o exemplo \(i\). Um conjunto não tem ordem, e o código usa uma lista, o que não faz mal nenhum, porque nenhuma posição aparece duas vezes.
  Here: \(h_U\) acerta os exemplos de 1 a 6 e depois erra o 7 (1101: remetente conhecido, mas spam) e o 8 (0010: remetente desconhecido, mas ok). O conjunto é \(\{7, 8\}\).
- count: As barras verticais em volta de um conjunto querem dizer “quantos elementos ele tem”. Então isto é o número de erros, o `len` do código.
  Here: 2.
- divide: Dividir por \(m\) transforma a contagem numa fração, e por isso o resultado sempre fica entre 0 e 1. Multiplicar por \(\frac1m\) e dividir por `len(S)` são a mesma coisa.
  Here: \(2/8\).
- sample: O \(S\) pequenininho diz quais mensagens estão valendo nota: a sequência de treino, e nada mais.
  Here: as oito mensagens que os usuários rotularam, a lista `S`.
- risk: E esse é o risco empírico de \(h\). A matemática usa a letra \(h\) para uma hipótese qualquer; o código precisa escolher uma, a `h_U`.
  Here: \(L_S(h_U) = 2/8 = 0.25\).
- all: Ache as posições em que \(h\) e o usuário discordam, conte, divida por \(m\).
  Here: `[7, 8]`, duas de oito, 0,25.
:::

Leia de dentro para fora: ache as posições \(i\), de 1 a \(m\), em que \(h\) e o usuário discordam, conte e divida por \(m\). **É a fração dos exemplos rotulados que \(h\) erra.**

A segunda nota é a que os usuários sentem na pele. **O risco verdadeiro \(L_{\mathcal D}(h)\) é a chance de \(h\) dar a resposta errada para a próxima mensagem que chegar**, em que \(\mathcal D\) diz com que frequência cada mensagem chega. Aqui as 16 são igualmente prováveis, então é só “quantas mensagens \(h\) erra, de 16”. O memorizador tem 0 de erro na primeira, mas na segunda fica com \(4/16 = 0.25\).

::: formula
\[ \part{risk}{L_{\part{who}{\mathcal D}}(h)} = \part{prob}{\mathbb P_{\part{draw}{x \sim \mathcal D}}\left[ \part{wrong}{h(x) \neq f(x)} \right]}. \]

```python
from itertools import product

<<who|f = lambda x: x[0]>>
h_U = lambda x: x[2]
<<who|X = list(product([0, 1], repeat=4))>>
<<risk|L_D>> = <<prob|sum(<<wrong|h_U(x) != f(x)>> <<draw|for x in X>>) / len(X)>>
print(L_D)
```

```text
0.5
```

- wrong: O evento: \(h\) erra a mensagem \(x\). \(f\) é a regra verdadeira, a que os usuários seguem de cabeça, então \(f(x)\) é o rótulo que \(x\) merece de fato.
  Here: em 0010, \(h_U\) diz spam e a verdade diz ok. Erro.
- draw: \(x \sim \mathcal D\) se lê “\(x\) é sorteado de \(\mathcal D\)”: chega ao acaso uma mensagem nova, cada uma com a probabilidade que \(\mathcal D\) mandar. O código não sorteia nada: ele passa por todas as mensagens possíveis.
  Here: todas as 16 mensagens, `X`.
- prob: \(\mathbb P[\dots]\) é a probabilidade do evento que está dentro dos colchetes. No código, ela vira uma contagem nas 16 mensagens, dividida por 16. Isso só funciona porque aqui toda mensagem tem probabilidade \(1/16\).
  Here: \(h_U\) discorda da verdade em 8 das 16 mensagens, então \(8/16\).
- who: O \(\mathcal D\) pequenininho diz de onde vêm as mensagens. O nome completo seria \(L_{(\mathcal D, f)}(h)\), porque a nota depende de duas coisas: de quais mensagens chegam (\(\mathcal D\)) e de qual é a regra verdadeira (\(f\)). Nesta lição inteira a \(f\) não muda, então a gente escreve só \(L_{\mathcal D}(h)\).
  Here: `X` é só a lista das 16 mensagens. É a divisão por `len(X)`, na linha da probabilidade, que faz todas serem igualmente prováveis. `f` é o bit F.
- risk: E esse é o risco verdadeiro. Você também vai encontrar os nomes erro de generalização e erro verdadeiro.
  Here: \(L_{\mathcal D}(h_U) = 8/16 = 0.5\).
- all: A chance de \(h\) dar a resposta errada para a próxima mensagem que chegar.
  Here: 0,5, cara ou coroa.
:::

As duas fórmulas são parecidas de propósito. Uma conta os erros nas mensagens que, por acaso, foram rotuladas; a outra pesa os erros em todas as mensagens que podem chegar um dia. Tudo o que vem pela frente é sobre quando dá para confiar na primeira para saber da segunda. E os dois programas acabaram de pegar a \(h_U\) no pulo: 0,25 nos exemplos, que parece só um pouquinho errada, e 0,5 em todas as mensagens, o mesmo que jogar uma moeda.

Uma hipótese com risco empírico 0, ou seja, que concorda com todos os exemplos, se chama **consistente**. O memorizador é consistente, e adiantou muito, né?

::: fold O cenário numa página
- O domínio é \(\mathcal X = \{0,1\}^4\), o conjunto de todas as cadeias de quatro bits, com \(|\mathcal X| = 16\) (as barras em volta de um conjunto contam os elementos).
- O conjunto de rótulos é \(\mathcal Y = \{0, 1\}\): ok ou spam.
- A regra verdadeira é \(f(x) = x_F\): quem decide é o bit F.
- A distribuição \(\mathcal D\) é uniforme em \(\mathcal X\): as 16 mensagens são igualmente prováveis.
- Um exemplo é \(z_i = (x_i, y_i)\), com \(y_i = f(x_i)\). O exemplo 3 é (1110, spam).
- Uma sequência de treino é \(S = (z_1, \dots, z_m)\): \(m\) exemplos em fila. Na nossa, \(m = 8\).
- Um aprendiz é um algoritmo \(A\), e \(A(S)\) é a hipótese que ele devolve para \(S\).

Quando \(S\) é aleatória, a gente escreve \(S \sim \mathcal D^m\): as mensagens são sorteadas de forma independente, todas da mesma \(\mathcal D\).
:::

## Quantas explicações cabem aí?

Agora vem a pergunta que mata a charada.

::: guess
O memorizador acerta os oito rótulos. Quantas **outras** hipóteses também acertam?

- Nenhuma: Ele parece especial. Mas vire a resposta dele numa mensagem que ninguém rotulou, e já apareceu um rival.
- Meia dúzia: São oito mensagens sem rótulo, e cada uma é uma escolha livre. Multiplique.
- Dezenas: Está esquentando, mas escolhas se multiplicam bem mais depressa que isso.
+ Centenas: Isso, e com folga.

---

Uma hipótese escolhe um rótulo para cada uma das 16 mensagens, então existem \(2^{16} = 65{,}536\) hipóteses. Cada mensagem nova joga fora todas as que discordam do rótulo dela, que são exatamente a metade das que ainda estavam de pé. Depois das oito, o número de sobreviventes é

\[ 2^{16 - 8} = 2^8 = 256. \]
Tip: Cada rótulo que chega derruba metade das hipóteses que ainda estavam de pé. Depois de oito, sobram 256, e todas elas concordam com tudo o que você viu.
:::

Ou seja, existem outras 255, e a sua não tem nada de especial. Elas concordam nas oito mensagens vistas e, juntas, cobrem todos os jeitos possíveis de rotular as outras oito. Uma delas é a verdade, mas tem outra que erra todas as mensagens inéditas, uma por uma, e se orgulha do próprio histórico tanto quanto as demais.

[[diagram:funnel]]

::: /guess

Agora faça uma enquete com elas sobre uma mensagem que ninguém rotulou, digamos a 1000. Metade diz spam, metade diz ok, e isso vale para toda mensagem inédita. Será que é coisa destes oito exemplos? Vamos diminuir o problema. Suponha que os usuários tivessem rotulado 14 das 16 mensagens, todas menos a 1000 e a 1100. Só dois rótulos estão em aberto, então só quatro hipóteses servem:

| hipótese | na 1000 | na 1100 |
|---|---|---|
| a | spam | spam |
| b | spam | ok |
| c | ok | spam |
| d | ok | ok |

Na 1000, duas dizem spam e duas dizem ok. E repare como elas formam pares: vire a resposta da a na 1000 e sai a c. Vire a da b e sai a d. O truque todo é essa virada, não importa o tamanho do mundo.

Agora o enunciado geral. Ele pede três letras: \(|\mathcal X|\) é quantas mensagens existem (as barras contam), \(k\) é quantas mensagens diferentes os usuários rotularam, e \(x'\) é uma mensagem que eles não rotularam.

**Proposição 1 (os exemplos não dizem nada sobre mensagens inéditas).** Seja \(\mathcal X\) um domínio finito qualquer, com \(|\mathcal X|\) elementos, e suponha que \(S\) contenha \(k\) mensagens distintas. Suponha que os rótulos em \(S\) não entrem em conflito: uma mensagem que aparece mais de uma vez tem sempre o mesmo rótulo. Então existem exatamente \(2^{|\mathcal X|-k}\) hipóteses \(h: \mathcal X \to \{0,1\}\) consistentes com \(S\). Além disso, para toda mensagem \(x'\) que não está em \(S\), exatamente a metade delas tem \(h(x') = 1\).

Em português claro: se toda hipótese é permitida, os rótulos nunca vão dizer o que fazer com uma mensagem nova. A ajuda tem que vir de outro lugar.

[[diagram:flip]]

O truque da prova: toda hipótese que serve tem uma gêmea que só difere dela em \(x'\). A gêmea também serve, porque \(x'\) não está entre os exemplos. Então elas andam em pares, uma dizendo spam e a outra dizendo ok.

::: fold A prova completa, em cinco passos
*Prova.* Conte os rótulos que continuam livres e depois junte as sobreviventes em pares, com uma virada.

::: steps
**Contar.** Uma hipótese é a escolha livre de um rótulo para cada uma das \(|\mathcal X|\) mensagens. Para ser consistente, ela não tem escolha nas \(k\) mensagens de \(S\): o rótulo já está dado. Nas outras \(|\mathcal X| - k\) ela continua livre, com duas opções em cada uma, então há \(2^{|\mathcal X|-k}\) hipóteses consistentes.
Why: uma hipótese consistente tem que bater com todos os exemplos e, como eles não se contradizem, dá para saber qual é o rótulo obrigatório de cada mensagem.

**Virar.** Escolha uma \(x'\) inédita e chame de \(\varphi\) (a letra grega fi) a operação que pega uma hipótese, vira o rótulo dela em \(x'\) e não mexe em mais nada.
Why: é sobre a mensagem \(x'\) que a gente quer que as sobreviventes votem.

**Quem sobreviveu continua vivo.** Se você aplica \(\varphi\) a uma hipótese consistente, sai outra hipótese consistente.
Why: \(x'\) não está em \(S\), então virar o rótulo dela não muda nada nos exemplos.

**Ninguém some nem é contado duas vezes.** \(\varphi\) é uma bijeção (um emparelhamento perfeito, um para um) do conjunto das consistentes com ele mesmo.
Why: virar duas vezes devolve a hipótese original, ou seja, \(\varphi\) desfaz o que ela mesma fez.

**As metades são iguais.** Os dois grupos têm o mesmo tamanho, \(2^{|\mathcal X|-k-1}\) cada um. \(\blacksquare\)
Why: \(\varphi\) leva cada hipótese consistente que tem \(h(x') = 1\) a uma que tem \(h(x') = 0\), e vice-versa: é uma bijeção, que junta os dois grupos em pares.
:::
Repare no que a proposição *não* diz. Ela não diz que todo aprendiz tem que falhar: um aprendiz cujo critério de desempate bata com a verdade dá sorte. Transformar “não há em que se apoiar” em “para todo aprendiz com menos exemplos que a metade do número de mensagens, existe um mundo em que ele tem uma chance real de falhar” é o **teorema No-Free-Lunch** (“não existe almoço grátis”), e esta contagem é a semente dele.
:::

::: fold Conferir a contagem na força bruta
Não precisa acreditar na minha conta. O Python dá conta de testar as 65.536 hipóteses, ficar com as consistentes e perguntar a elas sobre a 1000:

```python
import itertools

X = list(itertools.product([0, 1], repeat=4))
S = {(1, 1, 1, 1): 1, (0, 0, 0, 0): 0, (1, 1, 1, 0): 1,
     (1, 0, 1, 1): 1, (0, 0, 0, 1): 0, (0, 1, 0, 0): 0,
     (1, 1, 0, 1): 1, (0, 0, 1, 0): 0}

def consistent(h):
    return all(h[X.index(x)] == y for x, y in S.items())

every_h = itertools.product([0, 1], repeat=len(X))
H = [h for h in every_h if consistent(h)]
print(len(H))
print(sum(h[X.index((1, 0, 0, 0))] for h in H))
```

Ele imprime 256 e 128. Aqui uma hipótese é só uma tupla de 16 rótulos, e a proposição fala de quantas tuplas passam pelo filtro.
:::

Agora um mundo maior: dez features, 1.024 mensagens, todas igualmente prováveis como antes, e uma feature secreta que marca o spam. O memorizador disputa uma corrida contra um aprendiz que só acredita em dez historinhas simples, \(h_1, \dots, h_{10}\), em que \(h_j\) diz spam exatamente quando a feature \(j\) está presente. Uma historinha errada que ainda bate com todos os exemplos é um **impostor**. Dê o palpite primeiro, depois vá aumentando o número de exemplos e veja os impostores caírem.

[[lab]]

## O que o rato sabe

Anos mais tarde, dois psicólogos, Garcia e Koelling, deram a alguns ratos um bebedouro todo incrementado. A cada lambida vinham água com sabor, um clarão e um clique: três pistas pelo preço de um gole. Mais tarde, alguns ratos passaram mal (por causa de uma toxina ou de raios X) e outros levaram um choque elétrico. Os que passaram mal pegaram nojo do sabor e nem ligaram para o show de luzes. Os do choque fizeram o contrário: passaram a fugir do clarão e do clique e continuaram de bem com o sabor. Mesmo gole, mesmas pistas, e quem decidiu a culpada foi o tipo de encrenca. O rato já chega com opiniões sobre o que pode causar o quê.

Parece defeito, né? Vamos perguntar aos dois bichos.

::: talk
**Pombo:** Um barulho, depois dor de barriga, um monte de vezes, e você nem aí? Que cabeça fechada! Eu considero *tudo*.

**Rato:** Eu sei. Você virou a cabeça uma vez, apareceu comida, e está virando até hoje.

**Pombo:** Bate com os dados!

**Rato:** Muita bobagem também bate. Onde eu moro, barulho quase nunca dá dor de barriga em ninguém, então deixar o barulho fora da lista de culpados não me custa quase nada. E nenhum barulho consegue me enganar e me fazer achar que foi ele.

**Pombo:** E se um dia for um barulho mesmo?

**Rato:** Aí eu nunca vou descobrir. Quanto mais certeza eu tenho antes de começar, de menos refeições eu preciso, e menos eu consigo mudar de ideia.
:::

O rato nasceu sabendo onde procurar, e isso merece um nome. O **viés indutivo** de um aprendiz é o conhecimento prévio que ele traz antes do primeiro exemplo: que explicações ele se dispõe a considerar. O pombo não tem viés nenhum que se preze, então o que ele estiver fazendo na hora passa a ser a explicação.

Como se coloca um viés num programa? Você fixa, de antemão, uma **classe de hipóteses** \(\mathcal H\): o conjunto das hipóteses que o aprendiz pode devolver. O aprendiz olha os exemplos, devolve uma hipótese de \(\mathcal H\) que bata com os exemplos, se houver alguma, e nunca sai dessa classe.

Então o memorizador sofre do mesmo mal que o pombo: nada foi descartado antes do primeiro exemplo. Ele até faz uma escolha, porque sempre diz ok para uma mensagem que não viu. Mas isso é só um critério de desempate, não é conhecimento, porque não tem nada a ver com spam. E a classe do memorizador era tudo, com as 65.536 hipóteses na mesa.

Opinião desse tipo não sai de graça. Quanto mais decidido o aprendiz já chega, menos dados são necessários para ensinar e menos coisas dá para ensinar a ele. E não tem como fugir dessa troca. A versão precisa é o **teorema No-Free-Lunch**, e a gente vai provar mais adiante.

## Um viés, um exemplo de cada vez

Vamos dar um viés ao aprendiz e ver como ele trabalha. Ele recebe só quatro hipóteses, uma por feature, e cada uma simplesmente copia a sua feature como rótulo. “Remetente desconhecido é spam” é a \(h_U\): na 1011, ela lê o bit U, vê um 1 e diz spam. Em símbolos, com \(x_j\) para o bit da feature \(j\) na mensagem \(x\):

\[ \mathcal H_1 = \{ h_F, h_L, h_U, h_N \}, \qquad h_j(x) = x_j. \]
Tip: A classe tem quatro hipóteses, uma para cada feature. Cada uma olha só o bit da sua feature e repete esse valor como resposta.

(O 1 pequenininho é de “uma feature”.)

**\(h_j\) responde com a feature \(j\).** O nosso novo aprendiz, que vamos chamar de **consistent-feature**, fica com as que concordam com todos os exemplos e devolve uma delas ao acaso. Tem que escolher no escuro, porque o aprendiz não faz ideia de qual feature é a verdadeira. Se as quatro acabassem riscadas, ele não devolveria nada e avisaria FAIL. Aqui a verdade, \(h_F\), está na classe, então sempre sobra pelo menos uma.

Dê a ele os mesmos oito exemplos. Uma hipótese sai na primeira vez em que o bit dela e o rótulo discordam.

[[diagram:bias]]

Depois de oito exemplos sobra exatamente uma, \(h_F\), a verdade. O risco verdadeiro dela é 0 nas 16 mensagens, inclusive nas oito que ela nunca viu. Quatro hipóteses fizeram o que 65.536 não conseguiram.

Mas repare quanto tempo a \(h_U\) aguentou. Se os usuários tivessem parado no sexto exemplo, o aprendiz teria duas hipóteses consistentes e uma moeda para escolher entre elas. Na metade das vezes ele devolveria a \(h_U\), que erra sempre que o bit U e o bit F são diferentes: metade de todas as mensagens. Uma superstição vivinha dentro de um viés perfeitamente bom! O viés torna o aprendizado possível, mas não torna as coincidências impossíveis, e mais exemplos só fazem com que elas fiquem mais raras.

::: fold A rodada, exemplo por exemplo, com Python
| i | mensagem FLUN | rótulo | sobreviventes em \(\mathcal H_1\) | sobreviventes entre todas as hipóteses |
|---|---|---|---|---|
| 1 | 1111 | spam | F, L, U, N | 32.768 |
| 2 | 0000 | ok | F, L, U, N | 16.384 |
| 3 | 1110 | spam | F, L, U | 8.192 |
| 4 | 1011 | spam | F, U | 4.096 |
| 5 | 0001 | ok | F, U | 2.048 |
| 6 | 0100 | ok | F, U | 1.024 |
| 7 | 1101 | spam | F | 512 |
| 8 | 0010 | ok | F | 256 |

O Python consegue refazer a tabela. Cada exemplo mantém só as features cujo bit bate com o rótulo, e depois conta de verdade, filtrando as 65.536 hipóteses.

```python
from itertools import product

bits = ["1111", "0000", "1110", "1011",
        "0001", "0100", "1101", "0010"]
S = [(tuple(map(int, b)), int(b[0])) for b in bits]
H_1 = {"F": 0, "L": 1, "U": 2, "N": 3}
alive = set(H_1)
every_h = list(product([0, 1], repeat=16))
for i, (x, y) in enumerate(S, 1):
    alive = {j for j in alive if x[H_1[j]] == y}
    at = int("".join(map(str, x)), 2)
    every_h = [h for h in every_h if h[at] == y]
    print(i, "".join(sorted(alive, key=H_1.get)),
          len(every_h))
```

Ele imprime as duas colunas de sobreviventes linha por linha, de `1 FLUN 32768` até `8 F 256`.
:::

Então dá para falhar como o pombo ou como o rato.

- **A falha do pombo: uma classe grande demais para os exemplos.** Tantas hipóteses servem que uma coincidência pode ganhar. O caso extremo é a classe do memorizador, que é tudo. O remédio são mais exemplos, ou uma classe menor que ainda contenha a verdade (o memorizador precisaria ver quase todas as mensagens).
- **A falha do rato: uma classe que não contém a verdade.** Solte o nosso rato, o que nunca culpa os barulhos, num mundo em que o enjoo é mesmo anunciado por um clique, e ele nunca vai aprender isso. Não há número de exemplos que resolva, porque a hipótese certa nunca teve permissão para entrar.

Mais adiante, essas duas viram uma troca com conta exata (o tal do *tradeoff*): o que você ganha de um lado, perde do outro.

## Quanto tempo dura uma coincidência?

Vou confessar uma coisa: escolhi aqueles oito exemplos para o impostor durar. E quanto tempo ele dura quando os usuários rotulam as mensagens que aparecerem, ao acaso?

Coloque o U no banco dos réus. Ele jura que os remetentes desconhecidos são os verdadeiros vilões. Cada rótulo é um cara ou coroa para ele: deu cara, a mensagem bate com a história dele e ele passa; deu coroa, está pego, e não tem volta. L e N também estão no banco, cada um jogando a própria moeda.

::: guess
Depois de seis rótulos ao acaso, qual é a chance de que **algum** dos três ainda esteja à solta?

- Menos de 1%: Só o U já precisa de seis caras seguidas, o que dá 1 em 64. E são três suspeitos.
+ Cerca de 5%: Isso. Três suspeitos, cada um precisando de uma sorte de 1 em 64.
- Cerca de 20%: Aí é bondade demais com eles. Seis caras seguidas é coisa rara.
- Cerca de 50%: Essa é a chance de um suspeito só passar por um rótulo só. Aqui são três suspeitos e seis rótulos.

---

Um suspeito precisa de seis caras seguidas: \(1/2^6 = 1/64\). Três suspeitos têm no máximo três chances dessas, \(3/64\). O valor exato é um menos a chance de os três serem pegos, \(1 - (63/64)^3 \approx 4.6\%\).
:::

**Cada impostor sobrevive a \(m\) rótulos ao acaso com chance \(2^{-m}\), e a chance de algum dos três ainda estar à solta é no máximo \(3 \cdot 2^{-m}\) (menos de 5% em \(m = 6\)).**

::: /guess

::: fold O enunciado exato e a prova em seis passos
Antes, dois sinais. \(S \sim \mathcal D^m\) quer dizer que as \(m\) mensagens são sorteadas de forma **independente e identicamente distribuída** (i.i.d.), cada uma da mesma \(\mathcal D\) e sem que uma influencie a outra. E \(\exists j\) se lê “existe um \(j\)”.

**Proposição 2 (quanto tempo uma coincidência sobrevive).** Seja \(\mathcal D\) uniforme nas 16 mensagens do nosso mundinho, e seja \(S \sim \mathcal D^m\). Para cada hipótese errada \(h_j \in \{h_L, h_U, h_N\}\),

\[ \mathbb P_{S \sim \mathcal D^m}\left[ L_S(h_j) = 0 \right] = 2^{-m}, \]
Tip: Uma regra errada acerta todos os \(m\) rótulos com a mesma chance de uma moeda honesta dar cara \(m\) vezes seguidas.
Formal: Vale para cada uma das três \(h_j\) erradas, separadamente, com \(\mathcal D\) uniforme nas 16 mensagens e \(S \sim \mathcal D^m\).

e a probabilidade de que pelo menos uma das três sobreviva é

::: formula
\[ \begin{aligned} &\part{event}{\mathbb P\left[ \exists j \in \{L, U, N\} : L_S(h_j) = 0 \right]} \\ &\quad = \part{somebody}{1 - \part{three}{\left(\part{caught}{1 - \part{one}{2^{-m}}}\right)^3}} \\ &\quad \part{ceiling}{{} \le 3 \cdot 2^{-m}}. \end{aligned} \]

```python
for m in (6, 8):
    one = <<one|0.5**m>>
    caught = <<caught|1 - one>>
    print(m, round(<<somebody|1 - <<three|caught**3>>>>, 5), round(<<ceiling|3 * one>>, 5))
```

```text
6 0.04615 0.04688
8 0.01167 0.01172
```

- event (no code): O lado esquerdo em palavras: a chance de que pelo menos uma das três regras erradas não cometa erro nenhum em \(S\). Leia \(\exists j\) como “existe um \(j\)”. Nenhuma linha do programa sorteia um \(S\); o programa calcula esse número pela fórmula de baixo.
  Here: com \(m = 6\), a chance de que U, L ou N ainda esteja à solta depois de seis rótulos.
- one: A chance de um suspeito errado passar pelos \(m\) exemplos, que é uma moeda honesta cair do lado dele \(m\) vezes seguidas.
  Here: com \(m = 6\), dá \(1/64\).
- caught: Um menos isso é a chance de ele ser pego em algum ponto do caminho.
  Here: \(63/64\).
- three: Os três são pegos. As moedas deles são independentes, então as chances se multiplicam.
  Here: \((63/64)^3\).
- somebody: “Pelo menos um ainda está à solta” é o contrário de “os três foram pegos”, então subtraia de 1.
  Here: \(1 - (63/64)^3 \approx 4.6\%\), e com oito exemplos, \(1.167\%\).
- ceiling: Um número mais simples que nunca é menor: some as três chances. O caso em que dois suspeitos sobrevivem juntos é contado duas vezes, o que só aumenta o total.
  Here: \(3/64 \approx 4.7\%\). Com oito exemplos, é \(3/256 \approx 1.172\%\), quase o valor exato.
- all: A chance exata de algum impostor sobreviver e, depois, um teto que dá para calcular de cabeça.
  Here: cada exemplo a mais corta o perigo mais ou menos pela metade.
:::

Falta justificar uma coisa, porque os três suspeitos são comparados com o mesmo bit F, e mesmo assim a gente pode multiplicar as chances deles. Fixe o que o F diz. Aí o L bate ou não bate conforme a moeda do próprio L, o U conforme a do U, o N conforme a do N: três moedas que não conversam entre si, e cada uma continua honesta, diga o F o que disser.

*Prova.* Cada impostor é uma sequência de lançamentos de moeda, e as três sequências não sabem nada uma da outra.

::: steps
**O que é sobreviver.** Numa mensagem \(x\), a hipótese \(h_j\) concorda com a verdade exatamente quando \(x_j = x_F\).
Why: \(h_j\) diz \(x_j\), e a verdade é \(x_F\).

**Uma mensagem é um lançamento de moeda.** Com a \(\mathcal D\) uniforme, os quatro bits de \(x\) são moedas honestas independentes. Seja qual for \(x_F\), \(x_j\) bate com \(x_F\) com chance \(1/2\), então \(\mathbb P[x_j = x_F] = 1/2\). É o mesmo que dizer \(L_{\mathcal D}(h_j) = 1/2\): a hipótese errada falha em 8 das 16 mensagens.
Why: cada uma das 16 cadeias de bits tem probabilidade \(1/16 = (1/2)^4\), exatamente como sairia jogando quatro moedas honestas, cada uma por si.

**\(m\) mensagens são \(m\) lançamentos.** \(h_j\) sobrevive a \(S\) exatamente quando concorda nas \(m\) mensagens, então \(\mathbb P[L_S(h_j) = 0] = (1/2)^m = 2^{-m}\).
Why: as mensagens são independentes, então as probabilidades se multiplicam.

**Os três impostores são independentes.** Saber se L concorda com F numa mensagem não diz nada sobre U ou N. A versão cuidadosa está no próximo bloco.
Why: cada um compara a própria moeda *honesta* com F.

**Virar a pergunta.** Cada impostor é pego com chance \(1 - 2^{-m}\). A chance de os três serem pegos é \((1 - 2^{-m})^3\), e o que falta para 1 é a chance de pelo menos um escapar.
Why: os três são independentes.

**A cota mais simples.** Para \(0 \le a \le 1\) vale \((1 - a)^3 \ge 1 - 3a\), o que com \(a = 2^{-m}\) dá \(3 \cdot 2^{-m}\). \(\blacksquare\)
Why: \((1-a)^3 - (1 - 3a) = 3a^2 - a^3 = a^2(3 - a) \ge 0\).
:::
:::

::: fold O argumento da independência, com calma
A dúvida é justa: os três são comparados ao mesmo bit F. Então por que “L sobrevive”, “U sobrevive” e “N sobrevive” são independentes? Primeiro em palavras: sabendo o que o F diz, cada um dos outros três bits decide se bate ou não com a própria moeda honesta. Isso vale quando F diz 0 e quando diz 1, então saber ou não saber o F não faz diferença.

Agora, sem pular nenhum passo.

Primeiro, dentro de uma mensagem. Defina três bits de concordância, \(b_j = \mathbb 1[x_j = x_F]\), com a notação de indicadora: \(\mathbb 1[\text{afirmação}]\) vale 1 quando a afirmação é verdadeira e 0 quando é falsa. Faça de conta que você já sabe quanto vale \(x_F\). Aí cada \(b_j\) depende só de \(x_j\), e \(x_L, x_U, x_N\) são moedas honestas independentes, independentes de \(x_F\), de modo que \(b_L, b_U, b_N\) são moedas honestas independentes. Isso é uma afirmação sobre o caso \(x_F = 0\) e, em separado, sobre o caso \(x_F = 1\). As chances das oito combinações de sim e não para os três bits (a distribuição conjunta deles) saem iguais nos dois casos. Então tanto faz qual caso aconteceu, e juntar os dois numa média não muda nada: sem saber \(x_F\), \(b_L, b_U, b_N\) são moedas honestas independentes.

Segundo, entre mensagens. As \(m\) mensagens são sorteadas de forma independente, então os bits de mensagens diferentes são independentes entre si. Junto com o primeiro passo, todos os \(3m\) bits \(b_j^{(i)}\) (o bit de concordância \(b_j\) da mensagem \(i\)), para \(j \in \{L, U, N\}\) e \(i \in [m]\), são mutuamente independentes. O evento “\(h_j\) sobrevive” é “\(b_j^{(i)} = 1\) para todo \(i\)”, que só depende dos \(m\) bits da linha \(j\). Cada evento olha para um grupo de bits que os outros não usam, e todos os bits são independentes, então os três eventos de sobrevivência são independentes.

:::

::: fold Veja acontecer numa simulação
Sorteie sequências de treino, veja se algum impostor sobrevive e compare com a fórmula exata e com a cota.

```python
import itertools
import random

X = list(itertools.product([0, 1], repeat=4))

def impostor_survives(m, rng):
    S = [rng.choice(X) for _ in range(m)]
    return any(all(x[j] == x[0] for x in S) for j in (1, 2, 3))

rng, trials = random.Random(0), 100_000
for m in (6, 8):
    hits = sum(impostor_survives(m, rng) for _ in range(trials))
    seen = hits / trials
    exact = 1 - (1 - 2**-m) ** 3
    print(m, round(seen, 4), round(exact, 4), round(3 * 2**-m, 4))
```

Ele imprime `6 0.0471 0.0461 0.0469` e `8 0.0118 0.0117 0.0117`: a simulação cai perto do valor exato. Nos dois casos, o ruído do sorteio chega a empurrar o resultado um fio de cabelo acima da cota, que limita a chance verdadeira, e não um experimento. Olhe o que `impostor_survives` confere: a hipótese \(h_j\) sobrevive quando o bit \(j\) é igual ao bit F em todas as mensagens, que é exatamente o evento \(L_S(h_j) = 0\).
:::

É esse teto, \(3 \cdot 2^{-m}\), que você leva para a reunião. E olha a chefe aí.

::: pencil
“Quero a chance de sobrar algum impostor, desses três, abaixo de 1%”, diz a chefe. “E cada rótulo sai do meu bolso.” Qual é o menor \(m\) para o qual \(3 \cdot 2^{-m}\) cumpre a promessa?

:::: answer
Você precisa de \(3 \cdot 2^{-m} \le 0.01\), ou seja, \(2^m \ge 300\). Vá dobrando até chegar lá: \(2^8 = 256\) é pouco, \(2^9 = 512\) resolve. Então \(m = 9\): nove cliques dos usuários, e a chefe ainda pode posar de generosa.
::::
:::

Esse teto é a **cota da união** (*union bound*) em ação: a chance de acontecer pelo menos uma entre várias coisas é no máximo a soma das chances de cada uma. Por isso uma classe pequena sai barato: são poucos impostores, e cada rótulo trabalha contra todos eles ao mesmo tempo.

::: romanesco
Quando alguém prometer a você uma garantia sobre aprender com exemplos sorteados, fique de orelha em pé para a palavra “provavelmente”. Ela está lá, mesmo quando sai bem baixinho.
:::

## Conserte o bug

Os spammers andaram lendo as suas notas de versão. Nesta semana quem marca o spam é outra feature, e eles não vão contar qual. “Se diz FREE, é spam” agora serve no máximo de peso de papel, mas um aprendiz pode simplesmente ser treinado de novo.

Você escolhe a classe de hipóteses e quantas mensagens serão rotuladas, e **o orçamento é de 12 rótulos**. Seja qual for a feature que os spammers escolherem, você quer risco verdadeiro abaixo de 1%, mas não por sorte: a chance de uma hipótese errada ainda ser consistente também tem que ficar abaixo de 1%. (Nas classes com hipóteses de uma ou duas features, toda hipótese errada erra pelo menos um quarto das mensagens, então ali “abaixo de 1%” quer dizer exatamente a certa.)

Tem duas classes novas no cardápio. A pequena tem uma feature, mas só entre as três primeiras. A grande tem as dez hipóteses de uma feature **e** todos os pares \(h_j \wedge h_k\). O sinal \(\wedge\) quer dizer “e”: o par diz spam só quando as features \(j\) e \(k\) estão presentes. Assim, na 1010, “FREE e remetente desconhecido” diz spam, e “FREE e tem link” diz ok. São \(10 + 45 = 55\) hipóteses, e os 45 são \(\binom{10}{2} = 10 \cdot 9 / 2\), o número de jeitos de escolher duas features entre dez.

A grande cobre tudo o que os spammers podem aprontar, então não tem como perder, certo? Faça a sua aposta e depois aperte o botão.

[[lab-act2]]

### Perdeu? O motivo é este

(Ainda não apertou? Vai lá. Perder primeiro é metade da graça.) A classe grande contém mesmo a verdade. O problema é que os impostores dela não são todos iguais, e alguns mentem muito melhor. Pegue o menor caso. Digamos que o F marca o spam, e coloque dois suspeitos lado a lado: o L sozinho e o par “F e L”, que carrega a verdade dentro dele.

| F | L | verdade: F | impostor: L | impostor: F e L |
|---|---|---|---|---|
| 0 | 0 | ok | ok | ok |
| 0 | 1 | ok | spam, errou | ok |
| 1 | 0 | spam | ok, errou | ok, errou |
| 1 | 1 | spam | spam | spam |

O solitário erra em duas linhas de quatro. O par erra em uma só: ele conta meia verdade, e por isso é muito mais difícil de pegar. No caso geral, digamos que a feature do spam é \(j^*\) e o par é \(h_{j^*} \wedge h_k\). Esse par só discorda da verdade quando \(j^*\) está presente e \(k\) não está, um quarto das mensagens. Então o par sobrevive a cada rótulo com chance \(3/4\), e não \(1/2\).

Agora conte os suspeitos. Dos 45 pares, 9 têm \(j^*\) dentro, e são esses os que demoram a cair. Sobram 36 pares sem \(j^*\). Junte as 9 features sozinhas que estão erradas e você tem os suspeitos que erram metade das vezes, como o L, e caem depressa.

Essas sobrevivências não são independentes, então não dá para multiplicar. Para a cota da união, tanto faz: some a chance de cada suspeito. No máximo você conta demais, nunca de menos. Escrevendo \(\mathbb P[\dots]\) para a chance do que está dentro dos colchetes, com os 9 teimosos de um lado e os \(9 + 36 = 45\) fáceis do outro:

::: formula
\[ \part{event}{\mathbb P[\text{algum impostor sobrevive}]} \part{le}{{} \le {}} \part{ceiling}{\part{slow}{9 \left(\tfrac{3}{4}\right)^m} + \part{fast}{45 \cdot 2^{-m}}}. \]

```python
for m in (10, 20):
    slow = <<slow|9 * 0.75**m>>
    fast = <<fast|45 * 0.5**m>>
    print(m, round(<<ceiling|slow + fast>>, 4))
```

```text
10 0.5508
20 0.0286
```

- slow: Os nove mentirosos teimosos, que demoram a cair, são os pares que contêm a feature verdadeira. Cada um passa por um rótulo com chance \(3/4\), portanto por \(m\) rótulos com chance \((3/4)^m\), e são nove.
  Here: em \(m = 10\), isso dá \(9 \cdot 0.056 \approx 0.51\).
- fast: Cada um dos quarenta e cinco fáceis erra metade das vezes, então cada um sobrevive com chance \(2^{-m}\).
  Here: \(45/1024 \approx 0.044\).
- ceiling: Some as duas turmas.
  Here: \(0.5508\) em \(m = 10\).
- le (no code): Aqui se lê “no máximo”, porque somar chances conta uma rodada duas vezes quando dois impostores sobrevivem juntos a ela. Essa sobreposição só pode deixar a soma grande demais, e é isso a cota da união.
  Here: em \(m = 10\), a chance verdadeira não passa de \(0.5508\).
- event (no code): É isto que você quer saber de verdade: a chance de ainda haver pelo menos um impostor de pé. O programa não calcula essa chance, só o teto dela.
  Here: no máximo cerca de \(55\%\) com 10 rótulos.
- all: O perigo é no máximo a turma teimosa mais a turma fácil.
  Here: \(0.5508\) com 10 rótulos e \(0.0286\) com 20.
:::

**Nove mentirosos que demoram a cair, a \(3/4\), mais quarenta e cinco que caem depressa, a \(1/2\), põem um teto no perigo.**

Mesmo com 20 rótulos, o teto ainda admite quase 3% de chance de uma coincidência, e você tem 12. Agora que você sabe quem está do outro lado, [volte lá no laboratório](#challenge) e vença. Conte os suspeitos de cada classe antes de gastar um rótulo que seja.

::: fold Empacou? De quantos rótulos cada classe precisa
- **Uma feature entre dez:** \(9 \cdot 2^{-m} \le 0.01\) passa a valer em \(m = 10\), dentro do orçamento.
- **Uma ou duas features:** o teto \(9 (3/4)^m + 45 \cdot 2^{-m}\) só cai abaixo de 1% em \(m = 24\), o dobro do orçamento.
- **As três primeiras:** se os spammers escolherem uma das outras sete, não há número de rótulos que ajude.
- **Vale tudo:** o aprendiz só fica sabendo alguma coisa sobre uma mensagem quando vê a própria mensagem.
:::

## Resumindo

::: recap
- Gabaritar os exemplos (risco empírico 0), sozinho, não diz nada sobre mensagens novas (risco verdadeiro).
- Se toda hipótese é permitida, em cada mensagem inédita as sobreviventes se dividem meio a meio.
- Quem desempata é o viés: uma classe de hipóteses restrita, fixada antes de ver os dados. O rato tem um; o pombo não.
- Coincidências continuam acontecendo. Numa classe pequena, elas vão sumindo em ritmo exponencial conforme os exemplos chegam.
:::

## O próximo bug

Olhe só o que você fez. Colocou no ar um filtro que não sabia nada, descobriu o motivo, viu que oito rótulos sozinhos nunca iam dar jeito e venceu os spammers com uma dúzia de cliques. A caixa de entrada está em silêncio.

O silêncio durou cerca de um minuto, e aí a chefe apareceu na porta com cara de satisfeita, o que nunca é bom sinal. “Adorei as dez features, só que o sistema de verdade tem trinta, e você pode contar com algumas centenas de rótulos.” Atrás da chefe, os impostores já estão fazendo fila de novo, e desta vez são muito mais. Que classes de hipóteses ainda cabem no bolso? E quando uma delas entregar um placar perfeito, como você vai saber que não é um pombo?

## Ainda com fôlego?

A caixa de entrada e a chefe podem esperar. Daqui para baixo é sobremesa, na ordem que você quiser.

### Teste o que ficou

Escreva alguma coisa antes de espiar, porque resposta errada com um motivo vale mais que resposta certa sem.

**1. O rato e o vizinho que guarda tudo.** Existe um número finito de sabores e, mais cedo ou mais tarde, cada um aparece tanto de dia quanto de noite. A comida é ruim exatamente quando é comida à noite. O rato julga só pelo sabor: passou mal uma vez, recusa aquele sabor para sempre. O vizinho dele guarda na memória todas as refeições (sabor e horário juntos) com o que aconteceu, e considera segura qualquer refeição que nunca fez. Depois de muito, muito tempo, que refeições cada um ainda erra? Qual das falhas é a do rato?

::: fold Confira a resposta da pergunta 1
O vizinho não erra nenhuma: como as refeições possíveis são finitas, uma hora ele já fez todas. O rato acaba recusando todos os sabores, porque cada um já deu dor de barriga nele em alguma noite, então ele erra todas as refeições de dia, e passa muita fome. Essa é a falha do rato, uma classe que não contém a verdade: nenhum sabor quer dizer “noite”, e mais refeições não põem a noite na lista.
:::

**2. Um terceiro botão.** Agora os usuários têm “spam”, “ok” e “depois”, ou seja, três rótulos. \(S\) tem \(k\) mensagens diferentes com rótulos sem conflito, e \(x'\) não é uma delas. Na prova com dois rótulos, as sobreviventes vinham em pares de gêmeas. O que entra no lugar da virada? Quantas são as sobreviventes, e que parte delas diz “depois” em \(x'\)? E qual é a contagem se a mesma mensagem foi rotulada como spam e como ok?

::: fold Confira a resposta da pergunta 2
Em vez de virar o rótulo em \(x'\), faça um rodízio: spam vira ok, ok vira depois, depois vira spam. O resultado continua batendo com \(S\), e sempre dá para rodar de volta, então nada se perde nem é contado duas vezes. As sobreviventes vêm em trigêmeas. São \(3^{|\mathcal X| - k}\), e exatamente um terço delas diz “depois” em \(x'\). Com uma mensagem rotulada dos dois jeitos, nenhuma hipótese serve: a contagem é 0.
:::

**3. Vinte features.** Agora \(d = 20\), \(\mathcal D\) é uniforme em \(\{0,1\}^{20}\), e a verdade é uma das vinte hipóteses de uma feature. Estenda a Proposição 2, a que diz quanto tempo uma coincidência sobrevive. Qual é o menor \(m\) para o qual a sua cota garante que a chance de **alguma** hipótese errada de uma feature sobreviver é no máximo 0,001? Depois desse tanto de exemplos, que fração de todas as mensagens o memorizador pode ter visto, no máximo?

::: fold Confira a resposta da pergunta 3
São 19 impostores, cada um sobrevivendo com chance \(2^{-m}\), de forma independente, então a chance de algum sobreviver é \(1 - (1 - 2^{-m})^{19} \le 19 \cdot 2^{-m}\). Você precisa de \(2^m \ge 19{,}000\): \(2^{14} = 16{,}384\) não chega lá, então \(m = 15\). O memorizador terá visto então no máximo 15 de \(2^{20} = 1{,}048{,}576\) mensagens, cerca de 0,0014%. Quinze rótulos contra um milhão de mensagens: é isso que um bom viés compra.
:::

### Os dois aprendizes em código

Os dois são minúsculos: um é uma tabela hash, e o outro vai riscando nomes de uma lista. Ficar com o que ainda serve dentro de uma classe fixa é um movimento que você vai repetir o curso inteiro.

::: fold Pseudocódigo e quanto custa
Cada aprendiz recebe uma sequência de treino \(S\) de \(m\) exemplos com \(d\) features.

```
Memorize(S):
  table ← tabela hash vazia
  for i = 1..m:
    table[x_i] ← y_i
  return h(x) = table[x] se x está em table, senão 0

ConsistentFeature(S):
  alive ← {1, ..., d}
  for i = 1..m:
    for j in alive:
      if x_{i,j} ≠ y_i: remove j de alive
  if alive está vazio: return FAIL
  j ← um elemento de alive, sorteado uniformemente
  return h(x) = x_j
```


Aqui \(x_{i,j}\) é a feature \(j\) da \(i\)-ésima mensagem.

**Memorize** leva tempo \(O(md)\) para montar a tabela, já que calcular o hash de cada mensagem de \(d\) bits custa \(O(d)\), e ocupa espaço \(O(md)\). Cada previsão custa tempo esperado \(O(d)\). É rápido e é barato, então a falha do **Memorize** não tem nada a ver com computação. Com \(d = 4\) features, ele escolhe entre \(2^{16} = 65{,}536\) hipóteses. Com um \(d\) qualquer, são \(2^d\) mensagens, cada uma com um rótulo livre, portanto \(2^{2^d}\) hipóteses. E a Proposição 1 diz que os exemplos deixam cada rótulo inédito empatado entre elas. Ou seja, o que o **Memorize** diz fora da sequência de treino é decidido pelo critério de desempate, e não pelos dados.

**ConsistentFeature** leva tempo \(O(md)\) e espaço \(O(d)\) para o conjunto das sobreviventes. É o caso mais simples de procurar, numa classe fixa \(\mathcal H\), uma hipótese que vá bem em \(S\). Mais adiante isso ganha um nome, minimização do risco empírico. Para uma classe finita, a versão de força bruta custa \(O(m \cdot |\mathcal H|)\) avaliações de hipóteses, o que é tranquilo para quatro hipóteses e impossível para \(2^{2^d}\). Uma classe também pode ser grande demais para vasculhar, por mais rótulos que você tenha. Essa briga fica para depois.

:::

::: fold Mão na massa
Só a biblioteca padrão do Python:

```python
import itertools
import random

S = [((1, 1, 1, 1), 1), ((0, 0, 0, 0), 0), ((1, 1, 1, 0), 1),
     ((1, 0, 1, 1), 1), ((0, 0, 0, 1), 0), ((0, 1, 0, 0), 0),
     ((1, 1, 0, 1), 1), ((0, 0, 1, 0), 0)]

def f(x):
    return x[0]

def memorize(S): ...
def consistent_feature(S, d, rng): ...
def true_risk(h, f, d): ...

if __name__ == "__main__":
    assert true_risk(memorize(S), f, 4) == 0.25
    assert memorize(S)((0, 0, 1, 1)) == 0
    h = consistent_feature(S, 4, random.Random(0))
    assert true_risk(h, f, 4) == 0.0
    h = consistent_feature(S[:6], 4, random.Random(1))
    assert true_risk(h, f, 4) in (0.0, 0.5)
```

1. Implemente as três funções, em que `S` é uma lista de pares `(x, y)`, `x` é uma tupla de `d` bits, e `true_risk` tira a média dos erros nas \(2^d\) mensagens.
2. Reproduza a tabela de sobreviventes de “Um viés, um exemplo de cada vez” e o risco verdadeiro de 0,25 do memorizador.
3. Para \(d = 4\), sorteie \(S\) 100.000 vezes para cada \(m\) de 1 a 10 e meça com que frequência alguma hipótese errada de uma feature ainda é consistente. Faça um gráfico disso contra \(1 - (1 - 2^{-m})^3\), ou imprima os dois lado a lado.
4. Repita para \(d = 10\). Antes, preveja a fórmula.
:::

::: fold Mão na massa: uma solução
Tente a sua primeiro. Um assert que você fez passar dá muito mais gosto que um copiado.

```python
import itertools

def memorize(S):
    table = dict(S)
    return lambda x: table.get(x, 0)

def consistent_feature(S, d, rng):
    alive = [j for j in range(d)
             if all(x[j] == y for x, y in S)]
    if not alive:
        return None
    j = rng.choice(alive)
    return lambda x: x[j]

def true_risk(h, f, d):
    X = list(itertools.product([0, 1], repeat=d))
    return sum(h(x) != f(x) for x in X) / len(X)
```

Na tarefa 2, percorra `S[:i]` e imprima as features ainda vivas: tem que sair a coluna da tabela. Nas tarefas 3 e 4, as frequências medidas devem ficar coladas em \(1 - (1 - 2^{-m})^{d-1}\), ou seja, o expoente é 3 para \(d = 4\) e 9 para \(d = 10\).
:::

::: broccoli
Um assert falhou? Veja qual. Os dois primeiros são do memorizador: o risco verdadeiro dele e depois o 0 para uma mensagem que ele nunca viu (só o risco não denuncia, porque das inéditas quatro são spam e quatro não). Os outros dois testam o consistent-feature e a `true_risk`. (Compare `x[j]` com o rótulo `y`, e não com `x[0]`. Estes asserts não pegam esse erro, porque aqui os dois são iguais, mas um aprendiz não tem como saber qual é a feature verdadeira.)
:::

### Onde o pessoal escorrega

**“Acerta todos os dados de treino, pode subir para produção.”** “A gente subiu. Lembra do telefone?”

**“Viés é defeito. Vamos tirar.”** “Aí o aprendiz não aprende nada sobre uma mensagem enquanto não vir essa mensagem.” O perigo é o viés *errado*, e o mesmo viés pode estar certo num mundo e errado em outro.

**“O nosso viés é bom, então alguns exemplos bastam.”** “Se eles chegarem ao acaso: com alta probabilidade, nunca com certeza.”

### Fora do expediente

Por que não pular isso tudo e escrever a regra na mão? Tente escrever uma para “este e-mail está sendo irônico”. Eu espero.

::: cauliflower
Nada daqui para baixo é necessário para o que vem depois. Abra o que der curiosidade.
:::

::: fold Para que aprender, afinal?
Quando você sabe fazer uma coisa, mas não consegue escrever em passos, como no caso do e-mail irônico ou de distinguir a sua letra da letra de um amigo, o serviço é **complexo demais para programar**. Alguns serviços nenhum ser humano consegue nem tentar, como achar o único login esquisito entre um bilhão, ou adivinhar, pelos logs de um data center, qual disco vai morrer hoje à noite.

O outro motivo é a **adaptação**. O código faz amanhã exatamente o que fez ontem, e os spammers, por exemplo, não. Um aprendiz pode ser treinado de novo com as mensagens desta semana.
:::

::: fold Os tipos de aprendizado
Mude uma coisa na sala de correio e você ganha um tipo diferente de aprendizado.

**Os usuários param de clicar.** Você tem uma montanha de mensagens e nenhum rótulo. Ainda dá para juntar as parecidas em montinhos (**clustering**) ou pescar as esquisitas (**detecção de anomalias**). Isso é aprendizado **não supervisionado**. Com os cliques, era **supervisionado**: os exemplos vinham com uma resposta que as mensagens novas não têm. E existe um caso do meio, o **aprendizado por reforço**: o filtro passa a semana separando os e-mails, e na sexta alguém diz “semana boa” ou “semana ruim”. Qual das mil decisões do filtro mereceu essa nota?

**Os spammers escrevem os seus exemplos.** Agora alguém escolhe os exemplos a dedo para enganar você: um **professor adversarial**. Ninguém monta uma sequência mais maldosa que alguém empenhado nisso, então, se você sobreviver a essa, sobrevive a qualquer ordem de chegada. Um professor **prestativo** escolhe exemplos que facilitam a sua vida. A natureza, que não está nem aí, só deixa as mensagens chegarem ao acaso: é o cenário **estatístico**, de sorteios aleatórios, como os dos nossos laboratórios.

**O filtro pode perguntar.** Ele ganha o direito de cutucar um usuário sobre aquela mensagem que deixou uma dúvida, ou até sobre uma mensagem que ele mesmo inventou como teste. Isso é um **aprendiz ativo**. O seu aceita o que chega: é um **aprendiz passivo**.

**Não dá tempo de estudar antes.** Cada mensagem tem que ser rotulada na hora em que chega, e a verdade vem depois. Isso é **aprendizado online**, em que todo erro do começo é cobrado. Estudar uma pilha primeiro e responder depois é **aprendizado em lote** (*batch*).

[[diagram:taxonomy]]

O seu filtro, e a maior parte deste curso, ficam num cantinho só: **aprendizado supervisionado, estatístico, em lote, com aprendiz passivo**. O clustering e o aprendizado online têm a vez deles mais adiante.
:::

::: fold Onde fica a teoria do aprendizado
A teoria do aprendizado mora na ciência da computação, com vizinhos agitados. Spammer que revida traz a teoria dos jogos junto. Caçar a melhor hipótese é otimização. “Quantos bits preciso para anotar esta aqui?” é teoria da informação. E todo “provavelmente” é pago com matemática e estatística.

**Isso não é só inteligência artificial?** Pode colocar nessa gaveta. Mas o velho sonho da IA era uma máquina que age como uma pessoa esperta, e aqui a meta é outra: fazer um computador desenterrar o que ninguém conseguiria, como um padrão espalhado por um milhão de mensagens.

**Não é só estatística?** São primos próximos. A gente tenta supor o mínimo possível sobre a origem dos dados (de preferência nada, uma garantia **distribution-free**, ou seja, que vale para qualquer distribuição). Queremos uma promessa para o número de rótulos que você tem de fato, e não sobre o que acontece quando os dados se acumulam para sempre. O palpite é serviço do aprendiz: ninguém chega com um “e-mail da noite tem mais spam” para ser testado. E tudo isso tem que rodar numa máquina, antes de chegar o próximo e-mail.
:::
