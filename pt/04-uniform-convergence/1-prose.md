# Convergência uniforme

## A linha sortuda

“Mais um sorteio premiado na minha caixa de entrada. Achei que você tinha consertado isso.”

Você também achava, porque o painel garantia que sim.

A equipe montou o painel (o *dashboard*) para ninguém se enganar. Toda segunda, os usuários rotulam na mão 60 mensagens novas. O painel tem uma linha para cada uma de trinta hipóteses, cada uma olhando uma feature só, \(h_1, \dots, h_{30}\), em que \(h_j\) diz spam exatamente quando a feature \(j\) está presente. Cada linha mostra o risco empírico dela nos rótulos da semana, ou seja, a fração que ela erra. Aí você faz o óbvio, que é ERM na mão: coloca no ar a linha do topo, a que errou menos. Por enquanto, o aprendiz (o programa que aprende com os exemplos) é você.

E toda semana a produção decepciona. A produção conta os erros da hipótese escolhida nas milhares de mensagens que os usuários rotulam depois que ela vai para o ar, tantas que o número dela vale tanto quanto o risco verdadeiro (a taxa de erro em todo o e-mail que pode chegar). Na média, o painel promete **18%**. A produção mede **28%**.

Aí você foi conferir o código, mas a contagem está certa, os rótulos são sorteados de forma justa, ninguém espia, e nenhuma linha é calculada com os dados errados. Todos os números do painel estão corretos, mas o único que você usa para decidir está errado em dez pontos, na média, quase sempre para o mesmo lado.

Como é que números corretos conseguem enganar você toda santa semana? Vamos pegar o culpado num mundo tão pequeno que dá para contar nos dedos.

## Duas regras que não sabem nada

Pegue um painel com duas linhas. A regra A diz spam quando a mensagem foi enviada à noite. A regra B diz spam quando ela tem anexo. Neste mundinho, nenhuma das duas tem coisa alguma a ver com spam: cada uma erra em metade das mensagens, como uma moeda, e os erros de uma não têm nada a ver com os da outra.

Os usuários rotulam só duas mensagens, então cada linha mostra 0, 0,5 ou 1 (nenhum erro, um ou dois), e você coloca no ar a que mostrar o menor número.

::: guess
As duas regras erram de verdade em metade das vezes. Ao longo de muitas segundas, quanto dá, em média, o número ao lado da regra escolhida?

- 50%: Essa é a média de cada linha sozinha. Só que você não recebe uma linha sozinha, recebe a menor de duas.
+ 31%: Isso. Dezenove pontos de pura bajulação, vindos de duas regras que não sabem absolutamente nada.
- 25%: Para baixo é mesmo o caminho, mas não tanto, e a conta está logo abaixo.

---

Vamos contar. Uma regra com dois rótulos tem quatro histórias igualmente prováveis (certo certo, certo errado, errado certo, errado errado), então mostra 0 uma vez, 0,5 duas vezes e 1 uma vez. Duas regras dão \(4 \times 4 = 16\) segundas igualmente prováveis:

| erros mostrados pela menor linha | como isso acontece | segundas em 16 |
|---|---|---|
| 0 | pelo menos uma regra acertou as duas | 7 |
| 1 | cada regra errou pelo menos uma mensagem, e pelo menos uma das regras acertou a outra | 8 |
| 2 | as duas erraram as duas | 1 |

A média do que aparece é \((7 \times 0 + 8 \times 0.5 + 1 \times 1)/16 = 5/16\), um pouco acima de 0,31.
:::

Nenhuma das regras melhorou. Você só olhou duas vezes e ficou com a resposta mais bonita.

::: talk
**Linha Fixa:** Não vejo problema nenhum, é só tirar a média do que eu mostro em todas as segundas que sai exatamente o meu risco verdadeiro, 50%.

**Linha do Topo:** Tire a média do que *eu* mostro e sai 31%.

**Linha Fixa:** Mas você nem é uma regra diferente, tem semana em que você é igualzinha a mim, tem semana que é igual à B.

**Linha do Topo:** Exatamente, eu sou quem teve a semana melhor. Foi assim que ganhei o cargo.

**Linha Fixa:** Quer dizer que, quando você sai igual a mim, não é numa segunda qualquer.

**Linha do Topo:** Muitas vezes é numa segunda ótima, só que na produção ela não se repete.
:::

Esse é o bug inteiro em miniatura: **cada linha é honesta, e a linha que você escolhe por ser a menor não é.** Agora vamos ver isso acontecer no painel de verdade.

::: /guess

## Trinta linhas, uma com sorte

A equipe não enxerga os riscos verdadeiros, mas a gente enxerga, se construir o mundo por conta própria. Cada mensagem é spam ou ok com a mesma chance. A feature \(j\) concorda com o rótulo, menos numa fração \(r_j\) das mensagens, independentemente das outras features, então o risco verdadeiro de \(h_j\) é exatamente \(r_j\). A linha 1 erra em 25% das mensagens, e cada linha depois dela erra meio ponto a mais: \(r_j = 0.25 + 0.005\,(j - 1)\). Assim, \(h_1\) é a melhor da classe, com 0,25, \(h_{11}\) tem 0,30, e \(h_{30}\), a pior, tem 0,395.

Dois números vão acompanhar a gente daqui para a frente, os dois vindos da lição 3. O **risco empírico** \(L_S(h)\) é o que a linha mostra: a perda média de \(h\) nos exemplos rotulados da sua sequência de treino \(S\). O **risco verdadeiro** \(L_{\mathcal D}(h)\) é a perda média num exemplo novo, sorteado da distribuição \(\mathcal D\) de onde vem o seu e-mail. A perda \(\ell(h, z)\) dá a nota de \(h\) num exemplo \(z\), uma mensagem com o rótulo dela, e a nossa é a mais simples que existe: 1 para um erro, 0 caso contrário.

Agora acompanhe uma linha só. Em oito segundas com 60 rótulos cada, \(h_{11}\) cometeu 17, 24, 18, 14, 19, 12, 20 e 20 erros. Balança bastante, numa semana parecia uma hipótese de 20% e noutra, de 40%, mas balança para os dois lados e, somando tudo, foram 144 erros em 480 rótulos, exatamente 0,300.

Essa honestidade tem nome. Para uma hipótese \(h\) que você fixa antes de os rótulos chegarem, a média de \(L_S(h)\) em todas as sequências de treino possíveis é o risco verdadeiro dela:

\[ \mathbb E_S[L_S(h)] = L_{\mathcal D}(h). \]
Tip: Se você escolhe a hipótese antes de ver qualquer rótulo, a nota dela nos seus exemplos está certa na média: alta demais numas semanas, baixa demais noutras, sem puxar para lado nenhum.
Formal: \(L_S(h)\) é um estimador não viesado de \(L_{\mathcal D}(h)\) para uma \(h\) fixa e exemplos i.i.d.

Aqui, \(\mathbb E_S\) quer dizer “a média sobre todas as sequências de treino \(S\) que poderiam chegar”. Uma estimativa assim, certa na média, se chama **não viesada** (em inglês, *unbiased*). Esse é o viés da estatística, que é só um parente distante do viés indutivo.

Agora pegue uma segunda típica e ordene como a equipe vê, do menor para o maior. Na tabela, “erros” são em 60, e “empírico” e “verdadeiro” são os dois riscos. A última coluna é uma coisa que só a gente consegue calcular, a **sorte** da linha: o que ela mostra menos o que ela é de verdade. Cuidado com o sinal: sorte negativa quer dizer que a linha parece melhor do que é.

| nº | linha | erros | empírico | verdadeiro | sorte |
|---|---|---|---|---|---|
| 1 | \(h_7\) | 11 | 0,183 | 0,280 | −0,097 |
| 2 | \(h_2\) | 14 | 0,233 | 0,255 | −0,022 |
| 3 | \(h_6\) | 14 | 0,233 | 0,275 | −0,042 |
| 4 | \(h_{14}\) | 14 | 0,233 | 0,315 | −0,082 |
| 5 | \(h_{17}\) | 15 | 0,250 | 0,330 | −0,080 |
| 6 | \(h_5\) | 16 | 0,267 | 0,270 | −0,003 |
| 7 | \(h_{15}\) | 16 | 0,267 | 0,320 | −0,053 |
| 8 | \(h_3\) | 17 | 0,283 | 0,260 | +0,023 |

::: guess
A melhor hipótese da classe, \(h_1\), que erra de verdade em só 25% das mensagens, não ficou entre as oito primeiras. Entre 30 linhas, onde ela foi parar nesta segunda?

- 9º lugar: Ficar logo fora da tela seria um azar dos leves, mas foi pior que isso.
+ 14º lugar: Isso. A melhor que você tem, enterrada no meio do pelotão com 19 erros, 0,317.
- 29º lugar: Também não exagere, a semana dela foi de azar, mas não foi um desastre.

---

14º lugar. Agora leia a coluna da sorte de cima para baixo: as sete primeiras linhas têm sorte negativa, todas. A vencedora, \(h_7\), mostra 18% e na verdade é uma hipótese de 28%. O pombo da lição 1 já estaria subindo essa para produção.
:::

Ordenar pelo risco empírico é ordenar pelo risco verdadeiro *mais a sorte*, então é no topo da lista que as linhas sortudas se amontoam. Isso se chama **maldição do vencedor** (*winner’s curse*). O nome vem dos leilões: entre muitos licitantes chutando quanto vale a concessão de um poço de petróleo, quem leva costuma ser quem chutou alto demais.

[[diagram:winners-curse]]

::: /guess

E não é só nesta segunda nem só neste mundo. Chame de \(h_S\) a hipótese que o ERM devolve para \(S\), a linha que vai para o ar. Então, para toda classe finita e toda distribuição, os três números abaixo sempre aparecem nesta ordem.

**Proposição (a maldição do vencedor).** Para uma classe finita \(\mathcal H\), qualquer distribuição \(\mathcal D\) e qualquer saída \(h_S\) do ERM em \(S \sim \mathcal D^m\) (no código ao lado, que é Python, os decimais levam ponto no lugar da vírgula):

::: formula
\[ \part{shown}{\mathbb E_S\big[L_S(h_S)\big]} \;\le\; \part{best}{\min_{h \in \mathcal H} L_{\mathcal D}(h)} \;\le\; \part{found}{\mathbb E_S\big[L_{\mathcal D}(h_S)\big]} \]

```python
from itertools import product

true = [0.5, 0.5]
one = list(product([0, 1], repeat=2))
shown = found = 0
for week in product(one, one):
    L_S = [sum(w) / 2 for w in week]
    j = L_S.index(min(L_S))
    <<shown|shown += L_S[j] / 16>>
    <<found|found += true[j] / 16>>
<<best|best = min(true)>>
print(shown, best, found)
```

```text
0.3125 0.5 0.5
```

- best: O menor risco verdadeiro que alguma linha tem. \(\min_{h \in \mathcal H}\) se lê “o menor valor, olhando toda \(h\) em \(\mathcal H\)”. Esse mínimo não muda de uma semana para outra.
  Here: as duas regras erram de verdade em metade das vezes, então 0,5.
- shown: O que o painel diz sobre a linha escolhida, \(L_S(h_S)\), na média de todas as semanas.
  Here: nas 16 segundas que você contou, 5/16.
- found: O que a produção mede na linha escolhida, o risco verdadeiro dela, com a média tirada do mesmo jeito.
  Here: ganhe a regra que ganhar, de verdade ela é 0,5.
- all: Na média, o painel mostra a vencedora no nível da melhor da classe ou abaixo dele, e a produção mede no nível dela ou acima.
  Here: 0,31 mostrado, 0,5 e 0,5. No seu mundo de trinta linhas, são 0,18 mostrado, 0,25 da melhor e 0,28 medido.
:::

O truque da prova cabe em duas frases: a vencedora nunca mostra mais que uma linha fixa qualquer, e uma linha fixa é não viesada; e, ganhe quem ganhar, continua sendo alguém da classe, então não tem como ser melhor de verdade que o melhor de lá.

::: fold A prova, e o seu painel em 10.000 segundas
*Prova.* Comece pela desigualdade da esquerda. Escolha qualquer hipótese fixa \(h' \in \mathcal H\). Como \(h_S\) minimiza o risco empírico, \(L_S(h_S) \le L_S(h')\) para toda sequência de treino \(S\). Uma desigualdade que vale em todos os resultados continua valendo quando se tira a esperança, então \(\mathbb E[L_S(h_S)] \le \mathbb E[L_S(h')]\), e o lado direito é \(L_{\mathcal D}(h')\) porque uma linha fixa é não viesada. Isso vale para toda \(h'\), portanto vale para a de menor risco verdadeiro.

Para a desigualdade da direita: seja qual for \(S\), \(h_S\) está em \(\mathcal H\), então o risco verdadeiro dela é no mínimo o menor risco verdadeiro de \(\mathcal H\). Tire a esperança. \(\blacksquare\)

Repare onde se usou que a linha é não viesada: só numa linha escolhida *antes* dos rótulos. A prova nunca diz que \(\mathbb E[L_S(h_S)] = \mathbb E[L_{\mathcal D}(h_S)]\), e isso seria falso, porque \(h_S\) é escolhida olhando para \(S\).

Por que uma linha fixa é não viesada? Lembre, da lição 3, que a perda \(\ell(h, z)\) dá a nota de \(h\) num exemplo \(z = (x, y)\), que o risco verdadeiro é a perda esperada num exemplo novo e que o risco empírico é a perda média nos \(m\) exemplos \(z_1, \dots, z_m\) que você tem. Para filtrar spam, é a perda 0-1, \(\mathbb 1[h(x) \ne y]\): 1 para um erro, 0 caso contrário. Cada \(z_i\) é sorteado de \(\mathcal D\), então cada \(\ell(h, z_i)\) tem esperança \(L_{\mathcal D}(h)\). A esperança de uma soma é a soma das esperanças (a **linearidade da esperança**, que não precisa de independência), logo

\[ \mathbb E_{S \sim \mathcal D^m}[L_S(h)] = \frac{1}{m} \sum_{i=1}^m \mathbb E[\ell(h, z_i)] = L_{\mathcal D}(h). \]
Tip: O risco empírico é uma média de \(m\) perdas, cada uma igual, na média, ao risco verdadeiro, então a média inteira também dá o risco verdadeiro.
Formal: Linearidade da esperança; \(h\) é fixada antes de \(S\) ser sorteada.

O termo do meio leva a média para dentro da soma; cada uma das \(m\) parcelas é \(L_{\mathcal D}(h)\), e dividir por \(m\) traz o total de volta para uma só.

Esta é a semana 1 de \(h_{11}\), com cada mensagem encolhida ao único bit de feature que \(h_{11}\) lê: 9 alarmes falsos, 8 spams que passaram e 43 rótulos certos.

```python
def h(x):
    return x

def loss(h, z):
    x, y = z
    return int(h(x) != y)

S = ([(1, 0)] * 9 + [(0, 1)] * 8
     + [(1, 1)] * 25 + [(0, 0)] * 18)
L_S = sum(loss(h, z) for z in S) / len(S)
L_D = 1 * 0.30 + 0 * 0.70
print(len(S), round(L_S, 3), L_D)
```

Ele imprime `60 0.283 0.3`.

E agora uma linha em 10.000 semanas, em vez de oito. A contagem de erros de uma semana são 60 lançamentos de moeda que dizem “erro” com probabilidade 0,30.

```python
import random

rng, r, m, weeks = random.Random(0), 0.30, 60, 10_000
k = [rng.binomialvariate(m, r) for _ in range(weeks)]
print(round(sum(k) / m / weeks, 4))
print(round(sum(abs(x - m * r) > 6 for x in k) / weeks, 4))
```

Ele imprime `0.2995` e `0.0635`: a média fica em cima de 0,30, e em cerca de 6% das semanas essa linha sozinha erra o alvo por mais de 10 pontos.

Por fim, os três números da proposição, para as trinta linhas. O `rng.random()` desempata, para um empate nunca favorecer de mansinho uma linha melhor.

```python
import random

rng, m, weeks = random.Random(0), 60, 10_000
r = [0.25 + 0.005 * j for j in range(30)]
shown = shipped = 0.0
for _ in range(weeks):
    L_S = [rng.binomialvariate(m, p) / m for p in r]
    h_S = min(range(30), key=lambda j: (L_S[j], rng.random()))
    shown += L_S[h_S]
    shipped += r[h_S]
print(round(shown / weeks, 4), min(r), round(shipped / weeks, 4))
```

Ele imprime `0.1791 0.25 0.2755`.
:::

## Um painel maior ajudaria?

Alguém da equipe abriu um pull request para acrescentar todas as hipóteses de duas features, e com ele o painel passa de 30 para 465 linhas. Com mais opções a vencedora sai melhor, então é só fazer o merge?

[[lab]]

## Uma promessa sobre todas as linhas

Aumente os rótulos no laboratório e veja: a sorte encolhe no painel inteiro e, quando fica pequena em toda parte, a vencedora não tem mais onde se esconder.

Então a saída é não tentar adivinhar *qual* linha teve sorte, e sim exigir que **nenhuma linha** esteja muito fora. E uma promessa sobre todas as linhas não dá para burlar escolhendo, porque, seja qual for a linha que o ERM pegar, a promessa sobre ela já estava feita.

Chame a tolerância de \(\varepsilon\) (épsilon), o parâmetro de acurácia da lição 3.

**Definição (amostra ε-representativa).** Uma sequência de treino \(S\) é **\(\varepsilon\)-representativa** (em relação ao domínio \(Z\) de todos os exemplos possíveis, a uma classe de hipóteses \(\mathcal H\), a uma função de perda \(\ell\) e a uma distribuição \(\mathcal D\)) se

::: formula
\[ \part{all}{\forall h \in \mathcal H}, \quad \part{size}{\big|\part{luck}{L_S(h) - L_{\mathcal D}(h)}\big|} \part{small}{\le \varepsilon}. \]

```python
# linha: (erros em 60, risco verdadeiro)
rows = {7: (11, 0.280), 14: (14, 0.315), 18: (28, 0.335)}
eps = 0.1
<<luck|luck = [k / 60 - r for k, r in rows.values()]>>
<<size|size = [abs(v) for v in luck]>>
ok = <<all|all(<<small|s <= eps>> for s in size)>>
print([round(s, 3) for s in size], ok)
```

```text
[0.097, 0.082, 0.132] False
```

- luck: A sorte de uma linha: o que ela mostra menos o que ela é de verdade.
  Here: três linhas da segunda típica, as sortudas \(h_7\) e \(h_{14}\) e a azarada \(h_{18}\).
- size: As barras em volta de um número jogam fora o sinal. Sorte ou azar, só a distância conta.
  Here: 0,097, 0,082 e 0,132.
- small: Essa distância pode ser no máximo \(\varepsilon\).
  Here: \(h_{18}\) estoura o limite de 0,1.
- all: \(\forall\) se lê “para todo”. Uma linha ruim estraga a semana inteira.
  Here: `False`. Aquela sequência de 60 rótulos era 0,132-representativa (a pior das trinta linhas é \(h_{18}\)), mas não 0,1-representativa.
:::

[[diagram:representative]]

Uma semana boa basta para as duas frases que a chefe quer.

**Lema (uma amostra representativa faz o ERM acertar).** Se \(S\) é \(\varepsilon\)-representativa, então toda saída do ERM \(h_S \in \operatorname{argmin}_{h \in \mathcal H} L_S(h)\) satisfaz estas duas coisas:

::: formula
\[ \begin{gathered} \part{prod}{L_{\mathcal D}(h_S)} \le \part{dash}{L_S(h_S) + \varepsilon} \\ L_{\mathcal D}(h_S) \le \part{best}{\min_{h \in \mathcal H} L_{\mathcal D}(h) + 2\varepsilon} \end{gathered} \]

```python
eps = 28 / 60 - 0.335
<<prod|found = 0.280>>
<<dash|promise_1 = 11 / 60 + eps>>
<<best|promise_2 = 0.25 + 2 * eps>>
print(found, round(promise_1, 3), round(promise_2, 3))
```

```text
0.28 0.315 0.513
```

- prod: O que a produção vai medir na linha escolhida. \(\operatorname{argmin}\) é o conjunto das linhas empatadas no menor risco empírico, e \(h_S\) é uma delas.
  Here: \(h_7\), que de verdade tem 0,280.
- dash: O número do painel mais um \(\varepsilon\).
  Here: \(h_7\) mostrou 11 erros em 60, e o menor \(\varepsilon\) que vale nesta semana é o desvio da pior linha, 0,132, então 0,315.
- best: O melhor risco verdadeiro da classe mais dois \(\varepsilon\).
  Here: \(0.25 + 2 \times 0.132\), cerca de 0,513.
- all: A linha escolhida é no máximo \(\varepsilon\) pior do que o painel diz, e no máximo \(2\varepsilon\) pior que a melhor.
  Here: 0,280 cabe nas duas.
:::

Essas são as duas frases que a chefe quer na nota de versão, e a prova são três pulinhos, cada um deles uma coisa que você já sabe.

*Prova.* A primeira promessa é a definição aplicada à linha \(h_S\). E pode aplicar, mesmo que \(h_S\) dependa de \(S\), porque a definição cobre todas as linhas. Para a segunda, pegue qualquer \(h \in \mathcal H\).

::: steps
Da verdade sobre a linha escolhida para o número dela no painel: \(L_{\mathcal D}(h_S) \le L_S(h_S) + \varepsilon\).
Why: a amostra é representativa, e \(h_S\) é uma linha.

Da linha escolhida para qualquer outra linha: \(L_S(h_S) + \varepsilon \le L_S(h) + \varepsilon\).
Why: o ERM pegou \(h_S\), então nenhuma linha mostra menos.

Do número dessa outra linha no painel de volta para a verdade sobre ela: \(L_S(h) + \varepsilon \le L_{\mathcal D}(h) + 2\varepsilon\).
Why: representativa de novo, agora para \(h\).
:::

As duas pontas valem para toda \(h\), portanto também para a melhor. \(\blacksquare\)

Então, para colocar no ar algo a menos de \(\varepsilon\) da melhor, basta uma amostra \(\varepsilon/2\)-representativa: para 0,05, todas as linhas a menos de 0,025 do risco verdadeiro. E não tem como fugir desse 2: metade é a sorte da vencedora, a outra é o azar da melhor linha, e as duas coisas podem acontecer na mesma segunda.

::: questions
**Eu não enxergo os riscos verdadeiros. Como vou saber se os rótulos desta segunda são representativos?**

Não vai saber, nem agora nem nunca. Mas o que você *pode* saber, antes de chegar o primeiro rótulo, é que um lote de certo tamanho sai assim pelo menos com tal frequência. É para lá que a gente vai.

**O lema encontra a melhor linha para mim?**

Não, e nem precisa, porque o lema promete uma linha quase tão boa quanto a melhor. Duas linhas com 0,250 e 0,255 podem trocar de lugar toda semana e nenhuma caixa de entrada vai notar.
:::

Agora vem a pegadinha: os rótulos são sorteados, então não existe quantidade deles que garanta uma semana boa. O máximo que dá para pedir é uma semana boa com probabilidade de pelo menos \(1 - \delta\), em que \(\delta\) (delta) é a fração de segundas ruins que você topa aguentar. Uma classe em que rótulos suficientes sempre compram isso, para a tolerância que você pedir, tem a propriedade que dá nome a esta lição.

**Definição (convergência uniforme).** \(\mathcal H\) tem a **propriedade de convergência uniforme** (em relação a \(Z\) e \(\ell\)) se existe uma função \(m^{\mathrm{UC}}_{\mathcal H}: (0,1)^2 \to \mathbb N\) tal que, para cada \(\varepsilon, \delta \in (0, 1)\) e cada distribuição \(\mathcal D\) sobre \(Z\), se \(S\) tem \(m \ge m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\) exemplos i.i.d. de \(\mathcal D\), então, com probabilidade de pelo menos \(1 - \delta\), \(S\) é \(\varepsilon\)-representativa.

Leia \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\) como uma função: você passa dois números entre 0 e 1, e ela devolve uma quantidade de rótulos. (UC vem de *uniform convergence*.) Em português claro: **existe uma receita que recebe o seu \(\varepsilon\) e o seu \(\delta\) e devolve uma quantidade de rótulos que basta, seja o mundo como for.** A palavra “uniforme” vale em dobro aqui: uma só quantidade de rótulos vale para todas as linhas juntas, e vale para qualquer distribuição, que ninguém conta para você de antemão.

::: fold A definição peça por peça, e por que ela basta para aprender
O UC sobrescrito quer dizer convergência uniforme, e o índice embaixo diz de qual classe se trata. \((0,1)^2 \to \mathbb N\) diz que a função recebe um par de números estritamente entre 0 e 1 e devolve uma contagem, um de \(1, 2, 3, \dots\). Como na lição 3, a gente toma como \(m^{\mathrm{UC}}_{\mathcal H}\) a menor função que funciona.

Lembre o objetivo da lição 3. Uma classe é **PAC aprendível agnosticamente** (*agnostic PAC learnable*), com uma perda \(\ell\), se existem um algoritmo e uma função \(m_{\mathcal H}\) tais que, para cada \(\varepsilon, \delta\) e cada \(\mathcal D\) sobre \(Z\), com \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) exemplos i.i.d. o algoritmo devolve \(h \in \mathcal H\) com \(L_{\mathcal D}(h) \le \min_{h' \in \mathcal H} L_{\mathcal D}(h') + \varepsilon\), com probabilidade de pelo menos \(1 - \delta\).

**Corolário (convergência uniforme basta para aprender).** Se \(\mathcal H\) tem a propriedade de convergência uniforme com uma função \(m^{\mathrm{UC}}_{\mathcal H}\), então \(\mathcal H\) é PAC aprendível agnosticamente, com complexidade amostral \(m_{\mathcal H}(\varepsilon, \delta) \le m^{\mathrm{UC}}_{\mathcal H}(\varepsilon/2, \delta)\), e o ERM é um aprendiz PAC agnóstico bem-sucedido para ela.

*Prova.* Fixe \(\varepsilon, \delta\) e sorteie \(m \ge m^{\mathrm{UC}}_{\mathcal H}(\varepsilon/2, \delta)\) exemplos. Com probabilidade de pelo menos \(1 - \delta\), \(S\) é \(\varepsilon/2\)-representativa. Sempre que a amostra é, o lema com \(\varepsilon/2\) dá \(L_{\mathcal D}(h_S) \le \min_{h \in \mathcal H} L_{\mathcal D}(h) + \varepsilon\). Então o resultado bom acontece pelo menos com a mesma frequência que a amostra representativa. Isso vale para toda \(\mathcal D\), com o ERM de algoritmo. \(\blacksquare\)
:::

Aprender virou uma pergunta sobre médias: quantos rótulos até todas as linhas sossegarem ao mesmo tempo? São os mesmos dois passos da prova da lição 2: ver até onde uma linha consegue fugir da verdade, e depois quanto custam trinta linhas juntas.

## Até onde uma linha foge da verdade?

Este é o trecho mais puxado da lição, porque tem uma prova pesada por trás, mas ela está dobrada: use o resultado agora e deixe a prova para quando tiver um café fresco na mão.

Pense numa linha como cara ou coroa. Uma regra que erra em metade das vezes, avaliada em 60 rótulos, são 60 lançamentos de uma moeda honesta, e o risco empírico dela é a fração de caras.

::: guess
Você lança uma moeda honesta 60 vezes. Com que frequência a fração de caras cai a mais de 10 pontos da metade, ou seja, menos de 24 caras ou mais de 36?

- Cerca de uma vez em três: Aí é subestimar a moeda, porque sessenta lançamentos já seguram a fração com bastante firmeza.
+ Cerca de uma vez em onze: Certo, cerca de 9%, o que é raro para uma linha só. Guarde esse número para a próxima seção.
- Menos de uma vez em cem: Isso pede algumas centenas de lançamentos, não sessenta.

---

Um programinha que soma as chances exatas dá 0,0925, e o programa aparece logo abaixo, junto da fórmula.
:::

A lei dos grandes números diz que, se você lançar para sempre, a fração vai para a metade. É uma beleza, mas não serve para nada na segunda-feira, porque você precisa de um teto que valha no \(m\) que tem de fato, uma **desigualdade de concentração de medida**. Aqui está ela, para uma linha fixada antes de os rótulos chegarem, com uma perda entre 0 e 1.

**Desigualdade de Hoeffding (para uma linha).**

::: formula
\[ \part{prob}{\mathbb P\Big[\,\part{gap}{\big|L_S(h) - L_{\mathcal D}(h)\big|} > \varepsilon\Big]} \le \part{bound}{2\,e^{\part{power}{-2m\varepsilon^2}}} \]

```python
from math import comb, exp

m, eps = 60, 0.1
far = [k for k in range(m + 1)
       if <<gap|abs(k - m / 2)>> > m * eps]
<<prob|exact = sum(comb(m, k) for k in far) / 2**m>>
<<power|power = -2 * m * eps**2>>
<<bound|bound = 2 * exp(power)>>
print(round(exact, 4), round(power, 2), round(bound, 2))
```

```text
0.0925 -1.2 0.6
```

- gap: A que distância o número da linha cai da verdade dela. O evento é essa distância passar de \(\varepsilon\).
  Here: 23 caras ou menos, ou 37 ou mais.
- prob: \(\mathbb P[\dots]\) é a probabilidade desse evento, no sorteio dos rótulos.
  Here: para a moeda honesta, exatamente 0,0925.
- power: O número lá em cima, no expoente. Esse número cresce a cada rótulo, e com o quadrado da tolerância.
  Here: \(-2 \times 60 \times 0.01 = -1.2\).
- bound: \(e \approx 2.718\), elevado a essa potência negativa, encolhe depressa; o 2 cobre os dois lados, alto demais e baixo demais.
  Here: \(2e^{-1.2} \approx 0.60\).
- all: A chance de uma linha errar o alvo por mais de \(\varepsilon\) é no máximo \(2e^{-2m\varepsilon^2}\).
  Here: o valor real é 0,09 e o teto é 0,60.
:::

Prometer no máximo 0,60 quando o valor real é 0,09 parece fraquinho. Mas dê tempo ao teto: cada rótulo a mais multiplica esse número pelo mesmo fator, \(e^{-2\varepsilon^2}\), então o teto cai em ritmo *exponencial*, e é por isso que vai dar conta de um painel inteiro.

::: /guess

Você não precisa da prova para usar o resultado, mas ela está dobrada logo abaixo, com a ideia na frente, para um dia de curiosidade.

::: fold A prova completa: Markov, Chebyshev, o lema de Hoeffding e, por fim, Hoeffding
O truque cabe em três frases. Em vez de olhar a diferença em si, olhe \(e\) elevado a um múltiplo dela, porque isso transforma uma soma sobre os rótulos num produto. Como os rótulos são independentes, dá para tirar a média de cada fator separadamente, e aí um pequeno lema diz que nenhum fator pode ser muito maior que 1.

Uma **variável aleatória** é um número que depende da sorte, como a contagem de erros da semana. São três desigualdades, como três degraus, cada uma apoiada na anterior.

**Desigualdade de Markov.** Se \(Z \ge 0\) e \(a > 0\), então \(\mathbb P[Z \ge a] \le \mathbb E[Z]/a\).

Uma variável que nunca é negativa chega a \(a\) no máximo numa fração das vezes igual à média dividida por \(a\). Se \(h_{11}\) faz em média 18 erros, não tem como fazer 24 ou mais em mais de três semanas em cada quatro, senão só essas semanas já empurrariam a média para cima de 18.

*Prova.* Compare resultado por resultado: \(a \cdot \mathbb 1[Z \ge a] \le Z\). Quando \(Z \ge a\), o lado esquerdo é \(a\), que é no máximo \(Z\); senão, é 0, e \(Z \ge 0\). Tire a esperança. A esperança de uma indicadora é a probabilidade do evento dela, então \(a\,\mathbb P[Z \ge a] \le \mathbb E[Z]\). Divida por \(a\). \(\blacksquare\)

```python
from math import comb

m, p, a = 60, 0.3, 24
def pmf(k):
    return comb(m, k) * p**k * (1 - p)**(m - k)
EZ = sum(k * pmf(k) for k in range(m + 1))
tail = sum(pmf(k) for k in range(a, m + 1))
print(round(EZ, 6), round(tail, 4), round(EZ / a, 4))
```

Ele imprime `18.0 0.0632 0.75`: a média, a chance exata de 24 erros ou mais e o teto grosseiro de Markov.

A **variância** de \(Z\) é o quanto ela erra a média, elevado ao quadrado e tirado na média, \(\operatorname{Var}[Z] = \mathbb E[(Z - \mathbb E[Z])^2]\): veja a que distância da média cai cada resultado, eleve ao quadrado e tire a média. Uma perda 0-1 de \(h_{11}\) é 1 com probabilidade 0,3 e 0 com probabilidade 0,7, então a variância é \(0.7^2 \times 0.3 + 0.3^2 \times 0.7 = 0.21\).

```python
p = 0.3
mean = 1 * p + 0 * (1 - p)
var = (1 - mean)**2 * p + (0 - mean)**2 * (1 - p)
print(round(mean, 2), round(var, 2))
```

Ele imprime `0.3 0.21`.

**Desigualdade de Chebyshev.** Para qualquer \(Z\) com variância finita e qualquer \(a > 0\), \(\mathbb P[|Z - \mathbb E Z| \ge a] \le \operatorname{Var}[Z]/a^2\).

*Prova.* Os eventos \(|Z - \mathbb E Z| \ge a\) e \((Z - \mathbb E Z)^2 \ge a^2\) são o mesmo. Aplique Markov a \((Z - \mathbb E Z)^2\), que nunca é negativo, com o corte \(a^2\). A esperança desse quadrado é \(\operatorname{Var}[Z]\). \(\blacksquare\)

A contagem de erros da semana tem variância \(60 \times 0.21 = 12.6\), então ficar a 6 ou mais da média de 18 tem probabilidade de no máximo \(12.6/36 = 0.35\).

```python
from math import comb

m, p, a = 60, 0.3, 6
def pmf(k):
    return comb(m, k) * p**k * (1 - p)**(m - k)
mu = m * p
var = sum((k - mu)**2 * pmf(k) for k in range(m + 1))
tail = sum(pmf(k) for k in range(m + 1) if abs(k - mu) >= a)
print(round(var, 4), round(tail, 4), round(var / a**2, 4))
```

Ele imprime `12.6 0.12 0.35`. Como fazer 24 erros ou mais é um dos jeitos de ficar a 6 da média, o 0,35 também vale para o evento de Markov, e é melhor que o 0,75 de Markov, porque leva em conta o quanto os números se espalham.

E de onde sai o 12,6? Pegue \(Z_1, \dots, Z_m\) i.i.d. com média \(\mu\). Abrindo o quadrado, \(\operatorname{Var}[\sum_i Z_i] = \sum_{i,j} \mathbb E[(Z_i - \mu)(Z_j - \mu)]\). Para \(i \ne j\), a independência parte a esperança em \(\mathbb E[Z_i - \mu]\,\mathbb E[Z_j - \mu] = 0\), então só sobrevivem os \(m\) termos com \(i = j\): a soma tem variância \(m \operatorname{Var}[Z_1]\). A média é a soma dividida por \(m\), então a variância dela é \(\operatorname{Var}[Z_1]/m\). Chebyshev aplicado à média dá

\[ \mathbb P\Big[\Big|\frac{1}{m}\sum_{i=1}^m Z_i - \mu\Big| \ge \varepsilon\Big] \le \frac{\operatorname{Var}[Z_1]}{m \varepsilon^2}. \]
Tip: Quanto mais sorteios entram na média, menor fica o limite para a chance de ela cair a \(\varepsilon\) ou mais da média verdadeira.
Formal: Desigualdade de Chebyshev para a média de \(m\) variáveis i.i.d. com variância finita.

Esse teto cai como \(1/m\). Para \(h_{11}\) com 60 rótulos e \(\varepsilon = 0.1\), esse teto diz \(0.21/0.6 = 0.35\), o mesmo número de antes, agora lido em risco empírico.

```python
import random

rng, m, p, weeks = random.Random(0), 60, 0.3, 100_000
avgs = [rng.binomialvariate(m, p) / m for _ in range(weeks)]
mean = sum(avgs) / weeks
var = sum((v - mean)**2 for v in avgs) / weeks
print(round(var, 5), round(p * (1 - p) / m, 5))
```

Ele imprime `0.00351 0.0035`: médias semanais simuladas contra a fórmula.

Para um teto exponencial, a gente precisa de um lema sobre uma única variável limitada.

**Lema de Hoeffding.** Seja \(X\) uma variável com valores em \([a, b]\) e \(\mathbb E[X] = 0\). Então, para cada \(\lambda > 0\):

::: formula
\[ \part{left}{\mathbb E\big[e^{\lambda X}\big]} \le \part{right}{e^{\lambda^2 \part{width}{(b - a)}^2 / 8}} \]

```python
from math import exp

p, lam = 0.3, 1.0
a, b = -p, 1 - p
<<left|left = (1 - p) * exp(lam * a) + p * exp(lam * b)>>
<<width|width = b - a>>
<<right|right = exp(lam**2 * width**2 / 8)>>
print(round(left, 4), round(width, 1), round(right, 4))
```

```text
1.1227 1.0 1.1331
```

- left: \(\lambda\) (lambda) é um botão de ajuste, sempre num valor positivo, que a gente vai regular depois. Eleve \(e\) a \(\lambda X\) e tire a média nos resultados de \(X\).
  Here: a perda de \(h_{11}\) menos a média dela, que é −0,3 com probabilidade 0,7 e +0,7 com probabilidade 0,3.
- width: \(X\) é centrada (média 0) e fica numa faixa desta largura.
  Here: 1.
- right: Um teto que só conhece o botão e a largura, e mais nada sobre \(X\).
  Here: \(e^{1/8}\).
- all: Para uma variável centrada e limitada, a média de \(e^{\lambda X}\) fica abaixo de um número montado com \(\lambda\) e a largura.
  Here: 1,1227 fica abaixo de 1,1331.
:::

*Prova.* Se \(a = b\), então \(X = 0\) e os dois lados valem 1, então suponha \(a < b\). Como \(X\) tem média 0, \(a \le 0 \le b\).

::: steps
A curva \(x \mapsto e^{\lambda x}\) é convexa, então entre \(a\) e \(b\) ela fica abaixo da reta que liga as duas pontas: \(e^{\lambda x} \le \frac{b - x}{b - a}\, e^{\lambda a} + \frac{x - a}{b - a}\, e^{\lambda b}\).
Why: \(x = \alpha a + (1 - \alpha) b\) com \(\alpha = \frac{b - x}{b - a} \in [0, 1]\), e a convexidade limita a curva numa mistura dessas pela mesma mistura dos valores nas pontas.

Tire a esperança: \(\mathbb E[e^{\lambda X}] \le \frac{b}{b - a}\, e^{\lambda a} - \frac{a}{b - a}\, e^{\lambda b}\).
Why: a desigualdade vale para todo valor de \(X\), o lado direito é linear em \(x\) e \(\mathbb E[X] = 0\).

Seja \(p = \frac{-a}{b - a} \in [0, 1]\) e \(h = \lambda (b - a)\) (aqui é um número qualquer, não uma hipótese). O lado direito é igual a \(e^{L(h)}\), em que \(L(h) = -hp + \log(1 - p + p e^{h})\) e \(\log\) é o logaritmo natural.
Why: \(1 - p = \frac{b}{b - a}\) e \(\lambda a = -hp\), então o lado direito é \(e^{-hp}(1 - p + p e^h)\).

\(L(0) = 0\) e \(L'(0) = 0\).
Why: \(L'(h) = -p + q(h)\) com \(q(h) = \frac{p e^h}{1 - p + p e^h}\), e \(q(0) = p\).

\(L''(h) \le 1/4\) para todo \(h\).
Why: a regra do quociente dá \(q' = q(1 - q)\), e dois números não negativos que somam 1 têm produto de no máximo \(1/4\).

Portanto \(L(h) \le h^2/8\), e então \(\mathbb E[e^{\lambda X}] \le e^{\lambda^2 (b - a)^2/8}\). \(\blacksquare\)
Why: o teorema de Taylor com o resto de Lagrange dá \(L(h) = L(0) + L'(0)h + \tfrac12 L''(\xi) h^2\) para algum \(\xi\) (csi) entre 0 e \(h\), e isso é no máximo \(0 + 0 + h^2/8\).
:::

Para a perda de \(h_{11}\), que só cai nas pontas da faixa, o passo 2 é exato: 1,1227 dos dois lados. E em \(h = 1\), \(L(1) \approx 0.116\), abaixo de \(1/8\).

A reta do passo 1, conferida em \(a = -0.3\), \(b = 0.7\), \(\lambda = 1\):

```python
from math import exp

a, b, lam = -0.3, 0.7, 1.0
def chord(x):
    w = (b - x) / (b - a)
    return w * exp(lam * a) + (1 - w) * exp(lam * b)
for x in (-0.3, 0.0, 0.7):
    print(x, round(exp(lam * x), 4), round(chord(x), 4))
```

Ele imprime `-0.3 0.7408 0.7408`, `0.0 1.0 1.1227` e `0.7 2.0138 2.0138`: as duas se encontram nas pontas, e no meio a reta passa por cima.

O próprio lema, em cinco posições do botão:

```python
from math import exp

p = 0.3
for lam in (0.5, 1, 2, 4, 8):
    mgf = (1 - p) * exp(-lam * p) + p * exp(lam * (1 - p))
    print(lam, round(mgf, 4), round(exp(lam**2 / 8), 4))
```

Ele imprime `0.5 1.0282 1.0317`, `1 1.1227 1.1331`, `2 1.6007 1.6487`, `4 5.1442 7.3891` e `8 81.1914 2980.958`: justo com o botão baixo, folgado com o botão alto, e, para as tolerâncias pequenas que interessam, a prova só usa o lado baixo. E a diferença \(h^2/8 - L(h)\) numa grade de valores:

```python
from math import exp, log

def L(h, p):
    return -h * p + log(1 - p + p * exp(h))

gap = min(h * h / 8 - L(h, p)
          for p in (0.1, 0.3, 0.5, 0.9)
          for h in (k / 10 for k in range(-80, 81)))
print(round(gap, 6))
```

Ele imprime `0.0`: nunca negativa, e zero só em \(h = 0\).

Agora a desigualdade completa.

**Desigualdade de Hoeffding.** Sejam \(Z_1, \dots, Z_m\) variáveis aleatórias i.i.d. com \(\mathbb E[Z_i] = \mu\) e \(\mathbb P[a \le Z_i \le b] = 1\). Então, para cada \(\varepsilon > 0\), \(\mathbb P\big[\big|\frac{1}{m}\sum_{i=1}^m Z_i - \mu\big| > \varepsilon\big] \le 2 \exp\big(-2 m \varepsilon^2 / (b - a)^2\big)\).

Aqui \(\exp(t)\) é outro jeito de escrever \(e^t\). Com \(Z_i\) sendo a perda do exemplo \(i\) e uma faixa de largura 1, é a cota de uma linha que você viu acima.

*Prova.* Centre as variáveis: \(X_i = Z_i - \mu\) e \(\bar X = \frac1m \sum_i X_i\). Cada \(X_i\) tem média 0 e fica num intervalo da mesma largura \(b - a\).

::: steps
Para qualquer \(\lambda > 0\): \(\mathbb P[\bar X \ge \varepsilon] = \mathbb P\big[e^{\lambda \bar X} \ge e^{\lambda \varepsilon}\big] \le e^{-\lambda \varepsilon}\, \mathbb E\big[e^{\lambda \bar X}\big]\).
Why: \(t \mapsto e^{\lambda t}\) é crescente, então os dois eventos são o mesmo; depois vem Markov, já que uma exponencial nunca é negativa.

\(\mathbb E\big[e^{\lambda \bar X}\big] = \prod_{i=1}^m \mathbb E\big[e^{(\lambda/m) X_i}\big]\), em que \(\prod\) multiplica do mesmo jeito que \(\sum\) soma.
Why: uma potência de uma soma é um produto de potências, e funções de variáveis independentes são independentes, então a esperança do produto é o produto das esperanças. É o único passo que usa a independência.

\(\mathbb P[\bar X \ge \varepsilon] \le \exp\big(-\lambda \varepsilon + \frac{\lambda^2 (b - a)^2}{8m}\big)\).
Why: o lema de Hoeffding com \(\lambda/m\) limita cada fator por \(e^{\lambda^2 (b - a)^2/(8 m^2)}\), e são \(m\) fatores.

Escolha \(\lambda = 4 m \varepsilon/(b - a)^2\). O expoente vira \(-2m\varepsilon^2/(b - a)^2\).
Why: a cota vale em qualquer posição do botão, então pegue a do fundo desta parábola em \(\lambda\).

Também \(\mathbb P[\bar X \le -\varepsilon] \le e^{-2m\varepsilon^2/(b-a)^2}\).
Why: repita os quatro passos com \(-Z_i\), que são i.i.d. com média \(-\mu\) e a mesma largura.

Logo \(\mathbb P[|\bar X| > \varepsilon] \le 2e^{-2m\varepsilon^2/(b-a)^2}\). \(\blacksquare\)
Why: o evento fica dentro da união de \(\bar X \ge \varepsilon\) com \(\bar X \le -\varepsilon\), e a cota da união da lição 2 soma as chances dos dois.
:::

Para \(h_{11}\) com \(m = 60\) e \(\varepsilon = 0.1\), a melhor posição do botão é \(\lambda = 24\), e o expoente é \(-2.4 + 1.2 = -1.2\). O passo da independência, conferido com dois rótulos, quatro resultados ao todo:

```python
from itertools import product
from math import exp

p, lam, m = 0.3, 1.0, 2
X = {1 - p: p, 0 - p: 1 - p}
one = sum(q * exp(lam / m * x) for x, q in X.items())
both = sum(X[x1] * X[x2] * exp(lam * (x1 + x2) / m)
           for x1, x2 in product(X, repeat=2))
print(round(both, 6), round(one**m, 6))
```

Ele imprime `1.057228 1.057228`.

Para fechar, como ficam os dois tetos perto da verdade sobre a linha de \(h_{11}\)?

```python
from fractions import Fraction
from math import comb, exp

p, eps = Fraction(3, 10), Fraction(1, 10)
def exact(m):
    return float(sum(comb(m, k) * p**k * (1 - p)**(m - k)
                     for k in range(m + 1)
                     if abs(Fraction(k, m) - p) > eps))
for m in (60, 200, 500):
    chebyshev = float(p * (1 - p) / (m * eps**2))
    hoeffding = 2 * exp(-2 * m * float(eps)**2)
    print(m, f"{exact(m):.1e} {chebyshev:.1e} {hoeffding:.1e}")
```

Ele imprime

```
60 6.6e-02 3.5e-01 6.0e-01
200 1.5e-03 1.0e-01 3.7e-02
500 9.3e-07 4.2e-02 9.1e-05
```

Com 60 rótulos, Hoeffding é o teto *pior*, porque só conhece a faixa, enquanto Chebyshev conhece também a variância, só que daí em diante Chebyshev se arrasta e Hoeffding despenca.

[[diagram:concentration]]
:::

## Trinta linhas de uma vez

Uma linha de cara ou coroa erra o alvo por mais de 10 pontos em cerca de uma segunda a cada onze, e dá para conviver com isso. Mas agora ponha trinta linhas assim lado a lado. A chance de *pelo menos uma* delas sair do alvo fica em cerca de 95%. Quase toda segunda, alguém no seu painel está tendo uma semana maluca, e, quando a maluquice é a favor, o ERM sai procurando exatamente esse alguém.

Então a gente paga por todas as linhas, e a ferramenta para isso é a cota da união da lição 2: a chance de acontecer pelo menos uma entre várias coisas é no máximo a soma das chances delas. Não importa como elas se sobrepõem, o que vem a calhar, já que as linhas de verdade são avaliadas nas mesmas mensagens.

::: formula
\[ \part{some}{\mathbb P\Big[\exists h \in \mathcal H:\ \big|L_S(h) - L_{\mathcal D}(h)\big| > \varepsilon\Big]} \le \part{sum}{2\,\part{rows}{|\mathcal H|}\,\part{one}{e^{-2m\varepsilon^2}}} \]

```python
from math import exp

m, eps = 60, 0.1
<<rows|rows = 30>>
<<one|one_row = exp(-2 * m * eps**2)>>
<<sum|ceiling = 2 * rows * one_row>>
print(rows, round(ceiling, 2))
```

```text
30 18.07
```

- some (no code): A chance de uma semana ruim. \(\exists\) se lê “existe”: alguma linha, qualquer uma, está fora por mais de \(\varepsilon\).
  Here: com 30 linhas e 60 rótulos, uma simulação vê isso acontecer em 95% das semanas.
- one: O fator de Hoeffding para uma linha fixada de antemão.
  Here: \(e^{-1.2}\), cerca de 0,30.
- rows: As barras em volta de um conjunto contam os elementos.
  Here: 30.
- sum: Um teto de Hoeffding, \(2e^{-2m\varepsilon^2}\), para cada linha, todos somados.
  Here: \(30 \times 0.6024\), ou seja, 18,07.
- all: A chance de alguma linha estar fora é no máximo duas vezes o número de linhas vezes \(e^{-2m\varepsilon^2}\).
  Here: um teto de 18 numa probabilidade não diz absolutamente nada, porque sessenta rótulos são muito pouco para esta prova.
:::

[[diagram:union]]

Mas quem escolhe o \(m\) é você. Vá aumentando até esse lado direito cair para \(\delta\) ou menos. Em outras palavras, peça \(2|\mathcal H|\,e^{-2m\varepsilon^2} \le \delta\), tire o logaritmo dos dois lados e isole \(m\):

::: formula
\[ \part{m}{m} \ge \part{frac}{\frac{\part{top}{\log(2|\mathcal H|/\delta)}}{\part{bottom}{2\varepsilon^2}}} \]

```python
from math import ceil, log

rows, eps, delta = 4, 0.1, 0.05
<<top|top = log(2 * rows / delta)>>
<<bottom|bottom = 2 * eps**2>>
<<m|m = ceil(<<frac|top / bottom>>)>>
print(round(top, 3), round(bottom, 3), m)
```

```text
5.075 0.02 254
```

- top: O preço da classe e da sua confiança. \(\log\) é o logaritmo natural, e ele cresce bem devagar.
  Here: um painel de 4 linhas com \(\delta = 0.05\) dá \(\log 160 \approx 5.075\).
- bottom: O preço da acurácia. Corte o \(\varepsilon\) pela metade e você paga quatro vezes mais.
  Here: \(2 \times 0.01\).
- frac: Divida.
  Here: cerca de 253,8.
- m: Qualquer número inteiro de rótulos daqui para cima serve, então arredonde para cima.
  Here: 254.
- all: Rótulos suficientes são o logaritmo de “duas vezes as linhas, sobre \(\delta\)”, dividido por duas vezes a tolerância ao quadrado.
  Here: 254 rótulos deixam as quatro linhas a menos de 0,1 do risco verdadeiro em pelo menos 95 semanas de cada 100.
:::

Olhe onde foi parar o número de linhas: *dentro de um logaritmo*, e esse é o prêmio. Só que o \(\log\) aqui é o natural, o `math.log` do Python. Se você pegar o `log2` por costume, vai encomendar mais de 40% de rótulos além do necessário.

**Teorema (classes finitas têm convergência uniforme).** Sejam \(\mathcal H\) uma classe de hipóteses finita, \(Z\) um domínio e \(\ell: \mathcal H \times Z \to [0,1]\) uma função de perda. Então \(\mathcal H\) tem a propriedade de convergência uniforme, e a quantidade de rótulos que deixa todas as linhas dentro da tolerância é no máximo

\[ m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta) \le \left\lceil \frac{\log(2|\mathcal H|/\delta)}{2\varepsilon^2} \right\rceil \]
Tip: Essa quantidade de rótulos basta para todas as hipóteses da classe mostrarem, ao mesmo tempo, uma nota perto do risco verdadeiro, a não ser num sorteio azarado.
Formal: Perto quer dizer a menos de \(\varepsilon\), e os sorteios azarados têm probabilidade de no máximo \(\delta\). \(\mathcal H\) finita, perdas em \([0, 1]\), exemplos i.i.d.

Portanto \(\mathcal H\) é PAC aprendível agnosticamente por ERM, que, com probabilidade de pelo menos \(1 - \delta\), chega a menos de \(\varepsilon\) do melhor assim que tem

\[ \begin{gathered} m_{\mathcal H}(\varepsilon, \delta) \le m^{\mathrm{UC}}_{\mathcal H}(\varepsilon/2, \delta) \\ \le \left\lceil \frac{2\log(2|\mathcal H|/\delta)}{\varepsilon^2} \right\rceil \end{gathered} \]
Tip: Essa quantidade de rótulos basta para acertar cada nota a menos de metade de \(\varepsilon\), e então a hipótese de menor nota é no máximo \(\varepsilon\) pior que a melhor, a não ser num sorteio azarado.
Formal: Complexidade amostral PAC agnóstica de uma classe finita com perdas em \([0, 1]\), aprendida por ERM.

Os colchetes \(\lceil \cdot \rceil\) querem dizer “arredonde para cima”, e \(\ell\) pode ser qualquer nota de 0 a 1, inclusive a perda 0-1. A última cota é a primeira com \(\varepsilon/2\) no lugar: quatro vezes mais rótulos.

A prova é o caminho que você acabou de fazer, com uma regra que não se quebra: Hoeffding só é aplicado a linhas fixadas *antes* dos rótulos, a cada uma delas. Nunca à vencedora, porque os rótulos que julgam a vencedora são os mesmos que a escolheram.

::: fold A prova em seis passos
*Prova.* Fixe \(\varepsilon\), \(\delta\) e qualquer distribuição \(\mathcal D\) sobre \(Z\). Escreva \(\mathcal D^m(A)\) para a probabilidade de \(S \sim \mathcal D^m\) cair num conjunto \(A\) de sequências de treino. A gente quer \(\mathcal D^m(\{S : \forall h \in \mathcal H,\ |L_S(h) - L_{\mathcal D}(h)| \le \varepsilon\}) \ge 1 - \delta\), em que os dois-pontos se leem “tais que”. Ou seja, as sequências que *não* são representativas podem ter probabilidade de no máximo \(\delta\).

::: steps
As sequências ruins são uma união, um conjunto por linha: \(\{S : \exists h \in \mathcal H,\ |L_S(h) - L_{\mathcal D}(h)| > \varepsilon\} = \bigcup_{h \in \mathcal H} \{S : |L_S(h) - L_{\mathcal D}(h)| > \varepsilon\}\).
Why: uma semana é ruim exatamente quando é ruim para pelo menos uma linha (a segunda típica é ruim em \(\varepsilon = 0.1\) por causa de \(h_{18}\)). \(\bigcup\) junta tudo o que está em pelo menos um dos conjuntos.

A cota da união: \(\mathcal D^m(\text{ruim}) \le \sum_{h \in \mathcal H} \mathcal D^m\big(\{S : |L_S(h) - L_{\mathcal D}(h)| > \varepsilon\}\big)\).
Why: a classe é finita, e a cota da união não exige nada sobre o jeito como os eventos se sobrepõem.

Fixe uma \(h\) e faça \(\theta_i = \ell(h, z_i)\) (teta). Os \(\theta_i\) são i.i.d., cada um com média \(L_{\mathcal D}(h)\) e cada um em \([0,1]\), e a média deles é \(L_S(h)\).
Why: \(h\) é fixada antes da amostra, então cada \(\theta_i\) depende só de \(z_i\), e os \(z_i\) são i.i.d.

Então \(\mathcal D^m\big(\{S : |L_S(h) - L_{\mathcal D}(h)| > \varepsilon\}\big) \le 2 e^{-2 m \varepsilon^2}\).
Why: Hoeffding com \(a = 0\), \(b = 1\) e \(\mu = L_{\mathcal D}(h)\).

Somando, \(\mathcal D^m(\text{ruim}) \le 2 |\mathcal H| e^{-2 m \varepsilon^2}\), que é no máximo \(\delta\) quando \(m \ge \log(2|\mathcal H|/\delta)/(2\varepsilon^2)\).
Why: divida \(2|\mathcal H| e^{-2m\varepsilon^2} \le \delta\) por \(2|\mathcal H|\), tire o \(\log\) dos dois lados e divida por \(-2\varepsilon^2\), o que inverte a desigualdade.

A cota para aprender vem em seguida. \(\blacksquare\)
Why: aplique o corolário (convergência uniforme basta para aprender) com \(\varepsilon/2\).
:::

Por que não dava para aplicar Hoeffding direto à linha escolhida, com \(\theta_i = \ell(h_S, z_i)\)? Porque \(h_S\) foi escolhida olhando todos os \(z_1, \dots, z_m\). Esses números não são sorteios independentes com média \(L_{\mathcal D}(h_S)\). A prova cobre todas as linhas que poderiam ganhar, e assim nenhuma escolha escapa dela.

O passo 2 também perde alguma coisa. Aqui estão os dois lados no seu mundo, com 60 rótulos:

```python
import random
from fractions import Fraction
from math import exp

rng, m, weeks = random.Random(0), 60, 10_000
r = [Fraction(50 + j, 200) for j in range(30)]
per_row, any_row = [0] * 30, 0
for _ in range(weeks):
    k = [rng.binomialvariate(m, float(p)) for p in r]
    bad = [abs(x - m * p) > 6 for x, p in zip(k, r)]
    per_row = [c + b for c, b in zip(per_row, bad)]
    any_row += any(bad)
print(round(any_row / weeks, 3), round(sum(per_row) / weeks, 3))
print(round(30 * 2 * exp(-2 * m * 0.1**2), 2))
```

Ele imprime `0.952 2.792` e depois `18.07`. Alguma linha está ruim em 95% das semanas, as chances das trinta linhas somam 2,79, e o total de Hoeffding é 18. É tudo verdade, mas os dois últimos não servem para nada neste \(m\): a cota da união paga por sobreposições que nem olha, e Hoeffding paga por distribuições que nunca vê.
:::

## Conserte o bug

É segunda-feira de novo, e a chefe quer duas frases em toda nota de versão, e quer que sejam verdade: “em produção, esta hipótese vai sair no máximo \(\varepsilon\) pior do que o painel diz” e “ela é no máximo \(2\varepsilon\) pior que a melhor hipótese do painel”, cada uma com confiança \(1 - \delta\). A equipe fecha em \(\varepsilon = 0.05\) e \(\delta = 0.05\).

Rótulo é tempo de gente, então existe um orçamento, mas a fórmula você já tem. Antes de cada nota de versão sair, ache a menor quantidade de rótulos por semana que o teorema garante, depois rode algumas centenas de semanas e fique de olho na produção.

[[lab-act2]]

::: recap
- Uma linha fixada antes dos rótulos é não viesada. A linha escolhida por ser a menor não é: na média, ela mostra no máximo o melhor risco verdadeiro da classe e entrega pelo menos isso. É a maldição do vencedor.
- Uma amostra é \(\varepsilon\)-representativa quando *todas* as linhas estão a menos de \(\varepsilon\) da verdade. Aí o ERM coloca no ar uma linha no máximo \(\varepsilon\) pior do que ela diz e no máximo \(2\varepsilon\) pior que a melhor.
- Uma classe tem convergência uniforme quando, para o \(\varepsilon\) e o \(\delta\) que você pedir, rótulos suficientes, a mesma quantidade para qualquer distribuição, fazem isso acontecer com probabilidade de pelo menos \(1 - \delta\).
- Para uma classe finita e uma perda em \([0,1]\), \(\log(2|\mathcal H|/\delta)/(2\varepsilon^2)\) rótulos bastam, e quatro vezes isso para aprender a menos de \(\varepsilon\) do melhor. O tamanho da classe só entra pelo logaritmo.
:::

## E por que escolher?

O painel agora é honesto, mas você mal se sentou quando o Theo, da equipe de plataforma, se debruçou na sua mesa. “Trinta linhas. Depois 465. Depois 4.525. Por que você ainda escolhe? Põe no painel *todos* os jeitos possíveis de rotular mensagens. Viés nenhum!”

Você passou o painel do Theo pela fórmula nova. Com trinta features de sim ou não, existem \(2^{30}\) mensagens diferentes e, portanto, \(2^{2^{30}}\) jeitos de rotular todas. É uma classe enorme, mas é finita, então o seu teorema cobre. Para deixar todas essas linhas 0,05-representativas, o teorema pede cerca de 149 bilhões de rótulos e, para colocar no ar algo a menos de 0,05 do melhor, cerca de 600 bilhões.

“Viu?”, disse o Theo. “Funciona.” Funciona, claro, é só os usuários rotularem cada mensagem possível mais de quinhentas vezes, só que alguma hora eles vão querer ir para casa.

Caso encerrado? Ainda não.

O Theo nem piscou. “Isso é a sua prova que é desajeitada. Um aprendiz sem classe nenhuma dá conta com muito menos e-mail do que existem mensagens.” Será? Um teto alto demais não prova nada, nem para um lado nem para o outro. Então existe esse aprendiz, ou existe um motivo, mais fundo que qualquer cota, para ele não poder existir? É a próxima lição.

## Ainda com fôlego?

Nada daqui para baixo é necessário para o que vem depois, está aí para quando você quiser mais.

::: pencil
**Um.** Alguém da equipe propõe um atalho: “Pula a cota da união. O risco empírico da hipótese escolhida é uma média de \(m\) perdas em \([0,1]\), então Hoeffding sozinho dá \(\mathbb P[|L_S(h_S) - L_{\mathcal D}(h_S)| > \varepsilon] \le 2e^{-2m\varepsilon^2}\), por maior que seja o painel.” Qual das condições de Hoeffding não vale aí? Depois ache um ajuste do primeiro laboratório em que a promessa do atalho fica visivelmente furada.

:::: answer Confira
Hoeffding precisa de números i.i.d. com média fixada de antemão. Com \(\theta_i = \ell(h_S, z_i)\), a hipótese \(h_S\) depende de todos os exemplos ao mesmo tempo, então os \(\theta_i\) não são sorteios independentes de uma variável fixa, e a média deles não é \(L_{\mathcal D}(h_S)\).

No laboratório, pegue 465 linhas e 200 rótulos. O atalho promete que a linha escolhida erra o alvo por mais de 0,05 com probabilidade de no máximo \(2e^{-1} \approx 0.74\). O laboratório mostra o risco verdadeiro dela mais de 0,05 acima do número do painel em cerca de 97% das semanas.
::::
:::

::: pencil
**Dois.** (a) Monte um painel de duas hipóteses e uma sequência de treino 0,05-representativa em que o ERM possa colocar no ar uma que é exatamente 0,10 pior que a melhor. (b) Se o painel tem uma linha só, o que dizem o lema e o teorema? Existe maldição do vencedor?

:::: answer Confira
(a) Sejam \(L_{\mathcal D}(A) = 0.25\) e \(L_{\mathcal D}(B) = 0.35\), e pegue 20 exemplos em que cada uma erra 6 vezes. As duas mostram 0,30, fora por exatamente 0,05, então a sequência é 0,05-representativa, e o ERM pode desempatar a favor de \(B\): \(0.35 = 0.25 + 2 \times 0.05\). O fator 2 é mesmo alcançado.

(b) O ERM sempre devolve a única linha, então nada é selecionado e não há maldição. A segunda promessa é trivial, já que a linha é a melhor da classe dela, e a primeira é só a concentração da própria linha. O teorema pede \(\log(2/\delta)/(2\varepsilon^2)\) rótulos, que é o Hoeffding puro, sem cota da união.
::::
:::

::: pencil
**Três.** O painel tem 4.525 linhas e agora a equipe quer \(\delta = 0.01\). Quantos rótulos o tornam 0,05-representativo? Quantos o teorema pede para colocar no ar algo a menos de 0,05 do melhor? E com 9.050 linhas, quantos a mais o primeiro número precisaria?

:::: answer Confira
\(\lceil \log(2 \cdot 4525/0.01)/(2 \cdot 0.05^2) \rceil = 2{,}744\). Para ficar a menos de 0,05 do melhor, use 0,025 no lugar de 0,05: 10.973. Dobrando as linhas, dá 2.882, ou seja, 138 a mais: é só \(\log 2/(2 \cdot 0.05^2) \approx 138.6\), a menos do arredondamento.
::::
:::

::: fold A conta de três painéis, e a promessa posta à prova
Três painéis: as 30 hipóteses de uma feature, as 465 que usam uma ou duas das trinta features e as 4.525 que usam até três. No primeiro, \(\log 1200 / 0.005 = 1418.02\), arredondado para 1.419, e aí o teto para uma semana ruim é \(60\,e^{-7.095} \approx 0.0498\). Dobrar um painel só acrescenta \(\log 2/(2\varepsilon^2)\) rótulos.

O primeiro número de cada linha é a contagem da convergência uniforme para \(\varepsilon = \delta = 0.05\), o segundo é a do PAC agnóstico, que pede \(\varepsilon/2\).

```python
from math import ceil, log

def m_uc(size, eps, delta):
    return ceil(log(2 * size / delta) / (2 * eps**2))

for size in (30, 465, 4525):
    print(size, m_uc(size, 0.05, 0.05), m_uc(size, 0.025, 0.05))
```

Ele imprime `30 1419 5673`, `465 1967 7865` e `4525 2422 9686`. Quinze vezes mais linhas custam 1,4 vez mais rótulos, e 150 vezes mais linhas custam 1,7 vez mais.

A promessa se cumpre? Dê ao painel de 30 linhas 1.419 rótulos por semana durante 10.000 semanas e conte com que frequência alguma linha erra o alvo por mais de 0,05, e com que frequência a linha escolhida é mais de \(2\varepsilon = 0.1\) pior que a melhor.

```python
import random

rng, m, weeks, eps = random.Random(0), 1419, 10_000, 0.05
r = [0.25 + 0.005 * j for j in range(30)]
off = worse = 0
for _ in range(weeks):
    L_S = [rng.binomialvariate(m, p) / m for p in r]
    h_S = min(range(30), key=lambda j: (L_S[j], rng.random()))
    off += max(abs(a - b) for a, b in zip(L_S, r)) > eps
    worse += r[h_S] > min(r) + 2 * eps
print(off / weeks, worse / weeks)
```

Ele imprime `0.0019 0.0`. O teorema admitia 5% de semanas não representativas, e no seu mundo foram só 0,19%. A cota é segura, mas também é generosa, porque Hoeffding tem que valer para qualquer distribuição, então cobra de cada linha muito mais do que este mundo cobra. Neste mundo, cerca de 900 rótulos teriam bastado. E o teorema não tem como saber disso, porque não enxerga \(\mathcal D\).
:::

::: fold Infinitos cortes: o truque da discretização
O teorema precisa de uma classe finita. Suponha que uma mensagem seja resumida a um único número real \(x\), os pontos de exclamação por palavra, que os rótulos sejam \(\pm 1\) e que as hipóteses de **limiar** sejam \(h_\theta(x) = \operatorname{sign}(x - \theta)\): quem grita mais que o corte \(\theta\) é \(+1\) (spam), quem grita menos é \(-1\). Com \(\theta = 0.5\), uma mensagem com 0,62 leva \(+1\). Uma hipótese para cada \(\theta\) real: são infinitas, então \(\log |\mathcal H|\) é infinito.

Só que o computador guarda \(\theta\) num float de 64 bits, e existem no máximo \(2^{64}\) deles. Em geral, uma classe descrita por \(d\) números é, na prática, uma classe de no máximo \(2^{64d}\) hipóteses. Esse é o **truque da discretização**: coloque \(2^{64d}\) na cota PAC agnóstica.

::: formula
\[ \part{log}{\frac{2 \log(2 \cdot \part{size}{2^{64d}}/\delta)}{\varepsilon^2}} \le \part{clean}{\frac{128\,d + 2\log(2/\delta)}{\varepsilon^2}} \]

```python
from math import log

d, eps, delta = 1, 0.1, 0.05
<<size|size = 2 ** (64 * d)>>
<<log|a = 2 * log(2 * size / delta) / eps**2>>
<<clean|b = (128*d + 2*log(2/delta)) / eps**2>>
print(round(a), round(b))
```

```text
9610 13538
```

- size: Quantos ajustes diferentes \(d\) números de 64 bits podem ter. Entra no lugar de \(|\mathcal H|\).
  Here: um limiar, portanto \(2^{64}\).
- log: A cota PAC agnóstica com esse tamanho.
  Here: cerca de 9.610 rótulos.
- clean: \(\log(2^{64d}) = 64d \log 2\), e \(\log 2 < 1\), o que deixa um número mais arrumado e um pouco maior.
  Here: cerca de 13.538.
- all: Uma classe descrita por \(d\) números de ponto flutuante precisa de no máximo \((128d + 2\log(2/\delta))/\varepsilon^2\) rótulos, um custo que cresce só linearmente em \(d\).
  Here: um limiar, \(\varepsilon = 0.1\), \(\delta = 0.05\).
:::

Agora a parte constrangedora. Leve o mesmo filtro para uma máquina de 32 bits e ele só “precisaria” de cerca de metade dos rótulos, sem que nada tenha mudado no e-mail. Então tome o número como uma estimativa grosseira do tamanho da classe. Mais adiante chega uma medida melhor, que não liga para bits.

[[diagram:discretization]]
:::

::: fold O painel em código, com os custos
A linha nova é a primeira: a quantidade de rótulos é calculada a partir da promessa, antes de chegar qualquer dado.

```
ShipFromDashboard(H, ε, δ):
  m ← ⌈ log(2|H|/δ) / (2ε²) ⌉
  S ← m exemplos rotulados novos z_1, ..., z_m
  para cada h em H:
    painel[h] ← (1/m) · Σ_{i=1..m} ℓ(h, z_i)
  h_S ← uma h com o menor painel[h]
  devolve h_S, com as promessas
    L_D(h_S) ≤ painel[h_S] + ε
    L_D(h_S) ≤ min_{h ∈ H} L_D(h) + 2ε
    cada uma vale com probabilidade de pelo menos 1 − δ
```

**Tempo.** Preencher o painel leva \(m |\mathcal H|\) avaliações da perda. Se uma custa \(c\), isso é \(O(m |\mathcal H| c)\), que dá \(O\big(|\mathcal H| \log(|\mathcal H|/\delta)\, c / \varepsilon^2\big)\). Os rótulos crescem como \(\log |\mathcal H|\), mas a computação cresce como \(|\mathcal H|\): 30 linhas com 1.419 rótulos são 42.570 avaliações, e 4.525 linhas com 2.422 são 10.959.550. Classes grandes saem baratas em rótulos e caras em computação, e mais adiante essa distância ganha uma lição só para ela.

**Espaço.** \(O(m)\) para os exemplos e \(O(|\mathcal H|)\) para o painel. Se você só precisa da vencedora, percorra \(\mathcal H\) guardando a melhor até ali, e o painel encolhe para \(O(1)\). A equipe guarda todas as linhas porque gosta de olhar a do topo, e foi assim que a maldição do vencedor pegou todo mundo.
:::

::: fold Mão na massa
Os dados de partida são os da sala de correio com ruído da lição 3: quatro features FLUN, todas as mensagens igualmente prováveis, e uma mensagem é spam com probabilidade 0,9 quando diz “FREE”, 0,7 para as duas newsletters 0110 e 0111, e 0,1 nos outros casos. Os doze exemplos são os da lição 3. Escreva as seis funções. `true_risk` tira a média, nas 16 mensagens, da chance de \(h\) errar ali: \(\eta(x)\) quando \(h\) diz ok, \(1 - \eta(x)\) quando diz spam. `erm` devolve o índice de uma hipótese com o menor risco empírico, e `draw` devolve \(m\) exemplos i.i.d. da sala de correio com ruído.

```python
import itertools
import random

S = [("1101", 1), ("0000", 0), ("0110", 1), ("1010", 1),
     ("0011", 0), ("0110", 0), ("1100", 0), ("0101", 0),
     ("1111", 1), ("0001", 0), ("0111", 1), ("1000", 1)]
X = ["".join(b) for b in itertools.product("01", repeat=4)]
H = [lambda x, j=j: int(x[j]) for j in range(4)]

def eta(x):
    if x[0] == "1":
        return 0.9
    return 0.7 if x in ("0110", "0111") else 0.1

def empirical_risk(h, S): ...
def true_risk(h): ...
def erm(H, S): ...
def is_representative(H, S, eps): ...
def m_uc(size, eps, delta): ...
def draw(m, rng): ...

if __name__ == "__main__":
    true = [round(true_risk(h), 3) for h in H]
    assert true == [0.175, 0.425, 0.425, 0.5]
    seen = [round(empirical_risk(h, S), 4) for h in H]
    assert seen == [0.25, 0.4167, 0.3333, 0.5]
    assert erm(H, S) == 0
    assert is_representative(H, S, 0.1)
    assert not is_representative(H, S, 0.09)
    assert m_uc(4, 0.1, 0.05) == 254
    assert m_uc(30, 0.05, 0.05) == 1419
```

Depois, três perguntas. Qual linha faz os doze exemplos serem 0,1-representativos, mas não 0,09-representativos, e qual é a sorte dela? Em 2.000 sequências de treino de 254 exemplos, que fração não é 0,1-representativa (o teorema promete no máximo 5%, então chute antes)? E você consegue reproduzir a tabela da linha sortuda para o mundo de 30 linhas: simular uma semana, ordenar e imprimir a sorte das linhas do topo?
:::

::: fold Uma solução, e as três respostas
Cole isto no lugar das seis funções vazias.

```python
import random
from math import ceil, log

def empirical_risk(h, S):
    return sum(h(x) != y for x, y in S) / len(S)

def true_risk(h):
    return sum(eta(x) if h(x) == 0 else 1 - eta(x)
               for x in X) / 16

def erm(H, S):
    return min(range(len(H)),
               key=lambda j: empirical_risk(H[j], S))

def is_representative(H, S, eps):
    return all(abs(empirical_risk(h, S) - true_risk(h)) <= eps
               for h in H)

def m_uc(size, eps, delta):
    return ceil(log(2 * size / delta) / (2 * eps**2))

def draw(m, rng):
    xs = (rng.choice(X) for _ in range(m))
    return [(x, int(rng.random() < eta(x))) for x in xs]
```

A linha é \(h_U\): ela mostra 0,3333 contra um risco verdadeiro de 0,425, uma sorte de −0,092. Com `random.Random(0)`, 0,65% das 2.000 sequências não são 0,1-representativas, bem dentro dos 5%. Para a última, sorteie a contagem de cada linha com `rng.binomialvariate(60, r)` e ordene pela contagem: as linhas do topo quase sempre têm sorte negativa.
:::

::: fold Onde o pessoal escorrega, e de onde vem o nome
**“Toda linha é não viesada, então a linha vencedora também é.”** Não ser viesada é coisa de uma linha fixada antes dos dados. A vencedora é escolhida pelos dados.

**“Mais hipóteses só podem ajudar.”** Mais opções são também mais chances de uma linha sortuda. Com 60 rótulos, passar de 30 linhas para 465 arrasta o risco empírico da vencedora de cerca de 0,18 para cerca de 0,13, enquanto o risco verdadeiro dela fica perto de 0,27. O remédio custa rótulos, mas só através de \(\log |\mathcal H|\).

**“O teorema diz que eu preciso de tudo isso.”** O teorema diz que essa quantidade *basta*, para qualquer distribuição. É um tamanho de amostra suficiente, não necessário. No seu mundo, cerca de 900 rótulos já mantêm as semanas ruins do painel de 30 linhas abaixo de 5%. Você usa o teorema porque não enxerga \(\mathcal D\), e não porque a cota dele seja justa.

**“Convergência uniforme é só a lei dos grandes números.”** Aquela lei fala de uma média só, no limite. Aqui se fala de todas as médias da classe ao mesmo tempo, num \(m\) finito, com um número junto.

**De onde vem.** A matemática conheceu essa ideia muito antes do spam. Nos anos 1930, Valery Glivenko e Francesco Cantelli provaram o primeiro caso de muitas médias sossegando juntas, e classes assim são chamadas de Glivenko-Cantelli em homenagem aos dois. Mais tarde, Vapnik fez disso uma ferramenta para o aprendizado. É o único caminho para aprender? Para rótulos de sim ou não, acaba sendo, como a gente vai ver mais adiante. Em outros problemas de aprendizado, às vezes dá para aprender sem convergência uniforme.
:::
