# The Brazilian Portuguese edition

One source for figures, labs, programs, and numbers. Words are written by hand in `pt/`; everything else there is generated. English lessons and their authors are not touched by any of it.

The voice is that of the STM32 course: `book-pt/STYLE.md` in that repository (in short: rewrite, don't translate; "você"; Brazilian terms; keep in English what engineers say in English).

```mermaid
flowchart LR
  EN[NN-slug: prose, figures, labs, numbers] --> L[_kit/localize.py]
  W[pt/NN-slug: 1-prose.md, terms.yml, strings.json] --> L
  U[pt/ui.json, pt/terms.yml, pt/leads.json] --> L
  L --> OUT[pt/NN-slug/3-page/3-page.html and 1-prose.html]
  L --> IDX[pt/index.html, credits, search]
```

## Translating a lesson

```sh
python3 _kit/localize.py --start NN-slug
```

Then, in `pt/NN-slug/`:

1. **`1-prose.md`**: translate in place. Keep the same headings, blocks, `[[slots]]`, formulas, `\part` names, step names and code. Comments in code may be translated; printed words stay. `Why:`, `Here:` and `:::` lines keep their English keywords (the page shows them in Portuguese), and so does the word after `:::`.
2. **`terms.yml`**: the Portuguese word is the entry's name, its forms go in `also`, and `tip` and `formal` are rewritten. `symbol:` and `tex:` entries keep those keys. A word in bold in the prose marks where it is defined, as in English.
3. **`strings.json`**: every string of the shell, the labs, the figures and `build.py`, as `"file|English": "Português"`. `null` means leave it as it is (code, a name). An empty string means not done yet. In `build.py`, `from` and `through` quote the Portuguese prose. `${0}` and the like stay.

```sh
python3 _kit/localize.py NN-slug
node _kit/check_look.mjs pt/NN-slug
node _kit/lab_states.mjs pt/NN-slug
python3 _kit/localize.py --index
```

A build stops on a missing or unused string, or when the prose no longer has the same skeleton as the English one. Portuguese is longer: figure text is the first thing to overflow. To give it room, change the figure so that both languages fit.

## Strings that are also values

A word can be a value the code compares in one place and text on the screen in another (`none`). A bare key with `null` keeps every place in English, except the ones named by number. A compared place is changed only by its own numbered key; once the word is translated anywhere, `--check` asks what to do with it, because it may be comparing the word the screen shows.

```sh
python3 _kit/localize.py --where NN-slug none
```

```json
"lab.js|none": null,
"lab.js|none#4": "nenhum"
```

When the tool cannot tell which it is (the word is also an id, a button value or a compared value) and you gave a translation, `--check` asks for the numbered key instead of guessing.

## Numbers and formulas

Write numbers in the Brazilian way in prose, terms and strings. Leave the numbers inside formulas as in English: the build turns `0.25` into `0{,}25` and `65{,}536` into `65{.}536`. Words inside `\text{...}` are translated in place in `pt/NN-slug/1-prose.md`; if a `tex:` key in `terms.yml` holds that formula, change it the same way.

Labs and figures keep English number code. `_kit/numbers.js`, only on Portuguese pages, rewrites what is displayed inside them, canvas included; it leaves code panels, program output, the runner, input values and drawing coordinates alone. The build marks the numbers you write in `strings.json` with an invisible joiner (U+2060), so `5,667` and `1.234` stay as you wrote them, and everything without the mark is a number computed by the lab, in English form. Write numbers in `strings.json` in the Brazilian way, always.

A titled answer keeps its title as written: `::: answer Check your answer` needs the Portuguese title there, or no title (`:::: answer`) to get the kit's own "Confira".

## When the English changes

```sh
python3 _kit/localize.py --check
```

It lists, for every translated lesson, strings that are new or gone, differences in the skeleton, and whether `1-prose.md` or `terms.yml` changed since the last stamp. Carry the change over, run `--strings NN-slug` to add new empty strings, and record the state with `--stamp NN-slug`.

## What is where

| File | Holds |
|---|---|
| `pt/ui.json` | Everything the kit writes: home, credits, frame, block labels, buttons, messages |
| `pt/terms.yml` | Terms of the whole course |
| `pt/leads.json` | `{"1": "question under the title in the lists"}` for translated lessons |
| `pt/NN-slug/source.json` | Which English text the translation was made from |

A lesson counts as translated once its `3-page.html` is built. Until then it appears in the Portuguese lists with "(em inglês)" and links to the English page. Sections and folds keep their English anchors, so links work in both editions. Once a Portuguese page exists, the English page gets the language switch and `hreflang` at its next build. The teacher's sheet is not translated.

Build generated sources are ignored by git. Commit `1-prose.md`, `terms.yml`, `strings.json`, `source.json`, and the built `3-page.html`, `lesson.css`, `tokens.css`, `1-prose.html`.

## Vocabulário

Decided in lesson 1. It holds for every lesson. Fica em inglês o que se fala em inglês no trabalho; traduz-se o que os cursos brasileiros já traduzem. O outro nome aparece uma vez, em itálico, quando ajuda a procurar.

| English | Português | Por quê (e o que a literatura usa) |
|---|---|---|
| junk / keep | spam / ok | É como se fala de filtro; “lixo / fica” soa traduzido. Curtos o bastante para as figuras |
| mail | e-mail, mensagem; “filtro de spam”, “caixa de entrada” | “Correio” lembra carta e Correios |
| the mail room | a sala de correio | Só como nome do lugar e do curso |
| feature | feature (a feature) | O que se diz na área; literatura: atributo, característica |
| label, labelled | rótulo, rotular | Usual na literatura e na conversa |
| true labelling \(f\) | a regra verdadeira | Literatura: função rotuladora. Só quando existe uma \(f\): ver abaixo |
| domain set | domínio | Literatura: conjunto domínio, espaço de instâncias |
| example | exemplo | Literatura: exemplo, amostra, instância |
| training sequence / set | sequência de treino | “Conjunto de treino(amento)” é o usual e é citado; aqui ordem e repetição contam |
| sample (the set S) | amostra | Literatura: amostra |
| hypothesis, hypothesis class | hipótese, classe de hipóteses | Termos consagrados |
| predictor, classifier | preditor, classificador | Termos consagrados |
| learner | aprendiz (*learner* uma vez) | Usado em textos de teoria. Na primeira vez de cada lição, diga o que é: o programa que aprende com os exemplos |
| memorizer | memorizador | Claro; “decorar” fica para a explicação |
| empirical risk | risco empírico | Consagrado; também erro de treino |
| true risk | risco verdadeiro | Literatura: risco verdadeiro, risco real, erro de generalização |
| ERM | minimização do risco empírico (ERM) | Consagrado; a sigla fica em inglês |
| consistent | consistente | Consagrado |
| inductive bias, bias | viés indutivo, viés | Consagrado |
| overfitting | overfitting | O que se diz; “sobreajuste” é raro |
| generalization | generalização | Consagrado |
| i.i.d. | i.i.d. (independentes e identicamente distribuídas) | Igual na literatura |
| union bound | cota da união (*union bound*) | Usado em cursos de matemática; livros: desigualdade de Boole |
| bound, upper bound | cota, cota superior; “teto” na conversa | Matemática brasileira: cota, limitante |
| draw, at random | sortear, ao acaso | Como se fala; literatura: amostrar |
| impostor | impostor | Personagem do curso |
| No-Free-Lunch theorem | teorema No-Free-Lunch (“não existe almoço grátis”) | O nome é buscado em inglês |
| bait shyness | aversão à isca (*bait shyness*) | Psicologia: aversão condicionada ao sabor |
| supervised / unsupervised | supervisionado / não supervisionado | Consagrados. Só onde não cabe (célula de figura no celular): “não superv.” |
| reinforcement learning | aprendizado por reforço | Consagrado |
| online / batch | online / em lote (*batch*) | Como se fala |
| clustering | clustering | O que se diz; literatura: agrupamento |
| anomaly detection | detecção de anomalias | Consagrado |
| distribution-free | vale para qualquer distribuição (*distribution-free*) | Literatura: livre de distribuição, que soa traduzido |
| label budget | orçamento (de rótulos) | Também nas figuras e nos controles; não alterne com “limite” |
| spammers, bug, assert | spammers, bug, assert | Como se fala |
| uniform convergence | convergência uniforme | Consagrado |
| ε-representative sample | amostra (ou sequência) ε-representativa | Segue a literatura; feminino como “amostra” |
| winner's curse | maldição do vencedor (*winner’s curse*) | Termo da economia já usado em português |
| luck (of a row) | sorte | Sorte negativa = a linha parece melhor do que é; avise do sinal na primeira vez |
| dashboard, row | painel (*dashboard* uma vez), linha | Curto nas figuras e usual no trabalho |
| unbiased | não viesado (*unbiased*) | Estatística brasileira; diga que não é o viés indutivo |
| expectation | esperança | Consagrado em probabilidade; “média” na conversa |
| loss, loss function, 0-1 loss | perda, função de perda, perda 0-1 | Consagrados |
| sample complexity | complexidade amostral | Consagrado |
| accuracy parameter | parâmetro de acurácia | Literatura: acurácia, precisão |
| agnostic PAC learnable | PAC aprendível agnosticamente (*agnostic PAC learnable*) | Literatura: aprendizado PAC agnóstico |
| threshold | limiar; “corte” na conversa | Consagrado |
| random variable, variance | variável aleatória, variância | Consagrados |
| measure concentration | concentração de medida | Consagrado |
| release note | nota de versão | Como na lição 1 |
| realizability, assumption | realizabilidade; “premissa de realizabilidade” | “Hipótese” é a regra \(h\); para assumption use “premissa”, mesmo que os livros digam hipótese |
| bad hypothesis, misleading sample | hipótese ruim, sequência enganosa | “Enganosa” diz o que ela faz |
| finite-class guarantee | garantia da classe finita | Nome do resultado no curso |
| conjunctions of literals | conjunções de literais | Lógica: consagrado |
| confidence parameter | parâmetro de confiança | Consagrado |
| PAC learnable | PAC aprendível | Literatura: PAC-aprendível, PAC learnable; sem hífen, como na linha agnóstica |
| joint, marginal, conditional | distribuição conjunta, distribuição marginal, probabilidade condicional | Consagrados |
| Bayes optimal predictor, Bayes risk | preditor ótimo de Bayes, risco de Bayes | Consagrados |
| square loss | perda quadrática | Consagrado |
| multiclass, regression, target set | multiclasse, regressão, conjunto alvo | Consagrados |
| proper / representation-independent learning | aprendizado próprio / independente de representação | Literatura: aprendizado próprio e impróprio |
| VC dimension | dimensão VC | Consagrado |
| learning task, target | tarefa de aprendizado, alvo (função \(f\)) | Literatura: tarefa, função alvo |
| expected true risk | risco verdadeiro esperado | Consagrado (risco esperado) |
| universal learner, universal filter | aprendiz universal, filtro universal | Nomes da história |
| twin (of a target) | gêmeo | Personagem da prova; feminino (“gêmea”) quando é uma hipótese, como na lição 1 |
| catch rate | taxa de flagra | Termo do curso; fica na linha do “pegar no erro” |
| approximation error, estimation error | erro de aproximação, erro de estimação | Consagrados |
| bias-complexity tradeoff | tradeoff viés-complexidade | “Tradeoff” é o que se diz; na prosa, “troca” |
| underfitting | underfitting | Como overfitting |
| rung (ladder of classes) | degrau (escada de classes) | Imagem da lição 5 |
| cell (of a table), table learner | célula, aprendiz de tabela | Consagrado / nome do curso |
| Bayes risk | risco de Bayes | Consagrado |
| shatter, shattered | fragmentar (*shatter* uma vez), fragmentado, fragmentação | Usado na literatura brasileira (Pestov, *Elementos da teoria de aprendizagem de máquina supervisionada*); “estilhaçar” quase não aparece |
| labelling (of a set), restriction | rotulagem, restrição | Um rótulo para cada ponto; “restrição” é a matemática de sempre (restringir as funções ao conjunto) |
| spam score | score de spam | “Score” é o que se diz no trabalho (score de crédito) |
| interval, union of intervals, tightest interval | intervalo, união de intervalos, intervalo mais justo | “Justo” como roupa: sem folga |
| indicator | indicadora (função indicadora) | Probabilidade em português |
| certificate, certified | certificado, com certificado | A história do revisor depende da palavra |
| fundamental theorem of statistical learning | teorema fundamental do aprendizado estatístico | Consagrado |
| gap (added to the empirical risk) | folga | “Certificado = risco empírico + folga”; “margem” fica para o SVM |
| structural risk minimization (SRM) | minimização do risco estrutural (SRM) | Consagrado; a sigla fica em inglês |
| decision list | lista de decisão | Consagrado |
| nonuniform learning, nonuniformly learnable | aprendizado não uniforme, aprendível não uniformemente | Literatura em português usa assim |
| description language, description length, MDL | linguagem de descrição, comprimento de descrição, comprimento mínimo de descrição (MDL) | “Princípio do comprimento mínimo de descrição” é o usual |
| prefix-free, codeword, Kraft inequality | livre de prefixo, palavra de código, desigualdade de Kraft | Teoria da informação: consagrados |
| Occam’s razor | navalha de Occam | Consagrado |
| weight function, share (of δ) | função de pesos, fatia | “Fatia do orçamento” é como se fala |
| consistency (of a learning rule), universally consistent | consistência, universalmente consistente | Estatística: consagrado. Não confundir com a hipótese consistente |
| missing mass | massa não vista (*missing mass*) | Diz o que é; literatura quase só usa o inglês |
| help desk | suporte (*help desk* uma vez) | Como se chama o time |
| growth function | função de crescimento (*growth function*) | Consagrado |
| Sauer’s lemma | lema de Sauer | Consagrado |
| ghost sample | amostra fantasma | O que se diz em aula; o nome é a piada |
| careless click | clique distraído | Personagem da lição 6b |
| tail (of a labelling), partner | cauda, par (a regra gêmea) | Da prova de Sauer |
| competitive (with a rule) | à altura (de uma regra) | “Competitivo” é calque aqui |
| size (of a decision list), countable union | tamanho, união enumerável | Matemática brasileira: enumerável |
| the bar (the reviewer’s) | o sarrafo | Como se fala no trabalho |
| miss (prediction minus truth) | desvio | Palavra simples, com sinal; a literatura diz resíduo |
| absolute loss, least squares, normal equations | perda absoluta, mínimos quadrados, equações normais | Consagrados |
| halfspace, inner product, affine function | semiespaço, produto interno, função afim | Matemática brasileira |
| bias term | termo de viés | O que se diz em ML (*bias*); avise que não é o viés indutivo |
| pseudo-inverse, eigenvector, null space, range | pseudoinversa, autovetor, núcleo, imagem | Álgebra linear no Brasil |
| logistic loss, maximum likelihood, gradient descent, convex | perda logística, máxima verossimilhança, gradiente descendente, convexa | Consagrados |
| decision stump | stump (*decision stump* na primeira vez, “toco” uma vez) | É o que se diz; “toco de decisão” é raro |
| weak learner, strong learning, edge (γ) | aprendiz fraco, aprendizado forte, vantagem | Literatura: aprendiz fraco; “vantagem” sobre a moeda |
| weighted risk, vote, weight (of a message), penalty | risco ponderado, voto, peso, multa | Consagrados; “multa” é a palavra viva para a penalidade |
| base class, piecewise constant, integral image | classe base, constante por partes, imagem integral | Consagrados |
| fresh mail, certified risk | mensagens novas, risco certificado | “Novas” é o que se diz; o certificado segue a linha de certificate |
| runtime, computational complexity | tempo de execução, complexidade computacional | Consagrados |
| exhaustive search, lazy learner | busca exaustiva, aprendiz preguiçoso | Consagrados (lazy learning) |
| AND, OR (of rules) | AND, OR; “e”, “ou” nas dicas | Quem programa fala AND e OR |
| term, clause, DNF, CNF, 3-term DNF | termo, cláusula, forma normal disjuntiva e conjuntiva, 3-term DNF | A sigla composta se procura em inglês |
| crossing out literals | riscar literais | É o gesto; o título da seção é “Vá riscando” |
| NP-hard, decision problem | NP-difícil, problema de decisão | Consagrados |
| tightest box, subset search | caixa mais justa, busca por subconjuntos | Como o intervalo mais justo |
| one-way function, trapdoor function | função de mão única, função com alçapão (*trapdoor*) | Criptografia em português |
| halfspace | semiespaço | Consagrado |
| operations team, security team, facilities | o pessoal de operações, de segurança, *facilities* | Como se fala na empresa |
| gap (training vs. true risk) | diferença | “Buraco” e “distância” soam a figura; “folga” é só o termo somado ao risco empírico |
| halfspace, hyperplane | semiespaço, hiperplano | Consagrados |
| weight, weight vector, bias term | peso, vetor de pesos, termo de viés (*bias*) | Na primeira vez, avise que não é o viés indutivo |
| inner product | produto interno (ou escalar) | Matemática brasileira |
| score, signed score | score, score com sinal | Como o score de spam |
| word count, single-feature rule | contagem de palavras, regra de uma feature só | Dizem o que são |
| separable, margin, radius | separável, margem, raio | Consagrados |
| update (of weights), mistake bound | atualização, cota de erros | Consagrado / “cota” do curso |
| linear program, solver | programa linear, solver | “Solver” é o que se diz |
| decision stump, boosting | decision stump (explicado na primeira vez), boosting | O que se diz no trabalho |
| model selection, validation set, test set, hold-out | seleção de modelos, conjunto de validação, conjunto de teste, conjunto separado (*hold-out*) | Consagrados |
| margin (distance from the measured number to the truth) | folga | A mesma da linha “gap”; “margem” fica para o SVM |
| cross validation, fold, leave-one-out, learning curves | validação cruzada, fold, leave-one-out, curvas de aprendizado | Consagrados; fold e leave-one-out como se fala |
| convex, chord, epigraph, local/global minimum | convexo, corda, epígrafo, mínimo local/global | Consagrados |
| hinge, logistic, sigmoid loss, softplus | perda hinge, logística, sigmoide, softplus | Como se fala |
| smooth, smoothness, Lipschitz | suave (β-suave), suavidade, Lipschitz | Literatura de otimização |
| tangent inequality, certificate, quadratic upper bound, self-bounded | desigualdade da tangente, certificado, cota superior quadrática, autolimitada | Consagrados / nome do curso |
| signed score | score com sinal | “Score” como na linha do spam score |
| walker, operations | caminhante, pessoal de operações | Personagens da lição 12a |

Números: ver “Numbers and formulas”. Na primeira vez que aparece código Python, avise que ele usa ponto no lugar da vírgula. Em títulos, menus e texto corrido, “para”; “pra” só nas conversas entre personagens.

**Quando o rótulo depende da sorte.** Se a distribuição \(\mathcal D\) é sobre pares \((x, y)\), não existe regra verdadeira, e a mesma mensagem pode sair com rótulos diferentes. Não escreva “a regra verdadeira”: diga “o rótulo que saiu no sorteio”, “a chance de essa mensagem ser spam” para \(\mathbb P[y = 1 \mid x]\) e, para a melhor regra possível, “o preditor de Bayes”.

## Frase corrida, como na fala

O dono do curso reescreveu a abertura da página inicial à mão. É o modelo para todos os textos:

| Antes | Como ele escreveu |
|---|---|
| O filtro de spam agora é seu. Ele acerta todas as mensagens que o pessoal rotulou, e nas mensagens novas daria na mesma jogar uma moeda. | O filtro de spam agora é seu, ele acerta todas as mensagens que o pessoal rotulou, mas para as mensagens novas ainda é o mesmo que jogar uma moeda. |

O que mudou, e vale em toda parte:

1. **Um pensamento, uma frase.** Não pique em frases curtas o que a gente fala de uma vez. Junte com vírgula, "e", "mas", "porque", "então", "só que".
2. **O contraste leva "mas"** (ou "só que"), não "e".
3. **Ordem da fala.** Sujeito, verbo, resto. Nada de inverter para dar efeito, nem de "daria", "seria" quando a coisa acontece mesmo.
4. **Palavra simples no lugar da expressão de efeito.** "É o mesmo que jogar uma moeda", e não "daria na mesma jogar uma moeda".
5. **Pergunta seguida de resposta de uma palavra** ("Vergonha? Muita.") é ritmo do inglês. Uma ou outra passa; em série, vire frase.

6. **O que já aconteceu vai no passado.** O inglês conta no presente ("a bug that users notice"); a gente diz "começa num bug que os usuários **perceberam**" (também corrigido por ele).
7. **"Ele", "ela", "isso" só quando não há dúvida de quem é.** Em "Você discute com ele", ninguém sabe se é o bug, o filtro ou o usuário (apontado por ele). Repita o nome: "a causa do bug", "conserta o filtro". E verbo sem objeto ("prova e depois conserta") pede o objeto. Também não exagere: se o assunto da frase continua o mesmo, "ele" está claro, e repetir o nome três vezes seguidas soa a contrato.

Fica curta a frase que é a piada, a virada ou o aviso, e ficam separados os passos de uma prova e as condições de um teorema. Frase corrida não é frase comprida: se precisar de fôlego para ler em voz alta, divida.

## Decalques que já pegamos

| Evite | Diga |
|---|---|
| a pergunta que entrega o jogo | a pergunta que mata a charada |
| arraste para cima (num controle horizontal) | vá aumentando |
| passa longe de ser por pouco | com folga |
| uma jogada para um suspeito, não de seis para três | frase inteira: quem, quantas vezes, com que chance |
| devolve nada, risco nenhum | não devolve hipótese, sem medida |
| a moeda era a nota dele | no que ele nunca tinha visto, tirou a nota de uma moeda |
| lentos, rápidos (sem dizer em quê) | os que demoram a cair, os que caem depressa |
| lives in, moram num cantinho | fica |
| sirva, alimente o aprendiz com exemplos | dê a ele os exemplos |
| guarde no bolso | guarde essa charada |
| grande demais para pensar nele | grande demais para caber na cabeça |
| vai se chamar X | a gente vai chamar de X |
| quem veio quando | a ordem de chegada |
| tenho uma confissão | vou confessar uma coisa |
| só pode contar a mais | no máximo você conta demais, nunca de menos |
| morrem exponencialmente depressa | somem em ritmo exponencial |
| a hipótese que voltou (returned) | a que ele devolveu |
| vizinhos movimentados | vizinhos agitados |
| pode arquivar lá | pode colocar nessa gaveta |
| vira uma balança | é uma troca: ganha de um lado, perde do outro |
| um erro com que você consiga viver | o erro que você topa aceitar |
| você aceita perdoar | você tolera |
| dois botões (de ajuste) | dois ajustes |
| a no máximo ε da melhor; a até 10% | no máximo ε acima da melhor; gaste no máximo 10% a mais |
| orçamento mais barato | menor orçamento |
| Construa você | Mão na massa |
| dava na mesma jogar uma moeda | dava na mesma **que** jogar uma moeda |
| fato chato; não há esperteza que | vou contar uma chata; não tem truque que |
| solte a ideia em cima de todas | deixe a ideia escolher entre todas |
| ponha um preço em | veja quanto custa; dê um preço ao |
| fazer cara de satisfação | comemorar |
| teste (a condição de uma definição) | exigência, condição |
| “certo”, “correto” alternados em PAC | sempre “provavelmente aproximadamente correto” |
| “bate com” ao lado de “consistente” | consistente (e diga uma vez o que é) |
| aspas na resposta de “Onde o pessoal escorrega” | comece a resposta com “Não:” |
| leva hipóteses consistentes em consistentes | aplicada a uma consistente, dá outra consistente |
| é a própria inversa | desfaz o que ela mesma fez (e o termo depois, se preciso) |
| trabalha duas vezes (works twice) | vale em dobro |
| um teto de 0,60 sobre uma verdade de 0,09 | prometer no máximo 0,60 quando o valor real é 0,09 |
| esse formato vai pagar (pays for) | é por cair desse jeito que ele dá conta |
| o trecho mais íngreme | o trecho mais puxado |
| o quanto ele erra o alvo, até onde se desgarra | até onde foge da verdade |
| o teorema não assina a sua nota | o teorema não assina embaixo dessa nota de versão |
| você sou eu | você é igualzinha a mim |
| a ponta de baixo / de cima (near end, far end) | no mínimo / no máximo do controle |
| a hipótese de Hoeffding falha (assumption) | a condição não vale (“suposição”; “hipótese” é a regra h) |
| quão raras, quão rica | raros até que ponto? até que ponto deve ser rica? |
| feias o bastante, feiura tem limite | desastrosos; nem o pior desastre passa de 1 |
| machuca mais | pega mais pesado com |
| isso é um presente | esse ele leva de graça |
| mais contabilidade (bookkeeping) | mais conta |
| alguém lê o aprendiz | alguém examina o aprendiz |
| um fio de cabelo a mais que o bilhete | um tiquinho mais que 1 vez em 7 |
| descendo as colunas, atravessando as linhas | coluna por coluna, linha por linha |
| virar um rótulo | trocar o rótulo |
| haste (stem) | barra |
| rodada para treino repetido ou sorteio | “treino”, “sorteio”; “rodada” só para fase do jogo |
| o ERM deve (shortfall) | o que falta ao ERM |
| se segura em e-mail novo (holds up) | se sai bem |
| o chefe | a chefe (personagem do curso) |

Onde o tom mais cai: mensagens de laboratório, reações dos palpites e provas dentro das dobras. Releia esses três em voz alta. A matemática fica inteira; a frase é de gente.
