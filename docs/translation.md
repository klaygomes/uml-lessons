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
| gap (added to the empirical risk) | folga | Só o termo que se soma por segurança; a distância entre treino e risco verdadeiro é “diferença” (6a e 6b); “margem” fica para o SVM |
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
| surrogate loss, stand-in | perda substituta, substituto | Literatura: função substituta (*surrogate*) |
| excess risk | excesso de risco | Consagrado |
| adversary | adversário | Personagem da lição 12b |
| stochastic gradient descent | gradiente descendente estocástico | Usual no Brasil |
| convex-Lipschitz-bounded, convex-smooth-bounded | convexo-Lipschitz-limitado, convexo-suave-limitado | Mantém a ordem do nome original, que é o que se procura |
| optimization error | erro de otimização | Consagrado |
| decision tree, root, leaf, internal node, depth | árvore de decisão, raiz, folha, nó interno, profundidade | Consagrados |
| split, splitting rule, gain, information gain | divisão, regra de divisão, ganho, ganho de informação | Usual nos cursos brasileiros |
| entropy, Gini index, chord, concave | entropia, índice de Gini, corda, côncava | Matemática brasileira |
| pruning, preorder, greedy | poda, pré-ordem, guloso | Algoritmos em português |
| random forest | floresta aleatória (*random forest*) | Literatura e conversa usam os dois |
| strongly convex, strong convexity | fortemente convexo, convexidade forte | Otimização em português |
| subgradient | subgradiente | Consagrado |
| regularized objective | objetivo regularizado | Como na lição 13a |
| step-size schedule | agenda (*schedule*) de passos | Curto; em ML também se diz “schedule” |
| projection (onto a set) | projeção | Consagrado |
| iterate | iterado (explicado na primeira vez) | Análise numérica |
| certified gap, height (above the minimum) | diferença certificada, altura (acima do fundo) | “Folga” é a do certificado de risco |
| kernel, kernel trick, Gram matrix | kernel, truque do kernel (*kernel trick*), matriz de Gram | Como se fala; literatura: truque do kernel |
| embedding, feature space, image sequence | embedding, espaço de features, sequência imagem | “Embedding” é o que se diz na área |
| representer theorem, positive semidefinite | teorema do representante, semidefinida positiva | Literatura em português |
| radius, support vectors, Gaussian kernel, polynomial threshold | raio, vetores de suporte, kernel gaussiano, limiar polinomial | Consagrados |
| subject line | assunto | “Linha de assunto” soa traduzido |
| nearest neighbor, k-NN rule | vizinho mais próximo, regra k-NN | Consagrado; a sigla fica em inglês |
| Voronoi tessellation, cell | tesselação de Voronoi, célula | Consagrado |
| metric, Euclidean distance, norm | métrica, distância euclidiana, norma | Matemática brasileira |
| Lipschitz, c-Lipschitz | Lipschitz, c-Lipschitz | Nome próprio |
| clip | truncar (*clip*) | “Cortar” se confunde com o corte do limiar |
| curse of dimensionality | maldição da dimensionalidade | Consagrado |
| kd-tree, ball tree, locality-sensitive hashing | árvore k-d, ball tree, locality-sensitive hashing | É o que se diz e se procura |
| one-versus-all, all-pairs, reduction | um contra todos (*one-versus-all*), todos os pares (*all-pairs*), redução | Literatura em português |
| cost-sensitive loss, generalized hinge loss | perda sensível a custo, perda hinge generalizada | Segue “perda hinge” |
| class-sensitive feature mapping, multivector construction | mapeamento de features sensível à classe, construção multivetorial | Literatura: sensível à classe; “feature” como no curso |
| structured output prediction, dynamic programming, tag | predição de saída estruturada, programação dinâmica, marca | “Tag” como verbo é marcar |
| regularization, RLM, regularization function / weight | regularização, minimização da perda regularizada (RLM), função de regularização, peso da regularização | Consagrados; a sigla fica em inglês |
| ridge regression, Tikhonov | regressão ridge, regularização de Tikhonov | O que se diz; “regressão de crista” quase não aparece |
| half square loss | meia perda quadrática | Diz o que é: a quadrática com ½ |
| stable, on-average-replace-one stability | estável, estabilidade na troca de um exemplo, em média | O nome em inglês aparece uma vez, na definição |
| replace-one sequence / change, overfitting gap | sequência com troca, mudança na troca, diferença de overfitting | “Troca” é o gesto do laboratório; “diferença” segue a linha de gap |
| campaign world, one-word world, valley, jitter | mundo da campanha, mundo de uma palavra, vale, jitter (“tremidinho”) | Personagens das lições 13a e 13b |
| production error, curvature | erro em produção, curvatura | Como se fala |
| sag (of a strongly convex graph) | barriga (o gráfico “faz barriga”) | A palavra viva para quanto o gráfico cede |
| stability inequality, oracle inequality, fitting-stability tradeoff | desigualdade de estabilidade, desigualdade de oráculo, tradeoff ajuste-estabilidade | Consagrados; “fit” é “ajuste” |
| step size, average iterate | tamanho do passo (taxa de aprendizado), média dos iterados | Usual em otimização |
| subgradient descent, supporting plane, crease | descida por subgradiente, plano de apoio, vinco (quina) | Consagrados |
| progress (of a step), step lemma, telescoping sum | avanço, lema do passo, soma telescópica | “Avanço” é mais direto que “progresso” numa fórmula |
| timid term, noise term | termo da timidez, termo do ruído | Personagens da lição 14a |
| edit (of a message) | edição | Seta somada à mensagem; “alteração” na conversa |
| street, curbs, banks (margin picture) | rua, meio-fio, calçadas | “Margem” é só a do SVM, então os lados da rua não são margens |
| quadratic program, homogeneous (halfspace) | programa quadrático, homogêneo | Consagrados |
| mistake, mistake bound (online) | erro, cota de erros | Segue a linha “update, mistake bound” |
| online learner, online learnable | aprendiz online, aprendível online | Como “online” e “PAC aprendível” |
| round, prediction, adversary (online game) | rodada, previsão, adversário | A rodada é fase do jogo; “palpite” fica para o leitor |
| version space | espaço de versões | Literatura |
| Consistent, Halving, SOA (learner names) | Consistent, Halving, SOA (masculino: “o Halving”) | Nomes que se procuram e aparecem nos laboratórios; diga uma vez o que querem dizer |
| shattered tree, Littlestone dimension | árvore fragmentada, dimensão de Littlestone | Segue “shatter: fragmentar” |
| rogue sender | remetente malandro | Tom da história |
| neural network, neuron, feedforward | rede neural, neurônio, feedforward | Consagrados; “feedforward” é o que se diz |
| activation function, sign, sigmoid | função de ativação, função sinal (*sign*; no texto, “a *sign*”), sigmoide | “Sinal” sozinho se confunde com os sinais de entrada |
| layer, hidden layer, depth, width, edge (of a graph) | camada, camada oculta, profundidade, largura, aresta | Consagrados |
| backpropagation, forward / backward pass | backpropagation (retropropagação), passagem para a frente / para trás | Na área se diz backpropagation |
| blame (the δ of a neuron) | culpa | Imagem da lição 20 |
| raw signals, feature neuron | sinais crus, neurônio de feature | Nomes da lição 20 |
| convex polytope | politopo convexo | Matemática brasileira |
| Boolean function, circuit | função booleana, circuito booleano | Consagrados |
| squared loss, step size | perda quadrática, tamanho do passo | Consagrados |
| chain rule, partial derivative, Jacobian | regra da cadeia, derivada parcial, jacobiana | Cálculo no Brasil |
| slack (soft-SVM) | folga (variável de folga) | Consagrado no SVM; não é a folga do certificado |
| support vector (machine) | vetor de suporte (máquina de vetores de suporte, SVM) | Consagrados |
| dual problem, weak/strong duality, dual coordinate ascent | problema dual, dualidade fraca/forte, ascensão dual por coordenadas | Consagrados |
| ramp loss, scale insensitive, bag of words | perda rampa, insensível à escala, bag of words (“saco de palavras” uma vez) | Consagrados |
| comparator; carriers, margin crowd (15b) | comparador; puxadoras, turma da margem | Nomes do curso |
| discriminant analysis, LDA | análise discriminante (linear), LDA | Estatística: consagrado |
| EM, E step, M step | EM (*Expectation-Maximization*), passo E, passo M | A sigla é o nome que se procura |
| soft / hard assignment, soft k-means | atribuição suave / dura, k-means suave | “Suave” e “duro” como se diz na área |
| log-likelihood, likelihood | log-verossimilhança, verossimilhança | Consagrado |
| mixture of Gaussians, latent variable, posterior | mistura de gaussianas, variável latente, posterior (a posteriori) | Consagrados |
| generative, density, bell | generativo, densidade, sino | A curva em forma de sino |
| rounding tax, floor (lower bound) | imposto do arredondamento, piso | Personagens da lição 24b; o teto é a cota superior |
| covariance matrix, outer product | matriz de covariância, produto externo | Álgebra linear no Brasil |
| ranking, ranker, bipartite ranking, relevance | ranking, ranqueador, ranking bipartido, relevância | “Ranking” é o que se diz; literatura: ranqueamento |
| precision, recall, specificity, precision at k | precisão, recall, especificidade, precisão em k | Em ML se fala “recall”; literatura: revocação, sensibilidade |
| discount (NDCG), assignment problem, permutation matrix, doubly stochastic, convex hull | desconto, problema de atribuição, matriz de permutação, duplamente estocástica, envoltória convexa | Consagrados |
| hold-out, multivariate performance measures | conjunto separado, medidas de desempenho multivariadas | Segue a linha de “hold-out” |
| regret, sublinear regret | regret (“arrependimento” uma vez, masculino: “o regret”), regret sublinear | Na área se diz regret, e é o que se procura |
| expert, imitator | especialista, imitador | Literatura: aconselhamento de especialistas |
| trust, cost (of an expert) | confiança, custo | A confiança é o número que se corta; não confundir com o parâmetro δ |
| Weighted-Majority, Online Gradient Descent | Weighted-Majority (“maioria ponderada” uma vez), gradiente descendente online | O primeiro é nome de algoritmo; o segundo os cursos já traduzem |
| the flipper, the punisher, the steady adversary | o do contra, o carrasco, o adversário constante | Personagens da lição 21b; “do contra” é quem sempre diz o oposto |
| shortfall, comparison vector | déficit, vetor de comparação | “Falta” se confunde com a do futebol e com o verbo |
| online convex optimization, doubling trick | otimização convexa online, truque de dobrar (*doubling trick*) | Consagrado; o nome em inglês para procurar |
| Natarajan dimension, Natarajan’s lemma | dimensão de Natarajan, lema de Natarajan | Nomes próprios |
| urgency levels, cut point | níveis de urgência, ponto de corte | Nomes da lição 29 |
| trace (of a rule), splitting step | rastro, passo da divisão | Palavra simples para o que sobra da regra |
| auto-folders, good/bad ERM | pastas automáticas, ERM bom / ruim | Personagens da lição 29 |
| difference vector, disguise | vetor de diferença, disfarce | Dizem o que são |
| launch review, product team, rule of thumb | revisão de lançamento, time de produto, regra prática | Como se fala |
| Rademacher complexity, Massart’s lemma, contraction lemma, random signs | complexidade de Rademacher, lema de Massart, lema da contração, sinais aleatórios | Consagrados |
| cover, covering number, representative, radius | cobertura (r-cobertura), número de cobertura, representante, raio | Consagrados; “representante” é o nome do curso para o ponto substituto |
| chaining, link, depth | encadeamento (*chaining*), elo, profundidade | O nome em inglês para procurar |
| score vector, score set, subspace | vetor de scores, conjunto de scores, subespaço | “Score” como nas outras linhas |
| feature selection, filter method | seleção de features, método de filtro | Consagrados |
| forward greedy selection, backward elimination | seleção gulosa para a frente, eliminação para trás | “Guloso” já vem da lição 18 |
| soft thresholding, coordinate descent, LASSO | limiarização suave, descida por coordenadas, LASSO | Consagrados; a sigla não se traduz |
| sparse, normalization, clipping | esparso, normalização, truncamento (*clipping*) | Dizem o que são |
| sparse coding, dictionary learning, auto-encoder | codificação esparsa, aprendizado de dicionário, auto-encoder | “Auto-encoder” é o que se diz na área |
| prize word (l25) | palavra de prêmio | Nome do curso |
| representativeness, self-flattery (l26) | representatividade, autoelogio (o filtro “se gaba”) | Diz a piada em fala comum |
| match (a filter’s match with the coins), follow coin flips | concordância; acompanhar as moedas | “Ajuste” já é o fit; concordância diz o que se conta |
| symmetrization, bounded differences, loss class, loss vector | simetrização, diferenças limitadas, classe das perdas, vetor de perdas | Consagrados / dizem o que são |
| norm budget, ball, diamond | orçamento de norma, bola, losango | Como se fala |
| compression matrix, recovery matrix | matriz de compressão, matriz de recuperação | Dizem o que cada uma faz |
| scatter matrix, principal components | matriz de dispersão, componentes principais | Álgebra linear no Brasil |
| power iteration, deflation | iteração de potências, deflação | Nomes de livro |
| compressed sensing, bootstrap | compressed sensing, bootstrap | É o que se diz e se procura |
| decoder, least-length decoder, smear | decodificador, decodificador do menor comprimento, borrão | “Borrão” é o que a pessoa vê |
| restricted isometry property (RIP), net | propriedade da isometria restrita (RIP), rede | A sigla é a que se procura |
| linkage, single / max / average linkage | linkage, single linkage, max linkage, average linkage (“ligação” uma vez) | Nomes do scikit-learn e da conversa; a literatura diz ligação simples, completa e média |
| dendrogram, stopping rule, merge | dendrograma, regra de parada, junção (“grudar” na conversa) | Consagrados; “grudar” é o gesto |
| k-means cost, assignment / update step, restart | custo k-means, passo de atribuição / de atualização, reinício | Usual nos cursos brasileiros |
| clustering function, dissimilarity | função de clustering, dissimilaridade | Segue a linha de clustering |
| scale invariance, richness, consistency (clustering), consistent change | invariância de escala, riqueza, consistência, mudança consistente | Tradução direta do teorema de Kleinberg; avise que não é a hipótese consistente |
| spanning tree, cut, mincut, RatioCut | árvore geradora, corte, mincut, RatioCut | Grafos em português; mincut e RatioCut são os nomes que se procuram |
| degree matrix, graph Laplacian, spectral clustering, trace, relaxation | matriz de graus, laplaciano do grafo, clustering espectral, traço, relaxação | Álgebra linear no Brasil |
| mutual information, information bottleneck | informação mútua, gargalo de informação (*information bottleneck*) | Consagrado / o nome em inglês para procurar |
| k-medoids, k-median, farthest-first, k-diameter | k-medoides, k-mediana, o mais longe primeiro (*farthest-first*), k-diâmetro | Literatura; o nome em inglês para procurar |
| link share, payment score, desk (company) | proporção de links, score de pagamento, setor | “Fatia” já é a do δ; “mesa” soa traduzido |
| compression scheme, compression bound | esquema de compressão, cota de compressão | Tradução direta e usual |
| chooser, rebuilder, leftovers, exam | seletor, reconstrutor, sobras, exame | Personagens da lição 30; “prova” fica para a demonstração |
| convex hull, convex combination, monomial | fecho convexo, combinação convexa, monômio | Matemática brasileira |
| hold-out, Bernstein’s inequality | hold-out, desigualdade de Bernstein | O que se diz |
| wobble, fee (of the compression bound) | oscilação, taxa | Os dois termos do certificado da lição 30 |
| discriminative, parametric model, length score | discriminativo, modelo paramétrico, score de comprimento | Consagrados; “score” como nas outras linhas |
| log loss, relative entropy, excess risk | perda log, entropia relativa, excesso de risco | Nomes de livro |
| pseudo-count, add-one smoothing, prior | pseudo-contagem, suavização add-one, priori (a priori) | O que se diz na área |
| ceiling, floor (label budgets) | teto, piso | Como na lição 24b |
| overlap (of two distributions), ε-net, mistake region | sobreposição, ε-rede (*ε-net*), região de erro | Consagrados / nome do curso |
| lean (of a coin), balance beam, stamp (a claim) | inclinação, balança, carimbar | “Viés” fica para o viés indutivo e o termo de viés |
| clean / noisy (labels, line) | sem ruído / com ruído | Como se diz na área |
| prior, posterior | priori (a priori), posterior | “Posterior” como na lição 24b |
| Gibbs predictor / posterior, relative entropy | preditor / posterior de Gibbs, entropia relativa | Consagrados |
| chip, committee, price, toll | ficha, comitê, preço, pedágio | Imagens da lição 31 |
| change of measure, good event, positive part | mudança de medida, evento bom, parte positiva | Probabilidade em português |
| layer-cake formula | fórmula do bolo de andares | “Camada” já é a da rede neural |
| mail stream (challenge) | leva | Palavra viva para um lote que chega |

Números: ver “Numbers and formulas”. Na primeira vez que aparece código Python, avise que ele usa ponto no lugar da vírgula. Em títulos, menus e texto corrido, “para”; “pra” só nas conversas entre personagens.

**Pseudocódigo.** As palavras de programação ficam em inglês, como no Python (`for`, `if`, `while`, `return`, `in`), e os nomes de variáveis também. O que é explicação vai em português: `best ← nenhuma`, `escolha v_t ao acaso, com E[v_t | ...] ∈ ∂f(w(t))`, `entrada:`, `repita até convergir`.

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
| Certified how? | Certificado como? |
| a no máximo 10% do menor número | no máximo 10% a mais que o mínimo |
| no máximo 6 (como nome de ajuste) | com o tamanho máximo em 6 |
| o spam que os usuários querem dizer | o que os usuários consideram spam |
| Pares são | já um par pode ser |
| entregar fatores de graça (give away) | jogar fora fatores |
| repeteco (extra helpings) | porção extra |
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
| salvar tempo | economizar tempo |
| em pé sobre (standing on) | montado em cima de |
| corta para os dois lados | tem um lado bom e um ruim |
| o teto não consegue excluir N erros (rule out) | o teto ainda deixa passar até N erros |
| um dar de ombros (shrug, como valor) | um “sei lá” |
| por extenso (in full) | trocando em miúdos |
| nenhum erra por mais que x (off by) | em nenhum o risco medido fica a mais de x do verdadeiro |
| um segundo nome para fazer por merecer | diga qual é o nome e o que falta |
| cobra dela pelas companhias (the company it keeps) | pela turma em que ela caiu |
| o que os usuários trocam | os rótulos que os usuários marcam errado |
| Pode, sim (sem pergunta antes) | E dá para fazer isso |
| passar da barra (exigência de alguém) | passar do sarrafo |
| nota, quando a melhor é a menor | custo (quanto menor, melhor) |
| a fórmula que nega tudo | a fórmula que diz ok para tudo |
| a gente concorda, a gente cresce (falando de pesos) | os nossos pesos concordam, crescem |
| cresce o produto interno | aumenta exatamente o produto interno |
| a menos de um logaritmo | tirando um fator de logaritmo |
| em se dá para aprender | para saber se dá para aprender |
| sem cálculo (no calculus) | sem derivada |
| dobra (fold), falando da página | bloco dobrado |
| flecha e seta para a mesma coisa (arrow) | uma só na lição e nas continuações dela: flecha, na 14a e na 14b |
| Aqui: no texto fonte | `Here:`, `Tip:`, `Formal:` e as outras palavras de controle ficam em inglês no 1-prose.md; a página mostra a tradução |
| até 100 mensagens (even 100) | com só 100 mensagens já |
| em e-mail separável | quando as mensagens são separáveis |
| a volta (recíproca) | o contrário também vale |

Onde o tom mais cai: mensagens de laboratório, reações dos palpites e provas dentro das dobras. Releia esses três em voz alta. A matemática fica inteira; a frase é de gente.
