# Proposta de fluxos de interação — PPA + MPF

**Base:** `04-arquitetura.md` (aprovada), `02-visao-de-experiencia.md`, `03-benchmark.md`  
**Data:** 13/12/2026  
**Escopo:** redesenhar *como* a pessoa usa o que já existe. Sem telas, métricas ou regras novas. **Não implementar neste passo.**

Contrato de interação (vale em todos os fluxos):

1. **Um recorte** na casca (chips). Aplicar, substituir ou remover um chip atualiza números e listas **sem mudar de etapa**.  
2. **Clique primário previsível:** no agregado (categoria, faixa, célula) → afunila o recorte ou o refino; no SKU da lista → abre evidência; destinos extra são links nomeados.  
3. **Pilha de contexto:** jornada + etapa de origem + recorte + refino da lista + SKU selecionado. Voltar desempilha um nível, não vai ao home.  
4. **A UI só responde o que o estado faz.**  
5. **Iniciante** permanece na jornada; **avançado** usa “Neste recorte” sem perder a pilha.

**Comparação de períodos:** o produto **não tem** série do recorte na jornada. Não há fluxo de “este mês vs anterior”. Abaixo, o fluxo 8 registra isso e aponta as comparações que *existem*. Inventar período quebraria a visão.

---

## Redução de passos e preservação de contexto

| Situação hoje | Passos típicos | Proposta | Contexto que se preserva |
| --- | --- | --- | --- |
| Recortar categoria e decidir | Abrir filtros → categoria → ir a riscos → **de novo** select categoria → achar SKU | Clique na linha da tabela → já em Decisão naquela categoria | Recorte grupo 1 |
| Entender um SKU | Scroll pirâmide + lentes + lista → clicar → evidência abaixo da dobra | Lista + evidência lado a lado (desktop); SKU preso ao topo (estreito) | SKU + refino |
| Ver mapa e voltar a decidir | Outras leituras → mapa → trilha ou toggle (recorte pode divergir) | Neste recorte → mapa → Levar à Decisão / Voltar ao diagnóstico | Recorte + origem |
| Confirmar alavanca que não é manter/sair | Sair da etapa 2 para `/acoes` (segunda casa) | Playbook como profundidade da Decisão; aceite continua no mesmo contexto | Recorte + SKU |
| Simular e confirmar | Fila de ações → simulação → voltar à fila (não à etapa 2) | Simular saída a partir da Decisão → voltar à Decisão com os mesmos SKUs | Seleção + recorte |
| Trocar PPA/MPF | Toggle navega ao início da outra jornada | Toggle troca a trilha; chips permanecem | Recorte grupo 1 |
| Limpar análise | Limpar filtros (página) e chips locais da etapa 2 à parte | Limpar recorte (grupo 1) ≠ limpar refino (grupo 2), ações nomeadas | O outro grupo não some |

Não se remove etapa de negócio. Removem-se **remontagens** de filtro, **CTAs duplicados** e **destinos que resetam a pilha**.

---

## Estado compartilhado (não é tela)

| Camada | Contém | Quem escreve | Quem lê |
| --- | --- | --- | --- |
| Recorte (grupo 1) | Marca-mãe, categoria, marca, papel, SKU | Casca, clique na tabela de categorias, cascata | Quase todas as telas |
| Refino (grupo 2) | Faixa pirâmide, família, aba, lente, busca, ordem | Decisão (visual e “refinar”) | Só lista da Decisão |
| Seleção | SKU aberto, lote, SKUs da simulação | Decisão / simulação | Painel, ficha, simulação |
| Origem | Etapa/visão de onde veio | Navegação | Botão Voltar |
| Decisões da sessão | `confirmed` já existente | Aceite na Decisão (e playbook) | Confirmadas, consenso, projeção (quando a cópia for honesta) |

---

## Fluxo 0 — Recorte: aplicar, substituir, remover

Atenção especial a filtros.

### Objetivo
Ver o portfólio no recorte certo (marca, categoria, papel, SKU) e saber o que está ligado.

### Entrada
Qualquer tela da jornada PPA/MPF (exceto Governança, que não filtra SKUs). Chips visíveis na casca.

### Informações
- Chips dos valores ativos + “N de M SKUs neste recorte”.  
- Painel do recorte (os cinco campos já existentes) ao expandir.  
- Definição: o recorte vale para âncora, mixes, listas e leituras filhas.

### Ações
- Escolher valor (cascata marca-mãe → marca já existe).  
- Remover **um** chip.  
- **Limpar recorte** (grupo 1).  
- Iniciante: clicar categoria na tabela (fluxo 1) em vez de abrir o painel.  
- Avançado: combinar marca-mãe + papel + busca de SKU.

### Respostas da interface
- Chips e N/M atualizam na hora.  
- Números da etapa atual recalculam no mesmo sítio.  
- Grupo 2 (refino) **não** é apagado ao mudar grupo 1, salvo se ficar inválido (família que não existe na categoria — já há reset semelhante hoje).  
- Governança: chips desabilitados + texto “esta etapa lê decisões, não o recorte de SKUs”.

### Aprofundamento
O recorte segue para mapa, árvore, ciclo, Decisão, MPF.

### Retorno
Remover chip ou Limpar recorte volta ao universo anterior **na mesma etapa**. Não há “voltar filtro” extra: o chip *é* o histórico visível.

### Passos a menos
Não abrir `<details>` para saber se há filtro; não repetir categoria na etapa 2.

---

## Fluxo 1 — Diagnóstico rápido (PPA 1)

### Objetivo
Saber se o recorte está saudável e **onde** aprofundar.

### Entrada
Abertura do módulo; trilha **Diagnóstico**; toggle Ativo (PPA).

### Informações
- H1 = pergunta da etapa.  
- Âncora: score médio com escala; GMV e SKUs como apoio.  
- Alertas dos pilares ops / canais / ciclo (o âncora cobre saúde).  
- Mix de saúde; tabela por categoria (SKUs, GMV, score, % fracos).  
- “Neste recorte” recolhido: mapa, árvore, ciclo, por categoria.

### Ações
- Hover no âncora/alerta: definição (o que é, unidade, corte).  
- Clique no mix: **highlight** da classe; tabela não some.  
- Clique na linha da categoria: grava recorte + vai à **Decisão**.  
- CTA único: Seguir para Decisão (recorte atual, sem categoria extra).  
- Neste recorte: abrir mapa / árvore / ciclo.  
- Alerta de ciclo: atalho para ciclo de vida (destino já existe).

### Respostas
- Highlight sincroniza mix e linhas da tabela.  
- Clique na categoria: chip “Categoria: X” + navegação para Decisão com lista já no recorte.  
- Sem empty mudo se N = 0: mensagem + Limpar recorte (já previsto no diagnóstico).

### Aprofundamento
Mapa ABC, árvore, ciclo, página por categoria; depois Decisão.

### Retorno
Da leitura filha: **Voltar ao diagnóstico** (origem + recorte). Mix: segundo clique ou “limpar destaque” restaura sem sair da etapa.

### Iniciante / avançado
Iniciante: âncora → tabela → clique. Avançado: chips + neste recorte sem tutorial.

---

## Fluxo 2 — Decidir com explicabilidade (PPA 2) — caminho feliz

### Objetivo
Entender a recomendação, ver exceção e confirmar ou fazer override.

### Entrada
Trilha **Decisão**; clique da tabela (fluxo 1); “Levar à Decisão” no mapa; voltar da ficha/simulação.

### Informações
- Pirâmide do recorte (SKUs, GMV, exceções por faixa) — largura fiel ao dado (visão).  
- Abas Riscos / Oportunidades / Fila (já existem).  
- Lista: nome, saúde, ação, exceção se houver (menos badges na linha).  
- Painel: evidências, exceções, data/perda, família lado a lado, aceite.  
- Empty do painel só na primeira visita sem seleção: uma linha de instrução.

### Ações
- Clique na faixa da pirâmide: **refino grupo 2** (filtra a lista; pirâmide permanece com highlight). Segundo clique na faixa ativa: tira o refino.  
- Clique no SKU: seleciona (evidência).  
- Confirmar recomendação / escolher outra alavanca + justificar se divergir (já existe).  
- Fila: checkbox + confirmar recomendados em lote.  
- Refinar lista (recolhido): busca, ordem, lentes, família, nichos.  
- Links: Ficha completa · Simular saída · Playbook de alavancas · Confirmadas.

### Respostas
- Lista e painel mostram o mesmo SKU (`is-selected`).  
- Confirmar: marca na linha + entra em `confirmed` (sessão).  
- Override: mesmo painel; não abre outra etapa.  
- Pirâmide e lista usam o mesmo recorte grupo 1; faixa é grupo 2.

### Aprofundamento
Ficha, simulação, playbook, lentes (avançado).

### Retorno
- CTA da jornada: Governança (não compete com Voltar).  
- Voltar ao diagnóstico: recorte grupo 1 intacto; grupo 2 pode persistir na Decisão até Limpar refino.  
- Da ficha/simulação: Voltar à Decisão com o mesmo SKU/lote.

### Passos a menos
Sem remontar categoria; sem ir a `/acoes` para o aceite padrão; evidência sem scroll longo no desktop.

---

## Fluxo 3 — Playbook e lote (profundidade da Decisão)

### Objetivo
Aplicar alavanca além de manter/desativar, em um ou vários SKUs.

### Entrada
Na Decisão: **Playbook de alavancas** (`/acoes`). Não aparece na trilha.

### Informações
As que a página já tem: famílias de ação, glossário, lista, lote, justificativa.

### Ações
As já existentes (filtrar família, selecionar, lote, ir à simulação). Aceite grava o **mesmo** `ConfirmedActionsContext`.

### Respostas
Confirmação visível na lista do playbook e, ao voltar, na Decisão.

### Aprofundamento
Simulação a partir da seleção (já existe `navigate` com `skuIds`).

### Retorno
**Voltar à Decisão** (origem), não para um menu de “decisões”. Recorte + seleção de lote, se ainda válida.

### Iniciante / avançado
Iniciante pode ignorar este fluxo. Avançado entra só quando a alavanca não cabe na etapa 2.

---

## Fluxo 4 — Simular impacto de saída

### Objetivo
Ver GMV em risco, descarte, margem e data **antes** de confirmar saída.

### Entrada
Link **Simular saída** na Decisão (SKU ou lote); ou do playbook (já existe).

### Informações
KPIs e tabela de impacto já existentes; promo; pool de SKUs.

### Ações
Toggle de SKU, promo, atalhos já existentes. **Não** confirmar desativação aqui (a casa de aceite é a Decisão) — a simulação continua sendo análise; o botão de confirmar, se existir hoje na origem, permanece na Decisão ao voltar.

### Respostas
Totais recalculam. Recorte grupo 1 limita o pool; seleção da simulação é grupo 3.

### Aprofundamento
Abrir ficha de um SKU da tabela (link já usado em outras listas).

### Retorno
**Voltar à Decisão** com os SKUs da simulação selecionáveis na fila. Origem da pilha = Decisão (ou playbook, se veio de lá).

### Passos a menos
Não passar pela fila de ações para simular um SKU já aberto na etapa 2.

---

## Fluxo 5 — Ficha do SKU

### Objetivo
Máximo detalhe (canais, ciclo, substitutos, evidência completa).

### Entrada
**Ficha completa** no painel da Decisão (já existe `/sku/:id`).

### Informações
Conteúdo atual da ficha; H1 = nome do SKU, não a pergunta da etapa 2.

### Ações
As já existentes (explicabilidade, substitutos). Aceite na ficha **pode permanecer** (já existe) para não perder função; a IA considera a Decisão a casa *primária* — se confirmar na ficha, a linha na Decisão reflete ao voltar.

### Respostas
Mesmo contrato de `confirmed`.

### Aprofundamento
Não há nível abaixo desta ficha no produto atual.

### Retorno
**Voltar à Decisão** (origem), com o SKU ainda selecionado. Evitar só “voltar a riscos” genérico se a origem foi o mapa.

---

## Fluxo 6 — Cruzar dimensões (árvore) e mapa ABC

Atenção especial a cruzamento e interpretação de gráfico.

### Objetivo
Ver o recorte em outro corte (papel → saúde → categoria, etc.) ou na concordância saúde × ABC, **sem** montar um Explore.

### Entrada
Diagnóstico → Neste recorte → **Árvore** ou **Mapa**. Avançado pode ir direto; o recorte já está nos chips.

### Informações
- Mapa: matriz + lista da célula (já existe). Eixo ABC e saúde rotulados; tooltip: o que é a célula (rótulo Ouro A, etc.).  
- Árvore: presets, path, nós, detalhe do nó (já existe). Tooltip do nó deixa de ser só `title`: resumo visível no painel (o dado já é calculado em `diagnoseNode`).

### Ações
- Mapa: clique na célula = seleciona (lista da célula); segundo clique desfaz. **Levar à Decisão** aplica o sentido da célula como refino/interpretação na lista (saúde/ABC já estão no SKU — a lista da Decisão abre no recorte grupo 1; a célula informa a leitura, sem inventar filtro ABC no FilterContext se não existir: a pessoa leva os SKUs *vistos* ou o recorte atual).  
  *Honestidade:* o `FilterContext` atual **não** tem campo ABC. **Levar à Decisão** preserva grupo 1 e pode passar `state` com ids da célula (padrão já usado na simulação) para a lista focar esses SKUs — reuso de mecanismo, não filtro novo de negócio.  
- Árvore: expandir, selecionar nó, presets, inverter (já existe). **Levar à Decisão** com o recorte: se o nó for uma categoria/marca que já é campo do grupo 1, escreve o chip; senão, mantém grupo 1 e mostra os SKUs do nó na Decisão via o mesmo padrão de ids.

### Respostas
- Célula/nó selecionado destacado; o resto permanece (highlight).  
- Chips de recorte **não** somem.  
- Interpretação: uma linha sob o visual (“você está vendo Subperformante × curva A · N SKUs · GMV”).

### Aprofundamento
Da lista do mapa: ficha ou Decisão. Da árvore: SKUs do nó.

### Retorno
**Voltar ao diagnóstico** (origem padrão). Se a origem foi a Decisão, voltar à Decisão. Não abrir “Outras leituras” como irmão.

### Iniciante / avançado
Iniciante não precisa deste fluxo. Avançado cruza dimensões só na árvore (já é o construtor).

---

## Fluxo 7 — Detalhar um indicador (pilar, mix, KPI)

### Objetivo
Entender o número e, se houver destino, ver os SKUs que o compõem.

### Entrada
Hover ou clique no âncora, alerta de pilar, barra do mix, faixa da pirâmide, barra da projeção.

### Informações no tooltip (sempre)
Nome, unidade, recorte (“neste recorte”), regra de corte quando for alerta (ex. canal score &lt; 45 e GMV &gt; 0,05), **sem** série temporal.

### Ações
- Hover = definir.  
- Clique só se houver destino na IA: ciclo → `/ciclo-vida`; mix/pirâmide → refino ou highlight; % fracos na tabela → Decisão na categoria; barra “saída” na projeção → destaca a lista de SKUs.

### Respostas
Clique sem destino: nada além do tooltip (não navegar à toa). Clique com destino: pilha + origem.

### Aprofundamento
Ciclo de vida, Decisão, lista da projeção.

### Retorno
Voltar à etapa que tinha o indicador.

---

## Fluxo 8 — Comparar (incluindo períodos)

### Objetivo
Ver diferença entre grupos. **Não** “período A vs B”.

### Entrada
Natural no diagnóstico (categorias), mapa (células), Decisão (família), contexto MPF (share), projeção (parcelas).

### Informações
As tabelas/visuais já existentes, com highlight “segmento vs resto” no mix/pirâmide.

### Ações
Selecionar duas categorias só visualmente na tabela (ordenar, olhar colunas) — **não** se cria modo “compare dois períodos”. Na família, clicar outro SKU no painel (já existe).

### Respostas
Highlight não apaga o total.

### Aprofundamento
Árvore para outro eixo.

### Retorno
Limpar destaque.

### Períodos
**Fora deste redesign.** Quando houver série no dado, este fluxo ganha um par período/comparação na casca; até lá, qualquer controle de datas seria teatro.

---

## Fluxo 9 — Governança (memória)

### Objetivo
Ver o que a sessão confirmou e discutir tópicos do fórum.

### Entrada
Trilha **Governança** após decidir; atalho Confirmadas.

### Informações
Bloco da sessão (`confirmed`); tópicos já mockados; rituais recolhidos.

### Ações
As do fórum (selecionar tópico, nota mock). Abrir confirmadas / voltar à Decisão.

### Respostas
Publicar nota continua mock (limpa o campo). Não fingir que criou tópico a partir do aceite até isso existir — o bloco da sessão *lista* as confirmações, o que o contexto já permite.

### Aprofundamento
Decisão (desfazer/ver SKU), MPF consenso se houver desativações.

### Retorno
Trilha para Decisão ou Diagnóstico; recorte reaparece ao sair da governança (grupo 1 persistiu).

---

## Fluxo 10 — Consenso MPF

### Objetivo
Aceitar, recusar ou respeitar bloqueio nas saídas.

### Entrada
Toggle **Futuro**; trilha Consenso; CTA após governança se houver desativações confirmadas.

### Informações
Fila com **origem** (confirmado PPA vs só recomendado). Regras de ouro. Status pendente/aceito/bloqueado/recusado. Cenário como leitura.

### Ações
Aceitar / recusar (já existem); bloqueado permanece disabled. Abrir contexto A/B. Seguir para Projeção.

### Respostas
KPIs = contagem da mesma tabela. Cenário **não** altera a fila. Recorte grupo 1 filtra candidatos quando aplicável.

### Aprofundamento
Contexto A/B; voltar ao PPA Decisão para um SKU.

### Retorno
Toggle Ativo volta ao PPA na última etapa da pilha se houver origem; senão Diagnóstico. Recorte permanece.

---

## Fluxo 11 — Projeção MPF

### Objetivo
Ler o consolidado e a origem das parcelas.

### Entrada
Trilha **Projeção**; CTA do consenso.

### Informações
Parcelas já existentes; lista de SKUs da saída; mock PEC rotulado. Cópia alinhada ao estado (não dizer que o consenso alimenta se o código ainda lê só `confirmed` PPA — até o alinhamento, a UI descreve a fonte real).

### Ações
Clique na parcela “saída” destaca a lista. Botões PEC continuam disabled/mock.

### Respostas
Highlight lista ↔ barras.

### Aprofundamento
Voltar ao consenso; abrir SKU se houver link.

### Retorno
Voltar ao consenso (origem).

---

## Fluxo 12 — Navegar entre visões (PPA ↔ MPF ↔ apoio)

### Objetivo
Trocar de pergunta sem perder o recorte.

### Entrada
Toggle de jornada; trilha de etapas; Neste recorte; Voltar.

### Informações
Casca sempre mostra jornada ativa, etapa, chips, N/M.

### Ações
- Etapa da trilha: troca a pergunta, mantém grupo 1.  
- Neste recorte: empilha visão filha.  
- Voltar: desempilha.  
- Toggle jornada: troca trilha para a **primeira etapa** da outra jornada (Diagnóstico ou Consenso), **mantém chips**. Não usar o toggle como Voltar.

### Respostas
Strip duplicada não existe. Leituras filhas não mostram etapas numeradas como se fossem a jornada.

### Aprofundamento
Qualquer filho da IA.

### Retorno
Voltar explícito com rótulo da origem (“Voltar ao diagnóstico”, “Voltar à Decisão”).

---

## Fluxo 13 — Assistente e ajuda

### Objetivo
Esclarecer a etapa ou o recorte atual.

### Entrada
Ajuda da etapa e Assistente (controles **separados** do perfil).

### Informações
Ajuda: decisão esperada + definições da etapa. Assistente: só fatos das telas roteadas e do recorte (sem matriz Saúde × FE / scatter).

### Ações
Perguntas sugeridas alinhadas à etapa. Fechar volta à tela.

### Respostas
Se N = 0, pedir para limpar recorte (já existe no chat).

### Aprofundamento
Não substitui Decisão nem mapa.

### Retorno
Fecha o painel; estado da página intacto.

---

## Mapa iniciante vs avançado

| Necessidade | Fluxo | Profundidade |
| --- | --- | --- |
| “Como está o portfólio?” | 0 + 1 | Rápido |
| “Aceito ou não esta recomendação?” | 2 | Rápido |
| “E se desativar?” | 4 | Quando a ação é sair |
| “Alavanca de assortment / acelerar” | 3 | Avançado |
| “Cadê o quadrante saúde × ABC?” | 6 | Avançado |
| “Quero outra hierarquia” | 6 árvore | Avançado |
| “O que já alinhamos?” | 9 | Rápido na etapa 3 |
| “O que sai e o consolidado?” | 10 + 11 | Rápido no MPF |
| “O que é este %?” | 7 | Todos (tooltip) |
| “Vs o ano passado?” | 8 | **Não existe** |

---

## Interpretação de gráficos (contrato)

Vale para mix, pirâmide, matriz ABC, barras da projeção, curva de ciclo:

1. Título = a pergunta do visual.  
2. Encoding = o número do rótulo (proporcional).  
3. Clique = highlight ou refino, descrito numa linha de contexto.  
4. Eixo / faixa / célula têm nome legível (não só cor).  
5. Tooltip: definição + valor + recorte.  
6. Tabela ao lado (ou abaixo) lista o que o visual selecionou.

---

## O que esta proposta não muda

Cálculos, exceções, regras de ouro, override, lote, mocks PEC/fórum, conjunto de rotas. Não adiciona filtro de período, Explore genérico, nem Overview.

---

## Próximo passo (quando aprovado)

Estrutura de zonas por tela (wireframe em documento ou DS) **ou** plano de implementação fluxo a fluxo, ainda podendo ser só spec.
