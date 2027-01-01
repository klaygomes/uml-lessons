# Semiespaços e o Perceptron

## Cada palavra ganha um voto

Então, sobre aquele almoço de graça. Era sexta, dez e meia, o pessoal de *facilities* já tinha pedido comida para quarenta, e a lista de inscrição continuava vazia. O convite dizia “Free lunch at the meeting, meeting room 4. Sign up here.” (almoço grátis na reunião, sala de reunião 4, inscreva-se aqui). Ele tinha um “FREE” e um link, e o seu filtro não precisou de mais nada.

A regra fez exatamente o que pediram, só que era quase míope: viu uma ou duas coisas e parou de ler. Uma pessoa leria o convite inteiro, veria “free”, sim, mas também “meeting”, duas vezes, e um número de sala, e pesaria tudo junto.

Regra barata que ouve uma coisa só é tentadora, porque se aprende depressa e é fácil de explicar. O caso mais puro é a **regra de uma feature só**: leia uma **feature** (um número que dá para tirar de uma mensagem), compare com um limiar e pronto. “É spam quando a palavra ‘free’ aparece pelo menos uma vez” é uma regra dessas, e sozinha ela manda o almoço para o spam.

A equipe já fez a primeira metade do conserto. No lugar das features de sim ou não da lição 1, uma mensagem agora é uma lista de **contagens de palavras**, ou seja, quantas vezes cada palavra de um vocabulário fixo aparece nela. Pegue um vocabulário de só duas palavras, “free” e “meeting” (reunião), para dar para desenhar todas as mensagens no papel. “Free trial, book a meeting” (teste grátis, marque uma reunião) tem uma de cada, então vira \((1, 1)\). O convite tem um “free” e dois “meeting”, então é \((1, 2)\).

O jeito de escrever os rótulos também muda. Spam agora é \(+1\) e ok é \(-1\), onde antes eram 1 e 0, e você já vai ver por quê. Estas são oito mensagens que os usuários rotularam.

| mensagem | “free” | “meeting” | rótulo |
|---|---|---|---|
| A: brindes grátis | 3 | 0 | spam, \(+1\) |
| B: papo de vendedor | 2 | 1 | spam, \(+1\) |
| C: um consultor insistente | 4 | 2 | spam, \(+1\) |
| D: um sorteio | 1 | 0 | spam, \(+1\) |
| E: o almoço | 1 | 2 | ok, \(-1\) |
| F: troca de sala | 0 | 1 | ok, \(-1\) |
| G: café com bolo | 2 | 3 | ok, \(-1\) |
| H: até amanhã | 0 | 0 | ok, \(-1\) |

::: guess
Você pode continuar com a regra simples: escolha uma das duas palavras, um limiar qualquer e um dos dois sentidos (“spam acima dele” ou “spam abaixo dele”). Uma regra assim consegue acertar as oito mensagens?

- Sim, com “free” e um limiar melhor: Olhe D e E. As duas dizem “free” exatamente uma vez e pedem rótulos diferentes.
- Sim, com “meeting”: A e H têm, as duas, zero reuniões. Uma é um sorteio, a outra diz até amanhã.
+ Não, com nenhuma das duas palavras: Isso. Dois pares de mensagens garantem.

---

Qualquer regra que leia só “free” tem que dar o mesmo rótulo a D e E, então erra uma delas. Qualquer regra que leia só “meeting” tem o mesmo problema com A e H. O melhor que dá para fazer é o que está em produção, e isso erra duas das oito: E e G, o almoço de graça e o café de graça.
:::

## Deixe as palavras votarem

Então pare de deixar uma palavra decidir e dê a cada palavra o seu voto. “Free” empurra para spam, digamos com força 2 a cada vez que aparece. “Meeting” empurra para ok, com força 2 cada. Depois dê uma pequena vantagem inicial para o ok, \(-1\), para que uma mensagem sem evidência nenhuma seja deixada em paz.

No convite, um “free” dá \(+2\), dois “meeting” dão \(-4\), e a vantagem inicial dá \(-1\). Total: \(-3\). Abaixo de zero, então **ok**. O almoço está salvo.

A mensagem A, com três “free”, fica com \(6 - 0 - 1 = 5\), acima de zero, então **spam**. Esse total é o **score** da mensagem, e o rótulo é o sinal dele. É por isso que os rótulos viraram \(+1\) e \(-1\): o sinal do score *é* o rótulo.

As forças têm nome. O número de cada palavra é o **peso** dela, e a lista dos pesos, \(\mathbf w = (2, -2)\), é o **vetor de pesos**. Um vetor é só uma lista de números, e letra em negrito é vetor. A vantagem inicial é o **termo de viés** (*bias*), \(b = -1\). (O nome é consagrado e infeliz, porque não tem nada a ver com o viés indutivo da lição 1.) A mensagem também é um vetor, \(\mathbf x = (1, 2)\), e \(x_2\) é a segunda entrada dele.

“Multiplique as entradas correspondentes e some” aparece tanto que tem nome e símbolo próprios. É o **produto interno** (ou produto escalar), que se escreve \(\langle \mathbf w, \mathbf x \rangle\). No convite, \(\langle \mathbf w, \mathbf x \rangle = 2 \cdot 1 + (-2) \cdot 2 = -2\). Some o termo de viés e você tem o score.

::: formula
\[ \part{score}{\operatorname{score}(\mathbf x)} = \part{inner}{\langle \mathbf w, \mathbf x \rangle} + \part{b}{b} = \part{sum}{\sum_{i=1}^{d} \part{one}{w_i x_i}} + b. \]

```python
w, b = (2, -2), -1
x = (1, 2)
inner = <<inner|<<sum|sum(<<one|wi * xi>> for wi, xi in zip(w, x))>>>>
score = <<score|inner + <<b|b>>>>
print(inner, score)
```

```text
-2 -3
```

- one: O voto de uma palavra: o peso dela vezes quantas vezes ela aparece.
  Here: \(2 \cdot 1 = 2\) para “free”, \(-2 \cdot 2 = -4\) para “meeting”.
- sum: \(\sum_{i=1}^{d}\) quer dizer “faça \(i\) percorrer todas as \(d\) palavras do vocabulário e vá somando”.
  Here: \(d = 2\), então \(2 + (-4) = -2\).
- inner: Os colchetes angulares são a abreviação dessa soma inteira.
  Here: \(-2\).
- b: O termo de viés, que é o score de uma mensagem sem nenhuma das palavras.
  Here: \(-1\).
- score: O score que esta escolha de \(\mathbf w\) e \(b\) dá à mensagem \(\mathbf x\).
  Here: \(-3\).
- all: Cada contagem vezes o seu peso, tudo somado, mais uma constante.
  Here: o convite faz \(-3\) pontos.
:::

Confira as outras seis: todos os sinais saem iguais aos rótulos. Zero erros, num e-mail em que nenhuma palavra sozinha dava conta, e o almoço está a salvo. A parte mais difícil vem agora, que é achar pesos assim automaticamente e dizer quanto tempo isso pode levar.

[[diagram:counts]]

Olhe a figura. As mensagens com score exatamente zero formam uma reta, \(x_2 = x_1 - \tfrac12\), com spam de um lado e ok do outro. Com três palavras, o que divide é uma chapa plana, e com \(d\) palavras é uma superfície plana chamada **hiperplano**, que sempre corta o espaço em duas metades. Daí o nome da família inteira de regras.

**Definição (semiespaços).** Um **semiespaço** é uma regra que responde com o sinal de um score. A classe de todos eles, para mensagens com \(d\) números cada, é

::: formula
\[ \part{cls}{HS_d} = \{ \part{send}{\mathbf x \mapsto \part{sign}{\operatorname{sign}(\part{score}{\langle \mathbf w, \mathbf x \rangle + b})}} \; : \; \part{choose}{\mathbf w \in \mathbb R^d, \, b \in \mathbb R} \}. \]

```python
def sign(a):
    return 1 if a > 0 else -1

def halfspace(w, b):
    <<send|return lambda x: <<sign|sign(<<score|w[0] * x[0] + w[1] * x[1] + b>>)>>>>

choices = [((2, -2), -1), ((1, 0), 0)]
members = [halfspace(<<choose|w, b>>) for w, b in choices]
print(<<cls|[h((1, 2)) for h in members]>>)
```

```text
[-1, 1]
```

- score: O score de antes.
  Here: \(-3\) para o convite.
- sign: \(\operatorname{sign}(a)\) é \(+1\) se \(a\) está acima de zero, e \(-1\) caso contrário. Então um score exatamente 0 conta como ok.
  Here: \(\operatorname{sign}(-3) = -1\).
- send: A seta \(\mapsto\) se lê “é levado em”. Isto é uma regra: entra uma mensagem, sai um rótulo.
  Here: o convite é levado em \(-1\).
- choose: Depois dos dois-pontos vêm as escolhas permitidas. \(\mathbb R\) é o conjunto dos números reais, \(\mathbb R^d\) o das listas de \(d\) deles, e \(\in\) se lê “está em”.
  Here: a nossa \(((2,-2), -1)\) é uma escolha, e a regra de produção, \(((1, 0), 0)\), é outra.
- cls: As chaves juntam todas as regras que se obtêm assim. O código só consegue listar duas delas.
  Here: a nossa regra diz ok para o convite, a de produção diz spam.
- all: Escolha pesos e um termo de viés quaisquer, calcule o score, tome o sinal, e você tem um membro da classe.
  Here: são infinitos membros, e a regra de produção é um deles.
:::

::: fold Por que a fronteira faz ângulo reto com os pesos, e os nomes que os artigos usam
Pegue primeiro o caso sem termo de viés, \(b = 0\). A fronteira é todo \(\mathbf x\) com \(\langle \mathbf w, \mathbf x \rangle = 0\), uma reta (ou hiperplano) que passa pela origem. Dois vetores com produto interno zero fazem ângulo reto, então a fronteira é **perpendicular a \(\mathbf w\)**. O sinal do produto interno diz se o ângulo entre \(\mathbf w\) e \(\mathbf x\) é agudo (\(+1\)) ou obtuso (\(-1\)). Então \(\mathbf w\) aponta para o lado do spam. Um termo de viés arrasta essa mesma fronteira para fora da origem, sem girar.

[[diagram:halfspace]]

No nosso score, meio “free” e nenhum “meeting”, \((0.5, 0)\), dá 0, e \((1.5, 1)\) e \((3.5, 3)\) também. Ir de um ponto ao seguinte é andar um múltiplo de \((1, 1)\), e \(\langle (2,-2), (1,1) \rangle = 0\).

```python
w, b = (2, -2), -1
def score(x):
    return w[0] * x[0] + w[1] * x[1] + b

points = [(0.5, 0), (1.5, 1), (3.5, 3)]
print([score(x) for x in points])
print(w[0] * 1 + w[1] * 1)
```

Ele imprime

```text
[0.0, 0.0, 0.0]
0
```

**Os nomes.** Uma função \(\mathbf x \mapsto \langle \mathbf w, \mathbf x \rangle + b\) se chama **afim**. Sem o \(+ b\), ela é **linear** no sentido estrito, ou **homogênea**, embora o pessoal chame as duas de “linear”. A classe de todas as funções afins em \(\mathbb R^d\) se escreve \(L_d\). Aí \(HS_d = \operatorname{sign} \circ L_d\), em que a bolinha quer dizer **composição**: aplique uma função e passe a resposta para a seguinte. Em palavras, pegue um membro qualquer de \(L_d\), calcule o score e tome o sinal.

Para respostas com números reais (um número em vez de spam ou ok), você pularia o sinal: a segunda função vira então a identidade, que devolve o score sem mexer. Isso fica para mais adiante.
:::

## Que pesos?

A gente achou \((2, -2)\) e \(-1\) encarando oito mensagens. Um vocabulário de verdade tem milhares de palavras, e encarar não escala. Então como um **aprendiz**, o programa que vai de exemplos rotulados a uma regra, acha os pesos sozinho?

O caminho óbvio é o da lição 2: testar todas as regras da classe e ficar com a que erra menos exemplos. Só que a classe é infinita. Mesmo que cada peso seja um número de 64 bits, \(d\) palavras mais o termo de viés dão \(d + 1\) números, ou seja, \(64(d+1)\) bits e \(2^{64(d+1)}\) ajustes diferentes dos pesos. Para trinta palavras:

```python
d = 30
bits = 64 * (d + 1)
print(bits, len(str(2 ** bits)))
```

Ele imprime

```text
1984 598
```

É um número de ajustes com 598 algarismos. A lição 8 ensinou você a contar os passos de um aprendiz, e não só os exemplos, e esse serviço ainda estaria rodando muito depois de o sol apagar.

Então a gente precisa de algo mais esperto, e o nosso e-mail tem uma propriedade que ajuda: existem pesos que acertam as oito mensagens. Só falta arrumar duas coisinhas para usar isso.

### Antes, um truquezinho

O termo de viés incomoda um pouco, porque é um peso que não pertence a palavra nenhuma. Então dê a ele uma palavra. Cole uma constante 1 na frente de cada mensagem e ponha \(b\) na frente dos pesos. O convite \((1, 2)\) vira \((1, 1, 2)\), e os nossos pesos viram \((-1, 2, -2)\). Multiplique as entradas correspondentes e some: \(-1 + 2 - 4 = -3\). Mesmo score.

Isso funciona para qualquer mensagem e qualquer escolha de pesos. **Então, daqui em diante, não existe mais termo de viés separado.** Quando você vir \(\mathbf x\), o 1 já está dentro, \(\mathbf w\) já guarda \(b\), e o score é só \(\langle \mathbf w, \mathbf x \rangle\).

E este é o teste que um aprendiz vai rodar o dia inteiro. Numa mensagem com rótulo \(y\), multiplique o rótulo pelo score. Uma mensagem de spam que fez 5 pontos dá \((+1)(5)\), que é 5. Uma mensagem ok que fez \(-3\) dá \((-1)(-3)\), que é 3. Resposta certa sai positiva, e sinal errado sai negativo. O nome de \(y \langle \mathbf w, \mathbf x \rangle\) é **score com sinal**, e no treino a gente é rigoroso: **uma mensagem só está certa se o score com sinal dela fica acima de zero.** Zero conta como erro, mesmo onde o filtro, por acaso, chutaria certo.

Agora a propriedade ganha nome. Um conjunto de exemplos é **separável** quando existem pesos que dão a todos eles um score com sinal acima de zero, ou seja, um hiperplano separa o spam do ok sem nenhuma mensagem em cima dele. O nosso é, e \((-1, 2, -2)\) prova. Quando é assim, existe um atalho.

## Aprendendo um erro de cada vez

Em 1958, Frank Rosenblatt propôs um aprendiz tão simples que parece piada, e deu a ele o nome de **Perceptron**.

Funciona assim. Comece com todos os pesos em zero. Ache uma mensagem que você erra. Se ela é spam, some a mensagem aos pesos, e se é ok, subtraia. Repita até não sobrar erro.

O algoritmo é só isso, sem derivada, sem biblioteca de otimização e sem uma lista de \(2^{1984}\) candidatos.

Veja o primeiro passo. Com todos os pesos em zero, toda mensagem faz 0 pontos e, portanto, está errada. Pegue a primeira, A, que é spam e, com o 1 colado, fica \((1, 3, 0)\). Some: os pesos agora são \((1, 3, 0)\).

Em símbolos, com um contador \(t\) para os passos: \(\mathbf w^{(1)} = (0, 0, 0)\) é o ponto de partida, e \(\mathbf w^{(t)}\) são os pesos no passo \(t\). O \(t\) vai entre parênteses para ninguém achar que é potência. Se o exemplo \(i\), com vetor \(\mathbf x_i\) e rótulo \(y_i\), tem score com sinal 0 ou menos, a gente faz uma **atualização**:

\[ \mathbf w^{(t+1)} = \mathbf w^{(t)} + y_i \mathbf x_i. \]
Tip: Quando erra, some a mensagem aos pesos se ela é spam, e subtraia se ela é ok.
Formal: A atualização do Perceptron, aplicada quando \(y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle \le 0\).

Multiplicar por \(y_i\) é o que transforma “some o spam, subtraia o ok” numa linha só.

::: pencil
O resto é com você. Os pesos são \((1, 3, 0)\). Percorra as oito mensagens de A para baixo, com o 1 colado, até achar um erro. Atualize. Comece de novo em A. Quantas atualizações até as oito ficarem certas?

:::: answer Confira
Com \((1, 3, 0)\): de A a D os scores são 10, 7, 13 e 4, tudo bem. E, o convite \((1, 1, 2)\), faz 4 pontos, e é ok. Erro. Subtraia: \((0, 2, -2)\).

Com \((0, 2, -2)\): de A a G está tudo certo. H, a mensagem vazia \((1, 0, 0)\), faz 0. Ela é ok, e o filtro até diria ok, mas 0 não está acima de 0. Subtraia: \((-1, 2, -2)\).

Agora as oito estão certas. **Três atualizações**, em A, E e H. E olhe onde você foi parar: \((-1, 2, -2)\) é termo de viés \(-1\), peso 2 em “free” e peso \(-2\) em “meeting”, exatamente a regra que a gente inventou na mão. O Perceptron achou essa regra só com os erros.

[[diagram:perceptron]]
::::
:::

Por que um erro deixa os pesos melhores? Olhe a sua primeira atualização. Antes dela, A tinha score com sinal 0. Depois de somar \((1, 3, 0)\), A faz \(1 + 9 + 0 = 10\) pontos, ou seja, ganhou a soma dos quadrados das próprias entradas.

Isso não é coincidência. Uma atualização soma \(y_i \mathbf x_i\), então o score com sinal daquela mensagem aumenta exatamente o produto interno de \(\mathbf x_i\) com ele mesmo. O **comprimento** de um vetor, que se escreve \(\|\mathbf x\|\), é a raiz quadrada dessa soma de quadrados, então o ganho é \(\|\mathbf x_i\|^2\). **Cada atualização deixa a mensagem que a causou menos errada, na medida do comprimento dela ao quadrado.**

Você consertou sempre o primeiro erro na ordem da tabela. Para o algoritmo tanto faz qual erro você conserta. Será que para você devia fazer diferença?

[[lab]]

::: fold O aprendiz inteiro em Python
```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]

def dot(u, v):
    return sum(a * b for a, b in zip(u, v))

def wrong(w):
    return [(x, y) for x, y in S
            if y * dot(w, (1,) + x) <= 0]

w, updates = [0, 0, 0], []
while wrong(w):
    x, y = wrong(w)[0]
    w = [wj + y * xj for wj, xj in zip(w, (1,) + x)]
    updates.append(x)
print(w, len(updates))
print(updates)
```

Ele imprime

```text
[-1, 2, -2] 3
[(3, 0), (1, 2), (0, 0)]
```
:::

## Dá para ficar correndo atrás do próprio rabo?

Agora, uma coisa deveria deixar você com a pulga atrás da orelha. Uma atualização ajuda uma mensagem e pode muito bem estragar outras três. Ajude essas, estrague mais algumas. O que impede que isso fique girando para sempre?

Quando as mensagens são separáveis, alguma coisa impede, e é o meu argumento favorito desta lição. **Esta é a parte difícil.** Vá com calma, são exatamente duas contas.

**Primeira conta: os nossos pesos concordam cada vez mais com os pesos bons.** Para marcar o placar, precisamos de pesos que já sabemos que são bons: \(\mathbf w^\star = (-1, 2, -2)\) acerta todas as mensagens com score com sinal de pelo menos 1. (A estrela marca “sabidamente bons”. O Perceptron nunca vê esses pesos.) Quanto os nossos pesos concordam com eles? Tire o produto interno dos dois. No começo é 0. Quando a gente soma A, a concordância sobe exatamente o score com sinal que A tem com \(\mathbf w^\star\), que é 5. Toda atualização faz isso, e todo score desses é pelo menos 1. Então, depois de \(T\) atualizações, a concordância é de **pelo menos \(T\)**.

**Segunda conta: os nossos pesos não crescem muito.** Chame o comprimento ao quadrado dos pesos de **tamanho** deles: eleve as entradas ao quadrado e some. Pense também nos vetores como flechas.

::: guess
Depois de somar A, os seus pesos são \((1, 3, 0)\), de tamanho 10. Agora o almoço \((1, 1, 2)\), de tamanho 6, está errado, e você o subtrai. De que tamanho ficam os pesos novos?

- 16: Isso soma os dois tamanhos. É o que daria se as flechas fizessem um ângulo reto, e estas não fazem.
- Alguma coisa de 10 a 16: Seria razoável numa soma qualquer, mas aqui a gente só soma quando erra, e isso muda tudo.
+ Menos de 10: Isso. Os pesos encolheram.

---

Os pesos novos são \((0, 2, -2)\), e \(4 + 4 = 8\). Toda atualização obedece à mesma aritmética: tamanho novo = tamanho velho, mais duas vezes o score com sinal da mensagem, mais o tamanho da própria mensagem. Aqui,
\[ 8 = 10 + 2 \cdot (-4) + 6. \]
Tip: O tamanho novo dos pesos é o velho, mais duas vezes o score com sinal da mensagem (que num erro nunca passa de zero), mais o tamanho da mensagem.
Formal: Tamanho quer dizer comprimento ao quadrado.
:::

Agora olhe o termo do meio. A gente só atualiza quando há um *erro*, e erro quer dizer score com sinal 0 ou menos. Então esse termo nunca acrescenta nada. **Uma atualização aumenta o tamanho dos pesos no máximo o tamanho da mensagem**, e a maior das nossas oito é C, \((1, 4, 2)\), com 21. Depois de \(T\) atualizações, o tamanho é **no máximo \(21T\)**.

Pensando em flechas: o que a gente soma é a mensagem vezes o rótulo dela, e num erro essa flecha aponta contra os pesos ou, no máximo, de lado.

[[diagram:stretch]]

Estas são as duas contas nas suas três atualizações.

| depois de | concordância, pelo menos \(T\) | tamanho, no máximo \(21 T\) |
|---|---|---|
| começo | 0 | 0 |
| somar A | 5 | 10 |
| subtrair o almoço | 8 | 8 |
| subtrair H | 9 | 9 |

Agora ponha as duas lado a lado. Duas flechas não podem concordar mais que os comprimentos delas multiplicados. (É a **desigualdade de Cauchy–Schwarz**, provada num bloco dobrado no fim da próxima seção.) O comprimento de \(\mathbf w^\star\) é \(\sqrt{1 + 4 + 4} = 3\), e o dos nossos pesos é no máximo \(\sqrt{21T}\). Então
\[ T \le 3 \sqrt{21 T}. \]
Tip: A concordância, que é pelo menos o número de atualizações, nunca pode passar dos dois comprimentos multiplicados.
Formal: Cauchy–Schwarz, com \(\|\mathbf w^\star\| = 3\) e \(\|\mathbf w\| \le \sqrt{21T}\).

[[diagram:squeeze]]

O lado esquerdo cresce como \(T\), o direito só como \(\sqrt T\), e uma reta sempre acaba passando uma raiz quadrada. Divida por \(\sqrt T\) e eleve ao quadrado: \(T \le 9 \cdot 21 = 189\).

**O Perceptron não consegue fazer mais de 189 atualizações nestas oito mensagens, em ordem nenhuma, nunca.** A gente rodou uma vez e viu três atualizações. Esse teto não precisou de rodada nenhuma: ele sai das duas contas e vale para qualquer ordem.

::: /guess

## Raio e margem

De onde veio o 189? Só entraram duas informações sobre o e-mail.

O 21 diz até onde as mensagens chegam. O comprimento da mais longa é o **raio** \(R\), então \(R^2 = 21\).

O 3 diz quanto espaço os pesos bons deixam. Pegue o menor score com sinal deles, 1, e divida pelo comprimento deles, 3. Essa é a **margem**, \(\gamma\) (gama): a distância da mensagem mais próxima até a fronteira. Um aviso: por causa do 1 colado, essa distância fica em três dimensões (1, “free”, “meeting”). A figura plana dá a ideia, um espaço vazio em volta de uma reta, mas não saia medindo com régua.

E \(189 = 21 \cdot 3^2\), que é \((R/\gamma)^2\).

**Teorema (cota de erros).** Seja \(R\) o comprimento do exemplo mais longo, \(\mathbf w^\star\) pesos quaisquer que dão a todo exemplo um score com sinal positivo, e \(\gamma\) a margem deles. Então, seja qual for a mensagem errada que você escolher em cada passo, o Perceptron faz no máximo \((R/\gamma)^2\) atualizações, e quando ele para, acerta todos os exemplos.

::: formula
\[ \part{count}{T} \le \part{sq}{\left( \part{ratio}{\frac{\part{reach}{R}}{\part{gamma}{\min_i y_i \langle \mathbf w^\star, \mathbf x_i \rangle / \|\mathbf w^\star\|}}} \right)^2} \]

```python
X = [(1, 3, 0), (1, 2, 1), (1, 4, 2), (1, 1, 0),
     (1, 1, 2), (1, 0, 1), (1, 2, 3), (1, 0, 0)]
Y = [1, 1, 1, 1, -1, -1, -1, -1]
w_star = (-1, 2, -2)

def dot(u, v):
    return sum(a * b for a, b in zip(u, v))

R = <<reach|max(dot(x, x) ** 0.5 for x in X)>>
closest = min(y * dot(w_star, x) for x, y in zip(X, Y))
gamma = <<gamma|closest / dot(w_star, w_star) ** 0.5>>
bound = <<sq|(<<ratio|R / gamma>>) ** 2>>
print(round(R, 3), round(gamma, 3), round(bound, 1), <<count|3>> <= bound)
```

```text
4.583 0.333 189.0 True
```

- reach: O raio: o comprimento de cada mensagem, e o maior deles.
  Here: \(\sqrt{21} \approx 4.58\).
- gamma: \(\min_i\) quer dizer “o menor entre todos os exemplos \(i\)”. É o score com sinal mais apertado, dividido pelo comprimento dos pesos.
  Here: \(1/3\).
- ratio: Até onde o e-mail chega, comparado com quanto espaço existe.
  Here: \(4.58 / 0.333 \approx 13.7\).
- sq: Eleve ao quadrado.
  Here: 189.
- count: O número de atualizações que o Perceptron faz. O código usa as 3 da nossa rodada.
  Here: \(3 \le 189\).
- all: As atualizações são no máximo (alcance dividido por espaço), ao quadrado.
  Here: uma promessa de 189, e uma rodada de 3.
:::

Repare no que *não* está aí. Nem número de exemplos, nem número de palavras. Oito mensagens ou mil, duas palavras ou cinquenta mil: elas só contam pelo que mudam no raio e na margem. Se sobra folga entre spam e ok, o teto é baixo, por maior que seja a pilha. Se os dois quase se encostam, o teto é alto, e pode ser lento. Existem até conjuntos de dados em que \(R/\gamma\) cresce exponencialmente com o número de palavras, e aí o teto não serve para nada e o Perceptron pode mesmo se arrastar.

E qualquer separador dá um teto verdadeiro. Um que deixe mais espaço dá um teto mais baixo.

[[diagram:margin]]

Nas nossas oito mensagens, a maior margem que um separador consegue deixar é de cerca de 0,384, o que derruba o teto para cerca de 142. É o melhor que o teorema consegue dizer. As rodadas em si ficam bem abaixo disso.

::: fold A prova completa, a forma usual com \(B\) e o separador mais folgado
**O enunciado como se costuma escrever.** Suponha que os exemplos \((\mathbf x_1, y_1), \dots, (\mathbf x_m, y_m)\) sejam separáveis, com a constante 1 já dentro de cada vetor. Aqui \(m\) é o número de exemplos. Seja \(R = \max_i \|\mathbf x_i\|\) e
\[ B = \min \{ \|\mathbf w\| \; : \; y_i \langle \mathbf w, \mathbf x_i \rangle \ge 1 \text{ para todo } i \in [m] \}. \]
Tip: De todas as listas de pesos que dão a cada exemplo um score com sinal de pelo menos 1, \(B\) é o comprimento da mais curta.

Em palavras: \([m]\) é a abreviação da lição 1 para \(\{1, \dots, m\}\); as chaves juntam os comprimentos de todos os vetores de pesos que dão a cada exemplo um score com sinal de pelo menos 1; \(B\) é o menor desses comprimentos. Nas nossas oito, \((-1, 2, -2)\) serve, então \(B \le 3\).

**Teorema.** O Perceptron para depois de no máximo \((RB)^2\) atualizações, e quando para, \(y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle > 0\) para todo \(i \in [m]\).

**Antes, uma desigualdade (Cauchy–Schwarz).** Para quaisquer vetores, \(\langle \mathbf u, \mathbf v \rangle \le \|\mathbf u\| \|\mathbf v\|\). Com \(\mathbf u = (-1, 2, -2)\) e a mensagem C, \((1, 4, 2)\): 3 contra \(3 \cdot 4.58 \approx 13.75\).

*Prova.* Se \(\mathbf v = \mathbf 0\), os dois lados são 0. Caso contrário, um comprimento ao quadrado nunca é negativo, então, para todo número \(s\): \(0 \le \|\mathbf u - s \mathbf v\|^2 = \|\mathbf u\|^2 - 2s \langle \mathbf u, \mathbf v \rangle + s^2 \|\mathbf v\|^2\). Escolha \(s = \langle \mathbf u, \mathbf v \rangle / \|\mathbf v\|^2\). Sobra \(0 \le \|\mathbf u\|^2 - \langle \mathbf u, \mathbf v \rangle^2 / \|\mathbf v\|^2\), então \(\langle \mathbf u, \mathbf v \rangle^2 \le \|\mathbf u\|^2 \|\mathbf v\|^2\), e tiramos a raiz quadrada. \(\blacksquare\)

Então \(\langle \mathbf u, \mathbf v \rangle / (\|\mathbf u\| \|\mathbf v\|)\) nunca passa de 1. É o cosseno do ângulo entre os dois vetores.

*Prova do teorema.* A última afirmação sai de graça: o Perceptron só para quando nenhum exemplo tem score com sinal 0 ou menos. O trabalho é mostrar que ele para mesmo. Fixe um \(\mathbf w^\star\) qualquer com \(y_i \langle \mathbf w^\star, \mathbf x_i \rangle \ge 1\) para todo \(i\). (Existe um. Pegue um separador qualquer e divida pelo menor score com sinal dele, que é o mínimo de um número finito de números positivos e, portanto, é positivo. Dividir por um número positivo não muda sinal nenhum, e o menor score com sinal passa a ser exatamente 1.) Suponha que já houve \(T \ge 1\) atualizações.

::: steps
O produto interno com \(\mathbf w^\star\) cresce pelo menos 1 a cada atualização. Se a atualização \(t\) usa o exemplo \(i\), então \(\langle \mathbf w^\star, \mathbf w^{(t+1)} \rangle - \langle \mathbf w^\star, \mathbf w^{(t)} \rangle = \langle \mathbf w^\star, y_i \mathbf x_i \rangle = y_i \langle \mathbf w^\star, \mathbf x_i \rangle \ge 1\).

Why: o produto interno é linear, e \(\mathbf w^\star\) foi escolhido para dar pelo menos 1 a todo exemplo.

Então \(\langle \mathbf w^\star, \mathbf w^{(T+1)} \rangle \ge T\). Some as \(T\) diferenças: cada valor intermediário aparece uma vez com mais e uma vez com menos e se cancela, sobrando o último valor menos o primeiro.

Why: o primeiro valor é \(\langle \mathbf w^\star, \mathbf 0 \rangle = 0\). Essa soma que se desmonta se chama soma telescópica.

O comprimento ao quadrado cresce no máximo \(R^2\) por atualização: \(\|\mathbf w^{(t)} + y_i \mathbf x_i\|^2 = \|\mathbf w^{(t)}\|^2 + 2 y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle + y_i^2 \|\mathbf x_i\|^2 \le \|\mathbf w^{(t)}\|^2 + R^2\).

Why: o exemplo \(i\) foi escolhido *porque* \(y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle \le 0\), então o termo do meio não soma nada positivo. E \(y_i^2 = 1\), com \(\|\mathbf x_i\| \le R\). Este é o único lugar em que a prova precisa que a gente só atualize quando erra.

Então \(\|\mathbf w^{(T+1)}\|^2 \le T R^2\), ou seja, \(\|\mathbf w^{(T+1)}\| \le \sqrt T R\).

Why: começamos com comprimento 0 e aplicamos o passo anterior \(T\) vezes.

Juntando: \(1 \ge \dfrac{\langle \mathbf w^\star, \mathbf w^{(T+1)} \rangle}{\|\mathbf w^\star\| \, \|\mathbf w^{(T+1)}\|} \ge \dfrac{T}{\|\mathbf w^\star\| \sqrt T R} = \dfrac{\sqrt T}{R \|\mathbf w^\star\|}\).

Why: a primeira desigualdade é Cauchy–Schwarz. A segunda deixa o numerador menor (pelo menos \(T\)) e o denominador maior (no máximo \(\|\mathbf w^\star\| \sqrt T R\)).

Então \(T \le (R \|\mathbf w^\star\|)^2\). (Se \(T = 0\), não há nada a provar.)

Why: reorganize a última linha e eleve ao quadrado.

A cota vale para todo \(\mathbf w^\star\) desse tipo, e portanto para o mais curto: \(T \le (RB)^2\). Cada volta do loop atualiza ou para, então o loop para.

Why: o conjunto da definição de \(B\) é fechado e não vazio, então tem um membro mais curto. (Você também pode dispensar esse fato e tomar o ínfimo das cotas, o maior número que não passa de nenhuma delas.)
:::

\(\blacksquare\)

Veja as duas contas e o cosseno na nossa rodada, com \(R^2 = 21\):

```python
X = [(1, 3, 0), (1, 1, 2), (1, 0, 0)]
Y = [1, -1, -1]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
good, w = (-1, 2, -2), [0, 0, 0]
for t, (x, y) in enumerate(zip(X, Y), start=1):
    w = [wj + y * xj for wj, xj in zip(w, x)]
    cos = dot(good, w) / (dot(good, good) * dot(w, w)) ** 0.5
    print(t, dot(good, w), dot(w, w), t * 21, round(cos, 3))
```

Ele imprime

```text
1 5 10 21 0.527
2 8 8 42 0.943
3 9 9 63 1.0
```

A segunda coluna nunca fica abaixo de \(t\), a terceira nunca passa de \(21t\), e o cosseno não pode passar de 1. Só não espere um progresso constante. Na ordem mais lenta das oito mensagens, cinco das quinze atualizações viram os pesos para *longe* de \(\mathbf w^\star\). As duas contas só prometem o longo prazo.

**A melhor margem.** Um **vetor unitário** \(\mathbf u\) é um vetor de comprimento 1, e para ele \(\gamma_{\mathbf u} = \min_i y_i \langle \mathbf u, \mathbf x_i \rangle\). Por que isso é uma distância? Com \(\mathbf u\) unitário, o ponto \(\mathbf x - \langle \mathbf u, \mathbf x \rangle \mathbf u\) está na fronteira (o score dele é 0), e o passo dali até \(\mathbf x\) vai reto na direção de \(\mathbf u\), em ângulo reto com a fronteira, então é o caminho mais curto. O comprimento do passo é \(|\langle \mathbf u, \mathbf x \rangle|\), o tamanho do score sem o sinal. Seja \(\gamma^\star = \sup_{\|\mathbf u\| = 1} \gamma_{\mathbf u}\), a maior margem entre todos os vetores unitários (\(\sup\) é o maior valor, ou o valor de que se chega perto, se nenhum o atinge).

**Afirmação.** \(B = 1/\gamma^\star\), então a cota se lê \(T \le (R/\gamma^\star)^2\).

*Prova.* Pegue um \(\mathbf u\) unitário com \(\gamma_{\mathbf u} > 0\). Então \(\mathbf u / \gamma_{\mathbf u}\) dá pelo menos 1 a todo exemplo e tem comprimento \(1/\gamma_{\mathbf u}\). Logo \(B \le 1/\gamma_{\mathbf u}\) (que é a forma do teorema com margem, vista de novo), e tomando o melhor \(\mathbf u\), \(B \le 1/\gamma^\star\). No outro sentido: pegue um \(\mathbf w\) qualquer que dê pelo menos 1 a todo exemplo, e seja \(\mathbf u = \mathbf w / \|\mathbf w\|\). Então \(\gamma_{\mathbf u} \ge 1/\|\mathbf w\|\), logo \(\gamma^\star \ge 1/\|\mathbf w\|\), ou seja, \(\|\mathbf w\| \ge 1/\gamma^\star\). Logo \(B \ge 1/\gamma^\star\). \(\blacksquare\)

Uma busca numa grade fina acha esse separador. Só a direção dos pesos importa, e a mensagem H obriga o termo de viés a ser negativo, então fixe o termo em \(-1\):

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
X = [(1,) + x for x, _ in S]

def margin(w):
    n = math.sqrt(sum(c * c for c in w))
    return min(y * sum(a * b for a, b in zip(w, x)) / n
               for x, (_, y) in zip(X, S))

grid = [(-1, a / 30, b / 30) for a in range(-180, 181)
        for b in range(-180, 181)]
best = max(grid, key=margin)
g = margin(best)
print([round(c, 3) for c in best], round(g, 3))
print(round(1 / g, 3), round(21 / g ** 2, 1))
```

Ele imprime

```text
[-1, 2.0, -1.333] 0.384
2.603 142.3
```

O separador mais folgado é \((-1, 2, -\tfrac43)\), com margem de cerca de 0,384, então \(B \approx 2.603\) e \((RB)^2 \approx 142.3\). Resolver exatamente o pequeno problema de otimização por trás de \(B\) dá o mesmo vetor.
:::

## Operações quer um número

O pessoal de *facilities* ficou feliz, mas operações ainda não. O Perceptron vai entrar na tarefa que roda toda noite, e operações fez uma pergunta antes de assinar: por quanto tempo o treino pode rodar? Não é quanto tempo levou quando você testou, é o máximo que ele pode levar *na vida*, em qualquer ordem em que as mensagens cheguem, escrito antes de o treino começar.

Um treino só não prova nada sobre a ordem de amanhã, mas o teorema prova. Ache uma reta que separe o lote de hoje à noite e calcule \((R/\gamma)^2\) para ela. Esse número é o **certificado** da sua reta: o teto que você assina embaixo. Ele vale para qualquer ordem. Vale também para qualquer outro lote que não vá além de \(R\) e que a sua reta separe com pelo menos a mesma margem. Sobre um lote que a sua reta não separa, o certificado não diz nada.

Abaixo está um lote novo de trinta mensagens, ainda com duas palavras, então várias delas caem no mesmo ponto. Você move uma reta, o laboratório mede a margem dela e calcula o certificado, e operações tem um orçamento. Uma reta que só separa costuma estourar o orçamento, então você precisa de uma com folga. Vá pelo número, não pelo olhômetro, e consiga a assinatura em três lotes seguidos.

[[lab-act2]]

## O que você tem agora

::: recap
- Um **semiespaço** dá a uma mensagem o score de uma votação ponderada das palavras mais um termo de viés, e responde com o sinal. Colar um 1 em cada mensagem transforma o termo de viés em mais um peso.
- O **Perceptron** aprende um semiespaço somando aos pesos cada mensagem de spam que errou e subtraindo cada mensagem ok que errou.
- Quando as mensagens são separáveis, ele para depois de no máximo \((R/\gamma)^2\) atualizações: raio sobre margem, ao quadrado, em qualquer ordem. É um teto, não uma previsão.
- A prova são duas contas: a concordância com um separador bom cresce pelo menos como \(T\), e o comprimento dos pesos, no máximo como \(\sqrt T\).
:::

Uma coisa a gente não disse: de quantas mensagens rotuladas um semiespaço precisa até dar para confiar nele? Se algum semiespaço nunca erra, é mais ou menos o número de palavras dividido pelo erro que você topa aceitar, tirando um fator de logaritmo. Os detalhes estão logo abaixo, na sobremesa.

## O próximo bug

O convite chegou, a tarefa da noite ganhou um limite assinado, e pela primeira vez ninguém estava reclamando. Aí a gerente de produto passou com o protótipo de uma caixa de entrada nova, que ordena as mensagens por quão suspeitas elas parecem.

“Spam ou ok é grosseiro demais”, ela disse. “Eu quero um número. Que parcela das pessoas apertaria ‘denunciar spam’ nesta aqui?”

O seu semiespaço calcula um número, o score, e depois joga tudo fora menos o sinal. Será que ele conseguiria prever uma porcentagem? E, se você traçar uma reta pelos dados para isso, dá para provar que nenhuma outra reta faz melhor? É o que vem agora.

## Ainda com fôlego?

Daqui para baixo é sobremesa, na ordem que você quiser, e nada é necessário para seguir adiante.

### O outro caminho: entregar para um solver

Existe um segundo jeito de achar um semiespaço que separa, e essa história começa com uma discussão.

::: talk
**Perceptron:** Eu aprendo com os meus erros. Um de cada vez, cinco linhas de código.

**Programa linear:** Eu não erro. Você me dá todas as condições de uma vez, e eu acho pesos que cumprem todas.

**Perceptron:** Com código dos outros.

**Programa linear:** Com código muito bom. Você demora quanto?

**Perceptron:** No máximo \((RB)^2\) atualizações.

**Programa linear:** E se \(B\) for astronômico?

**Perceptron:** Aí eu prefiro não falar sobre isso.
:::

Um **programa linear** pede que você deixe uma soma ponderada de incógnitas o maior possível, sem deixar outras somas ponderadas ficarem abaixo de certos valores. Os solvers gratuitos são rápidos na prática, e existem algoritmos com tempo de execução polinomial no número de condições, no número de incógnitas e nos bits usados para escrever os números. Achar um semiespaço que separa cabe nesse formato, depois de uma mudança de escala.

::: fold Transformando e-mail separável num programa linear, passo a passo
Em geral, um programa linear é
\[ \max_{\mathbf w \in \mathbb R^d} \; \langle \mathbf u, \mathbf w \rangle \quad \text{sujeito a} \quad A \mathbf w \ge \mathbf v. \]
Tip: Escolha as incógnitas que deixam a soma ponderada a maior possível, com todas as condições da lista ainda valendo.

Aqui \(\mathbf w\) guarda as incógnitas, \(A\) é uma **matriz** (uma tabela de números) com \(m\) linhas e \(d\) colunas, e \(\mathbf v \in \mathbb R^m\), \(\mathbf u \in \mathbb R^d\) são fixos. Um exemplo pequeno: ache dois pesos em que a mensagem A, \((3, 0)\), faça pelo menos 1 ponto e o convite \((1, 2)\) no máximo \(-1\), com o menor \(w_1\) que der.

::: formula
\[ \part{max}{\max_{\mathbf w}} \; \part{obj}{\langle \mathbf u, \mathbf w \rangle} \quad \text{sujeito a} \quad \part{cond}{\part{left}{A \mathbf w} \ge \part{right}{\mathbf v}}. \]

```python
A = [[3, 0], [-1, -2]]
v = [1, 1]
u = [-1, 0]

def value(w):
    Aw = <<left|[sum(a * c for a, c in zip(row, w)) for row in A]>>
    ok = <<cond|all(p >= q for p, q in zip(Aw, <<right|v>>))>>
    return <<obj|sum(p * q for p, q in zip(u, w))>> if ok else None

candidates = [(1, -1), (0.5, -1), (0.25, -1)]
print([value(w) for w in candidates])
print(<<max|max(value(w) for w in candidates[:2])>>)
```

```text
[-1, -0.5, None]
-0.5
```

- left: Um número por linha: o produto interno daquela linha com \(\mathbf w\).
  Here: \((1, -1)\) dá \((3, 1)\).
- right: Os lados direitos.
  Here: \((1, 1)\).
- cond: \(\ge\) entre listas compara entrada por entrada. Um \(\mathbf w\) que passa é chamado de **viável**.
  Here: \((1,-1)\) passa, \((0.25, -1)\) não.
- obj: A coisa que se quer grande. Com \(\mathbf u = (-1, 0)\), ela é \(-w_1\), então grande quer dizer \(w_1\) pequeno.
  Here: \(-1\) para \((1, -1)\).
- max: O maior valor entre todos os \(\mathbf w\) viáveis. O código só compara dois candidatos. Um solver procura em todos e acha \(-\tfrac13\), por exemplo em \(\mathbf w = (\tfrac13, -\tfrac23)\).
  Here: \(-0.5\) é só o melhor dos dois.
- all: Entre os pesos que passam em todos os testes de “pelo menos”, ache um que deixe a soma escolhida a maior possível.
  Here: dois dos três candidatos passam, e um solver se sairia melhor que os dois.
:::

As nossas condições, \(y_i \langle \mathbf w, \mathbf x_i \rangle > 0\), são estritas, e um programa linear quer \(\ge\). O conserto é mudar a escala.

**Afirmação.** Se \(S\) é separável, existe um \(\bar{\mathbf w}\) com \(y_i \langle \bar{\mathbf w}, \mathbf x_i \rangle \ge 1\) para todo \(i\). E qualquer vetor assim é uma hipótese ERM, quer dizer, uma com o menor número possível de erros em \(S\).

*Prova.* Pegue um separador \(\mathbf w^\star\) e seja \(\gamma = \min_i y_i \langle \mathbf w^\star, \mathbf x_i \rangle\). É o mínimo de um número finito de números positivos, então \(\gamma > 0\). Faça \(\bar{\mathbf w} = \mathbf w^\star / \gamma\). Para todo \(i\), \(y_i \langle \bar{\mathbf w}, \mathbf x_i \rangle = y_i \langle \mathbf w^\star, \mathbf x_i \rangle / \gamma \ge \gamma / \gamma = 1\). E o contrário também vale: um score com sinal de pelo menos 1 é positivo, então todo exemplo está certo. \(\blacksquare\)

Multiplicar os pesos por um número positivo nunca muda um sinal, então nunca muda a regra. Foi essa liberdade que a gente aproveitou.

Então faça \(A_{i,j} = y_i x_{i,j}\) (linha \(i\), coluna \(j\): a entrada \(j\) da mensagem \(i\), com o sinal trocado se a mensagem é ok), \(\mathbf v = (1, \dots, 1)\) e, como todo ponto viável é igualmente bom, \(\mathbf u = (0, \dots, 0)\). Aqui está a mudança de escala nas nossas oito, partindo de um separador cujo menor score com sinal é só 0,5:

```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
A = [[y * c for c in (1,) + x] for x, y in S]

def Aw(w):
    return [sum(a * wj for a, wj in zip(row, w)) for row in A]

w_star = (-0.5, 1.5, -1)
gamma = min(Aw(w_star))
w_bar = [wj / gamma for wj in w_star]
print(Aw(w_star))
print(gamma, w_bar)
print(Aw(w_bar))
```

Ele imprime

```text
[4.0, 1.5, 3.5, 1.0, 1.0, 1.5, 0.5, 0.5]
0.5 [-1.0, 3.0, -2.0]
[8.0, 3.0, 7.0, 2.0, 2.0, 3.0, 1.0, 1.0]
```

**Custo.** Montar \(A\) leva tempo e espaço \(O(md)\) (o O grande da lição 8: no máximo uma constante vezes \(m\) vezes \(d\)), e um solver de tempo polinomial precisa depois de um tempo polinomial em \(m\), em \(d\) e no número de bits. Qual polinômio depende do solver.
:::

A conta do Perceptron, para comparar: ele guarda um vetor só, então gasta \(O(d)\) de memória além dos dados. Cada passada procura um erro em tempo \(O(md)\), e há no máximo \((RB)^2\) atualizações, então são \(O(md(RB)^2)\) no total. Quando as mensagens não são separáveis, o Perceptron não para nunca, então código de verdade põe um limite no número de atualizações. Prever uma mensagem custa \(O(d)\) nos dois casos.

### De quantos rótulos uma votação ponderada precisa?

Os pesos são números reais, então a classe é infinita, e a ferramenta certa é a da lição 6a. Uma classe **fragmenta** (*shatter*) um conjunto de pontos quando consegue rotular o conjunto de todos os jeitos possíveis, e a **dimensão VC** dela é o tamanho do maior conjunto que ela fragmenta.

**Teorema (semiespaços homogêneos).** A dimensão VC dos semiespaços sem termo de viés em \(\mathbb R^d\) é \(d\).

**Teorema (semiespaços).** A dimensão VC de \(HS_d\), com termo de viés, é \(d + 1\).

::: fold As duas provas: um conjunto que é fragmentado, e por que um maior nunca é
*Prova do primeiro teorema.* **Um conjunto fragmentado de tamanho \(d\).** Seja \(\mathbf e_i\) o vetor todo zero, a não ser um 1 na posição \(i\). Dados rótulos quaisquer \(y_1, \dots, y_d\), tome \(\mathbf w = (y_1, \dots, y_d)\). Então \(\langle \mathbf w, \mathbf e_i \rangle = y_i\). Toda rotulagem é atingida.

**Nenhum conjunto de tamanho \(d + 1\).** Pegue \(d + 1\) vetores quaisquer \(\mathbf x_1, \dots, \mathbf x_{d+1}\) em \(\mathbb R^d\). Um fato da álgebra linear: mais de \(d\) vetores em \(\mathbb R^d\) são linearmente dependentes, então existem números \(a_i\), não todos zero, com \(\sum_i a_i \mathbf x_i = \mathbf 0\). Se precisar, troque o sinal de todos, para que algum \(a_i\) seja positivo. Ponha em \(I\) as posições com \(a_i > 0\) (não é vazio) e em \(J\) as com \(a_j < 0\) (pode ser vazio). Passe os termos negativos para o outro lado:

::: formula
\[ \part{lhs}{\sum_{i \in I} \part{ai}{a_i \mathbf x_i}} = \part{rhs}{\sum_{j \in J} \part{aj}{|a_j| \mathbf x_j}}. \]

```python
X = [(1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 1)]
a = (1, 1, 1, -1)

def add(rows):
    return tuple(sum(col) for col in zip((0, 0, 0), *rows))

I = [i for i in range(4) if a[i] > 0]
J = [j for j in range(4) if a[j] < 0]
left = <<lhs|add(<<ai|tuple(a[i] * c for c in X[i])>> for i in I)>>
right = <<rhs|add(<<aj|tuple(abs(a[j]) * c for c in X[j])>> for j in J)>>
print(left, right)
```

```text
(1, 1, 1) (1, 1, 1)
```

- ai: Um ponto vezes o seu peso positivo.
  Here: \(\mathbf e_1\), \(\mathbf e_2\), \(\mathbf e_3\), cada um vezes 1.
- lhs: Some só sobre as posições de \(I\).
  Here: \((1,1,1)\).
- aj: \(|a_j|\) é o tamanho de \(a_j\) sem o sinal.
  Here: \(1 \cdot (1,1,1)\).
- rhs: Some sobre \(J\).
  Here: \((1,1,1)\).
- all: Alguns dos pontos, com pesos positivos, somam o mesmo vetor que os outros, também com pesos positivos.
  Here: \(\mathbf e_1 + \mathbf e_2 + \mathbf e_3 = (1,1,1)\).
:::

Agora peça a rotulagem “\(+1\) em \(I\), \(-1\) em todo o resto” e suponha que \(\mathbf w\) a entregue. Então \(\langle \mathbf w, \mathbf x_i \rangle > 0\) em \(I\) e \(\langle \mathbf w, \mathbf x_j \rangle \le 0\) em \(J\). Tire o produto interno com \(\mathbf w\) dos dois lados da igualdade acima:
\[ 0 < \sum_{i \in I} a_i \langle \mathbf x_i, \mathbf w \rangle = \sum_{j \in J} |a_j| \langle \mathbf x_j, \mathbf w \rangle \le 0. \]
Tip: A mesma quantidade sai positiva contada de um jeito e zero ou menos contada do outro, o que não pode acontecer.
Formal: Produto interno de \(\mathbf w\) com os dois lados da dependência; \(I\) não é vazio.

A esquerda é positiva porque \(I\) tem pelo menos um termo e todos os termos dele são positivos. A direita é no máximo 0 (uma soma vazia é 0). Então \(0 < 0\), o que é absurdo, e essa rotulagem não tem como sair. \(\blacksquare\)

[[diagram:vc]]

*Prova do segundo teorema.* **Um conjunto fragmentado de tamanho \(d + 1\):** \(\mathbf 0, \mathbf e_1, \dots, \mathbf e_d\). Dados os rótulos \(y_0\) para \(\mathbf 0\) e \(y_i\) para \(\mathbf e_i\), tome \(b = y_0/2\) e \(w_i = y_i - y_0/2\). O score em \(\mathbf 0\) é \(y_0/2\), com sinal \(y_0\). Em \(\mathbf e_i\), ele é \(w_i + b = y_i\).

**Nenhum conjunto de tamanho \(d + 2\):** se \(HS_d\) fragmentasse \(d + 2\) pontos, cole um 1 em cada um. Todo \((\mathbf w, b)\) vira um semiespaço homogêneo \((b, \mathbf w)\) com os mesmos scores. Então os semiespaços homogêneos em \(\mathbb R^{d+1}\) fragmentariam \(d + 2\) pontos, o que contraria o primeiro teorema. \(\blacksquare\)

O Python confere as 16 rotulagens para \(d = 3\):

```python
import itertools

d = 3
X = [(0,) * d] + [tuple(int(i == j) for j in range(d))
                  for i in range(d)]
sign = lambda a: 1 if a > 0 else -1
for y in itertools.product((1, -1), repeat=d + 1):
    b = y[0] / 2
    w = [yi - b for yi in y[1:]]
    h = [sign(sum(p * q for p, q in zip(w, x)) + b) for x in X]
    assert h == list(y)
print(2 ** (d + 1), "labellings, all achieved")
```

Ele imprime `16 labellings, all achieved` (16 rotulagens, todas atingidas).
:::

Então trinta palavras dão dimensão VC 31, e o teorema da lição 6a transforma isso em rótulos. Escreva \(\varepsilon\) para o risco verdadeiro que você topa aceitar (a fração de e-mail novo que a regra erra) e \(\delta\) para a chance de um lote azarado de exemplos. No caso separável, existem constantes \(C_1, C_2\) com

::: formula
\[ \part{low}{C_1 \frac{(d + 1) + \log(1/\delta)}{\varepsilon}} \le \part{m}{m_{HS_d}(\varepsilon, \delta)} \le \part{up}{C_2 \frac{(d + 1) \log(1/\varepsilon) + \log(1/\delta)}{\varepsilon}}. \]

```python
import math

d, eps, delta = 30, 0.1, 0.05
lower = <<low|((d + 1) + math.log(1 / delta)) / eps>>
upper = <<up|((d + 1) * math.log(1 / eps) + math.log(1 / delta)) / eps>>
<<m|print(round(lower, 1), round(upper, 1))>>
```

```text
340.0 743.8
```

- low: Nenhum aprendiz se vira com menos que isso. \(\log\) é o logaritmo natural.
  Here: \(C_1\) vezes 340.
- m: A **complexidade amostral** da lição 3: os exemplos rotulados necessários para que, com probabilidade pelo menos \(1 - \delta\), o risco verdadeiro seja no máximo \(\varepsilon\). O código imprime as duas frações que a cercam.
  Here: em algum lugar entre as duas.
- up: O ERM nunca precisa de mais. O Perceptron e o programa linear são os dois ERM quando as mensagens são separáveis.
  Here: \(C_2\) vezes 743,8.
- all: Os rótulos necessários são mais ou menos a dimensão VC sobre a acurácia, tirando um logaritmo e uma constante.
  Here: centenas de rótulos para trinta palavras, vezes constantes que o teorema não diz quais são.
:::

### Onde o pessoal escorrega

**“O Perceptron precisa de cerca de \((RB)^2\) atualizações.”** Não: precisa de no máximo isso. Nas nossas oito mensagens, a melhor promessa é 142, e a mais lenta das 40.320 ordens faz 15.

**“Qualquer separador certifica \((RB)^2\).”** Não: um separador que você tem em mãos certifica \((R/\gamma)^2\) com a margem *dele*, e o número pode ser bem maior. \((-1, 2, -2)\) dá 189, \((-0.5, 1.5, -1)\) dá 294. Só o mais folgado dá \((RB)^2\).

**“Semiespaços são fáceis de aprender.”** Os separáveis são, e, se vale a realizabilidade da lição 2 (algum semiespaço nunca erra em mensagem nenhuma), os seus exemplos são sempre separáveis. Sem separabilidade, achar o semiespaço com menos erros é computacionalmente difícil, e o pessoal troca a coisa que se minimiza. Mais adiante a gente também vai trocar.

**“O termo de viés é o viés indutivo.”** Não: é a mesma palavra para ideias diferentes. O termo de viés é um peso, e o viés indutivo é a sua decisão de procurar entre os semiespaços.

### Teste o que ficou

Escreva uma resposta com um motivo antes de abrir.

**1. Um colega tira a constante 1 “para economizar memória”.** O Perceptron agora roda nas contagens cruas das duas palavras, sem termo de viés. A mensagem vazia H, \((0, 0)\), rotulada ok, está nos dados de treino. O que acontece, e o que a cota de erros diz?

::: fold Confira a resposta da pergunta 1
H faz 0 pontos com quaisquer pesos, então o score com sinal dela é 0 para sempre, e ela é sempre um erro para o aprendiz. Atualizar com ela não soma nada, e o loop não termina nunca, seja qual for a ordem. A regra pode até classificar H certo, já que um score 0 conta como ok, mas o treino não aceita 0. Nenhuma escolha de pesos dá a H um score com sinal acima de zero, então os dados não são separáveis, o conjunto da definição de \(B\) é vazio e o teorema não promete nada. O teorema não está quebrado, o que falhou foi a premissa. Deixe o 1.
:::

**2. Um Perceptron mais exigente** também atualiza com mensagens que ele acerta, mas com score com sinal abaixo de 1. Onde a prova usa o “só atualize quando errar”, e que cota essa variante ganha?

::: fold Confira a resposta da pergunta 2
Só no passo do comprimento ao quadrado, em que o termo do meio \(2 y_i \langle \mathbf w, \mathbf x_i \rangle\) é jogado fora. O passo da concordância com \(\mathbf w^\star\) nunca precisa disso. Na variante, o termo do meio fica abaixo de 2, então o comprimento ao quadrado cresce no máximo \(R^2 + 2\). Aí \(T \le \|\mathbf w^\star\| \sqrt{T (R^2 + 2)}\), o que dá \(T \le B^2 (R^2 + 2)\): cerca de 155,9 aqui, contra 142,3. Em troca, quando ela para, todo exemplo tem score com sinal de pelo menos 1.
:::

**3. Alguém propõe \((-3, 5, -4)\)** como a reta a certificar para as oito mensagens. Ela separa as oito? O que ela certifica, e você entregaria essa reta para operações?

::: fold Confira a resposta da pergunta 3
Os scores com sinal são 12, 3, 9, 2, 6, 7, 5, 3, todos positivos. O menor é 2 e o comprimento ao quadrado é 50, então a reta certifica \(21 \cdot 50 / 4 = 262.5\). É uma promessa verdadeira, só que frouxa. Entregue \((-1, 2, -2)\), com 189, ou a mais folgada, com 142,3.
:::

### O código, e mão na massa

::: fold Mão na massa: os dois aprendizes
O pseudocódigo. Cada vetor já vem com a constante 1, então tem \(n = d + 1\) entradas: o número de pesos desconhecidos.

```
HalfspaceLP(S):
  for i = 1..m:
    for j = 1..n:
      A[i][j] ← y_i · x_{i,j}
  v ← (1, ..., 1);  u ← (0, ..., 0)
  w ← LPSolve(maximize ⟨u, w⟩ sujeito a A w ≥ v)
  return h(x) = sign(⟨w, x⟩)

Perceptron(S):
  w ← (0, ..., 0)
  loop:
    if algum i tem y_i · ⟨w, x_i⟩ ≤ 0:
      w ← w + y_i · x_i
    else:
      return h(x) = sign(⟨w, x⟩)
```

Agora preencha as funções, só com a biblioteca padrão:

```python
import itertools

S8 = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
      ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
S10 = S8 + [((2, 1), -1), ((1, 2), 1)]

def lift(x): ...
def lp_matrix(S): ...
def lp_vertex_solve(A, v): ...
def perceptron(S, max_updates=10_000): ...
def certified_bound(S, w): ...

if __name__ == "__main__":
    A, v, u = lp_matrix(S8)
    assert A[0] == [1, 3, 0] and A[4] == [-1, -1, -2]
    assert v == [1] * 8 and u == [0, 0, 0]
    w = lp_vertex_solve(A, v)
    assert all(sum(a * c for a, c in zip(r, w)) >= 1 - 1e-9
               for r in A)
    assert perceptron(S8) == ([-1, 2, -2], 3)
    assert abs(certified_bound(S8, (-1, 2, -2)) - 189) < 1e-9
    assert abs(certified_bound(S8, (-0.5, 1.5, -1)) - 294) < 1e-9
    assert perceptron(S10) is None
    assert lp_vertex_solve(*lp_matrix(S10)[:2]) is None
```

1. `lift(x)` põe a constante 1 na frente. `lp_matrix(S)` devolve \(A\), \(\mathbf v\) e \(\mathbf u\) como listas.
2. `perceptron` conserta o primeiro erro na ordem da lista, devolve `(w, T)`, com `w` como lista, e devolve `None` depois de fazer `max_updates` atualizações sem separar. `S10` acrescenta duas mensagens em que os usuários discordam.
3. `certified_bound(S, w)` devolve \((R \|\mathbf w\| / \min_i y_i \langle \mathbf w, \mathbf x_i \rangle)^2\). Convença-se de que multiplicar \(\mathbf w\) por um número positivo não muda o resultado.
4. `lp_vertex_solve` é um solver minúsculo: se algum \(\mathbf w\) cumpre todas as condições e as linhas de \(A\) geram o espaço, então algum canto também cumpre, um canto em que \(n\) condições independentes valem com igualdade. Teste todo conjunto de \(n\) linhas, resolva essas \(n\) equações por eliminação de Gauss e devolva a primeira solução que passa nas \(m\) condições, ou `None`. Quantos conjuntos ele pode ter que testar, e por que isso é inviável com trinta palavras?
5. Embaralhe `S8` cem vezes e anote os números de atualizações. Alguma ordem chega perto de 142?
:::

::: fold Respostas das duas perguntas da lista
Item 4: até \(\binom{m}{n}\) conjuntos, o número de jeitos de escolher \(n\) linhas entre \(m\). Com trinta palavras, \(n = 31\), e com só 100 mensagens já são cerca de \(10^{25}\) conjuntos. Item 5: não. Em todas as 40.320 ordens, o máximo é 15.
:::

### Problemas

**Problema 1: dá para o teto ser justo?** Nas nossas oito mensagens, o Perceptron não chegou nem perto do teto. Será que ele chega algum dia? Escolha um número \(m\) qualquer. Invente um vocabulário de \(d\) palavras, \(m\) mensagens \(\mathbf x_i\) de comprimento no máximo 1, com rótulos \(y_i\), e pesos bons \(\mathbf w^\star\) com \(\|\mathbf w^\star\|^2 = m\) e todo \(y_i \langle \mathbf w^\star, \mathbf x_i \rangle\) pelo menos 1. Com isso, \((RB)^2 \le m\). Agora faça de um jeito que o Perceptron, rodando nesses vetores como estão, precise das \(m\) atualizações inteiras.

::: fold Dica do problema 1
Dê a cada exemplo uma direção só dele.
:::

::: fold Solução do problema 1
Tome \(d = m\), faça \(\mathbf x_i\) todo zero, a não ser um 1 na posição \(i\), todos os rótulos \(+1\) e \(\mathbf w^\star = (1, \dots, 1)\). Então \(R = 1\), \(\|\mathbf w^\star\|^2 = m\), e todo score com sinal com \(\mathbf w^\star\) é 1. Partindo do zero, uma atualização com \(\mathbf x_i\) só muda a posição \(i\). Então uma mensagem ainda não usada continua com score 0, o que é um erro. Cada exemplo precisa da própria atualização, em qualquer ordem: \(m\) atualizações, e aí todos os scores são 1 e o algoritmo para. Como \(m \le (RB)^2 \le m\), a cota é atingida exatamente.
:::

**Problema 2: o filtro “parece com este” (a parte b é mais difícil).** Alguém propõe uma regra diferente: guarde um modelo \(\mathbf v\) e marque como spam (rótulo 1) toda mensagem a uma distância no máximo \(r > 0\) dele, ou seja, quando \(\|\mathbf x - \mathbf v\| \le r\). Todo o resto recebe 0. Os geômetras chamam isso de bola. Quantas mensagens regras assim conseguem fragmentar? (a) Dê a cada mensagem um número a mais, o próprio comprimento ao quadrado: \(\phi(\mathbf x) = (\mathbf x, \|\mathbf x\|^2)\). Mostre que tudo o que as bolas fragmentam os semiespaços fragmentam depois de \(\phi\), e tire daí um teto para a dimensão VC. (Aqui, conte um score exatamente 0 como \(+1\).) (b) Ache \(d + 1\) pontos que as bolas fragmentam, de modo que \(d + 1 \le \mathrm{VCdim} \le d + 2\).

::: fold Dicas do problema 2
(a) Eleve ao quadrado os dois lados de \(\|\mathbf x - \mathbf v\| \le r\) e separe os termos: quais envolvem \(\|\mathbf x\|^2\), quais são lineares em \(\mathbf x\), quais são constantes? (b) Ponha todos os pontos na esfera de raio 1, onde \(\|\mathbf x\|^2\) é sempre 1.
:::

::: fold Solução do problema 2
(a) \(\|\mathbf x - \mathbf v\|^2 \le r^2\) diz que \(\langle (2 \mathbf v, -1), \phi(\mathbf x) \rangle + (r^2 - \|\mathbf v\|^2) \ge 0\): um semiespaço com termo de viés em \(\mathbb R^{d+1}\). Então toda rotulagem que uma bola produz, um semiespaço produz nas imagens. A escolha \(\operatorname{sign}(0) = +1\) não muda a dimensão VC: trocar o sinal dos pesos e depois o de todos os rótulos transforma uma convenção na outra, e trocar todos os rótulos mantém fragmentado um conjunto fragmentado. Logo a dimensão VC das bolas é no máximo a de \(HS_{d+1}\), que é \(d + 2\).

(b) Pegue os vértices de um simplexo regular, \(d + 1\) pontos de comprimento 1 que não ficam todos num mesmo hiperplano (para \(d = 2\), um triângulo equilátero). Com \(\|\mathbf x\| = 1\), estar na bola quer dizer \(\langle \mathbf v, \mathbf x \rangle \ge c\), em que \(c = (1 + \|\mathbf v\|^2 - r^2)/2\). Dê os rótulos \(t_i = \pm 1\). Os vetores \((1, \mathbf x_i)\) são independentes, então dá para resolver \(\langle \mathbf v, \mathbf x_i \rangle - c = t_i\) exatamente. Aí \(r^2 = 1 + \|\mathbf v\|^2 - 2c\), e \(\|\mathbf x_i - \mathbf v\|^2 = r^2 - 2 t_i\). Se algum \(t_i = +1\), isso dá \(r^2 \ge 2\), um raio de verdade. Se todo \(t_i = -1\), tome a bola de raio \(\tfrac12\) em volta da origem, que não contém nenhum deles. Então todas as rotulagens são atingidas: \(\mathrm{VCdim} \ge d + 1\).
:::
