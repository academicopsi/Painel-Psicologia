# Arquivo Vivo · regras para conteúdo novo

Site da turma de Psicologia (Afya Unigranrio Barra), criado e mantido por Thiago Monteiro. O site oficial é o `index.html` da raiz; o conteúdo do 1º semestre fica em `conteudo/1-periodo.js` (ao mudar esse arquivo, suba `P1_VERSAO` no `index.html`).

Toda questão, simulado ou ferramenta nova segue as regras abaixo. Antes de publicar, rode:

```
node _ferramentas/validar-conteudo.js
```

Erros (✗) precisam ser corrigidos. Avisos (!) pedem leitura humana.

## Correção

### Questões objetivas (simulados, estilo prova, classificação)
- Critério sempre objetivo: uma única alternativa correta, sem margem de interpretação.
- Estilo prova: 5 alternativas, sem repetidas; asserção-razão (com "PORQUE") leva `fixa:true`, e só ela. Cada disciplina tem 40 questões no estilo prova.
- Todo gabarito tem explicação (`w` ou `explicacao`) que diga por que a certa está certa, e não só o nome do conceito.
- Em exercícios de classificação, a situação precisa caber em uma só categoria. Se dois rótulos forem defensáveis, reescreva a situação (foi o caso da coleira do cachorro em "Reforço ou Punição?").
- Respostas numéricas aceitam vírgula ou ponto e usam tolerância; o campo é `type="text" inputmode="decimal"`, nunca `type="number"`.

### Respostas abertas (discursivas, roteiros, treinos, conversor)
- Nunca comparar texto de forma literal nem por palavra-chave exata.
- Usar o avaliador por conceitos do site, `window.AVA` (`AVA.analisar(texto, criterios, tema)` e `AVA.html(analise, {caso, exemplo, texto, modelo})`). Ele aceita sinônimos, variações da palavra e siglas por extenso.
- Cada critério deve descrever um conceito verificável no texto. Critérios genéricos ("explicou corretamente", "do slide") não podem ser checados: escreva o conceito em si.
- A resposta modelo precisa cobrir todos os critérios (o validador confere).
- Resultados numéricos nos critérios usam a forma `T = 30%`, para que o número seja conferido junto da grandeza.
- O feedback sempre explica, nesta ordem: 1. o que o aluno acertou; 2. o que faltou; 3. qual conceito precisa ser compreendido; 4. como melhorar.
- Quando não der para saber com segurança (resposta curta, palavras muito diferentes), não dar veredito: mostrar orientação e permitir comparar com a resposta modelo. A análise é "orientação, não nota"; quem marca os critérios é o aluno.
- Resposta cientificamente errada não vira certa por conter as palavras esperadas. Erros conceituais conhecidos ficam na lista `ERROS` do AVA. Ao criar conteúdo de um tema novo, inclua ali os erros típicos desse tema, com a explicação do conceito. Com um erro detectado, nenhum critério aparece como presente.
- No Conversor de linguagem científica, cada frase nova precisa do seu núcleo em `CONV_NUCLEO` (mesma ordem de `FRASES`), e a sugestão precisa manter toda a informação da frase original.

## N1 e N2 (a partir do 3º semestre)
- Todo conteúdo novo (resumo, parte de simulado, exercício, discursiva) é marcado com a prova a que pertence: N1, N2 ou as duas.
- Cada disciplina tem dois simulados distintos, e um não é menor que o outro:
  - **Estilo prova:** 40 questões por prova (40 da N1 e 40 da N2), no formato da prova.
  - **Geral:** organizado por tema, sem limite de questões. "Geral" quer dizer que não segue o formato da prova, não que vale menos.
- Cada disciplina tem questões das duas provas, para que a separação seja igual em todas. Sem isso, não se mostra N1/N2 em nenhuma.
- O simulado abre por "Começar" (rodada curta pelo que a pessoa mais erra); escolher tema fica recolhido. Não acrescentar botões ao card.

## Resumos (cards)
- Cada card é um tema: o tema vai no título, e os resumos daquele tema aparecem dentro dele, um por linha numerada (01, 02…), como em "DNA e tradução". Vale para todas as disciplinas, inclusive cards com um resumo só.
- Os resumos de um tema podem vir de arquivos diferentes (`itens: [[id, aba], …]`); os nomes das linhas podem ser ajustados com `nomes`.
- Materiais em outros sites da mesma disciplina ficam num card só, um link por linha.

## Escrita
- Conteúdo fiel ao material das aulas (resumos, slides, estudos dirigidos).
- "para", nunca "pra". Poucos emojis.
- Manter a identidade visual (petróleo e ocre, títulos em serifa) e conferir visualmente antes e depois de qualquer mudança de layout.

## Publicação
- Commits com `git -c user.name=academicopsi -c user.email=academicopsi@users.noreply.github.com`.
- Nunca colocar no repositório a chave da conta de serviço do Firebase.
