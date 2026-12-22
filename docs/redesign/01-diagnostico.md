# Diagnóstico de experiência — PPA + MPF v2

**Objeto:** protótipo React em `src/` (rotas ativas em `App.tsx`).  
**Método:** inspeção completa de páginas, navegação, dados mock, componentes e CSS.  
**Data:** 13/12/2026.  
**Escopo:** qualidade de uso. Não se propõe nova funcionalidade de negócio nem alteração de cálculo.

Separação usada neste documento:

- **Problema identificado** — evidência no código ou na interface atual.
- **Hipótese de experiência** — interpretação a validar com usuários (não é fato).
- **Oportunidade de melhoria** — direção de redesign que preserva informação, regras e fluxos existentes.

Nada neste arquivo altera o produto.

---

## 1. Inventário de telas e páginas

### Jornada PPA (rotas ativas)

| Rota | Página | Papel declarado |
| --- | --- | --- |
| `/`, `/diagnostico` | `DiagnosisPage` | Etapa 1 — saudabilidade nos 4 pilares |
| `/riscos` | `RiskDecisionPage` | Etapa 2 — pirâmide, lista, explicabilidade e aceite |
| `/sku/:id` | `SkuDetailPage` | Ficha completa do SKU (ligada à etapa 2) |
| `/governanca` | `ForumPage` | Etapa 3 — fórum de alinhamento |
| `/fila-sku` | redirect para `/riscos` | Rota legado |

### Jornada MPF (rotas ativas)

| Rota | Página | Papel declarado |
| --- | --- | --- |
| `/mpf` | redirect para `/mpf/consenso` | Atalho |
| `/mpf/contexto` | `MpfContextPage` | A/B — mercado e cenários (prioridade secundária) |
| `/mpf/consenso` | `MpfConsensusPage` | Etapa 1 — cenário + aceite de desativação |
| `/mpf/projecao` | `MpfProjectionPage` | Etapa 2 — consolidação GMV + ponte PEC (mock) |

### Leituras de apoio (“Outras leituras”)

| Rota | Página | Papel no `moduleNav` |
| --- | --- | --- |
| `/mapa` | `MapPage` | Matriz saúde × curva ABC |
| `/categoria` | `CategoryPage` | Drill-down por categoria |
| `/arvore` | `TreePage` | Hierarquia de dimensões |
| `/ciclo-vida` | `LifecyclePage` | Estágio e curva preditiva |
| `/acoes` | `ActionsPage` | Fila operacional de alavancas |
| `/confirmadas` | `ConfirmedActionsPage` | Histórico de aceites da sessão |
| `/simulacao` | `SimulationPage` | Impacto de desativações (promo, descarte, data) |

### Presentes no repositório, fora da navegação atual

| Artefato | Observação |
| --- | --- |
| `OverviewPage.tsx` (~2,2k linhas) | Não está em `App.tsx`. Contém matriz Saúde × FE, scatter e leituras que o chat ainda cita. |
| `SystemStatusBar.tsx` | Não é montado. A barra de status atual é o parágrafo `flow-status` no `AppShell`. |
| `SkuQueuePage.tsx` | Só redireciona; a rota usa `Navigate` direto. |

O toggle **PPA | MPF** no header navega para `/` ou `/mpf/consenso`. O modo só é sincronizado automaticamente em rotas da jornada PPA/MPF, não em `/mapa`, `/acoes`, etc.

---

## 2. Organização e hierarquia das informações

Quase toda tela de jornada empilha **três camadas de orientação** com conteúdo sobreposto:

1. **Casca (`AppShell`)** — kicker de etapa, H1, pergunta da etapa, “O que esta etapa pede”, CTA “Seguir para…”, e a linha “N de M SKUs neste recorte”.
2. **`JourneyStrip`** — outra trilha das mesmas etapas, com título longo e pergunta.
3. **`PageHeader`** — eyebrow, H2, lede e CTAs de avançar/voltar.

Exemplo na etapa 1: o H1 do shell é “Diagnóstico consolidado”; o H2 da página é “Diagnóstico consolidado do portfólio ativo”; o lede e a pergunta do shell repetem a saudabilidade; há CTA no shell, no header e no rodapé da página.

Na etapa 2 a hierarquia visual **não aponta para a decisão**. Ordem de leitura:

1. trilha + título + lede  
2. filtros locais (categoria, família, faixa da pirâmide)  
3. pirâmide  
4. abas Riscos / Oportunidades / Fila  
5. busca e ordenação  
6. lentes (briefing / operação)  
7. texto de prompt  
8. lista (12 itens, depois “mostrar restantes”)  
9. painel de explicabilidade **só depois** de selecionar um SKU  

KPIs do diagnóstico (SKUs, GMV, score médio, nº de categorias) e os quatro pilares ocupam o mesmo peso visual (`metric-xl` em `grid-4`). Score médio de saúde aparece **duas vezes** (faixa de KPI e card do pilar Saúde). Mix de saúde, FE e ciclo de vida usam o mesmo tipo de barra, sem destaque do recorte crítico.

---

## 3. Navegação e arquitetura

**Jornada oficial (3 + 2 etapas)** vs **sete telas de apoio** atrás de “Outras leituras”. Ao entrar numa leitura de apoio, o painel de ferramentas abre sozinho (`toolsOpen`).

Há **dois lugares para confirmar ação no portfólio ativo**:

- Etapa 2 `/riscos` (aceite individual e lote na aba “Fila de decisão”).
- `/acoes` (playbook, lote, justificativa, atalho para simulação).

A tela **Ações confirmadas** descreve o caminho como “Fila → confirmar” e liga só para `/acoes`, não para `/riscos`. O empty state de confirmadas também cita a fila e o detalhe do SKU, não a etapa 2.

O MPF é alimentado pelas confirmações de “Sinalizar desativação”, mas o consenso **também injeta até 12 SKUs** com essa recomendação mesmo sem aceite no PPA (`slice(0, 12)`). A projeção **não lê** aceite/recusa/bloqueio do consenso: usa só `confirmed` do PPA. O cenário escolhido no consenso (Conservador / Moderado / Otimista) é estado local e **não entra** na projeção.

Governança declara ser “alimentada pelo consolidado das ações”, mas `forumTopics` é lista estática; `linkedActions` não deriva das confirmações. Publicar nota no fórum só limpa o textarea.

O botão de perfil **“Karina Silva”** abre o chat de insights (`setAiOpen(true)`), não um perfil.

---

## 4. Indicadores e métricas

### Diagnóstico

- SKUs no recorte, GMV (soma dos canais), score médio de saúde, número de categorias.
- Pilares: score médio; % detratores FE; % com canal frágil (score &lt; 45 e GMV de canal &gt; 0,05); % em Declínio previsto / Declínio / Post Mortem.
- Mix por classe de saúde, função econômica e estágio de ciclo.
- Tabela por categoria: SKUs, GMV, score médio, % fracos (Subperformante + Crítico). Faixa visual `risk-alto` se % fracos ≥ 35.

**Falta de contextualização observada:** o score não declara escala (ex.: 0–100) nem meta. Os quatro pilares misturam unidades (índice vs percentuais de alerta). GMV está em R$ MM sem período. “Canal frágil” e “fracos” não têm definição visível no card (só na descrição longa do pilar ou no código).

### Riscos e decisão

- Pirâmide: Ouro / Prata / Subperformante (/ Sem Dados se count &gt; 0), com SKUs, GMV e contagem de exceção.
- Lista: score, GMV, família, one-liner da ação, data sugerida, perda MM, desconto, estágio, badges.
- Painel: data e perda (`buildDeactivationImpact`), família lado a lado, evidências, exceções.

### MPF

- Consenso: pendentes / aceitos / bloqueados; delta de GMV e SKUs fora **do card de cenário** (não da fila real).
- Projeção: ativo hoje, desativações do PPA, lançamentos **fixos em 18,4 MM**, projetado e Δ vs hoje. Barras de composição. Checklist PEC com itens mock desabilitados.

### Apoio

- Mapa: SKUs, % e GMV por célula saúde × ABC.
- Categoria: `done/meta` de `categoryProgress` (ações vs meta), não o GMV da tabela de diagnóstico.
- Ciclo de vida: contagem, GMV, ciclos médios até saída; curva SVG.
- Simulação: GMV em risco, descarte PA+insumo, margem queimada, datas, cenários de promo.

Formatação de GMV oscila entre 1 e 2 casas (`formatMm` diferente por página).

---

## 5. Filtros e interação

**Filtro global (`FilterBar`):** marca-mãe, categoria, marca (em cascata), papel estratégico, busca SKU. Recolhido até haver filtro ativo. **Não aparece** em `/governanca` nem `/mpf/contexto`.

**Filtros locais em `/riscos`:** categoria de novo, grupo de comparação (último segmento de `peerGroup`), chips da pirâmide, modo de lista, busca, ordenação (score / perda / GMV / nome), lentes (lista completa, desativação sem briefing, briefing sem desativação, crítico para operação). Checkbox de lote só na aba Fila.

O recorte global e o filtro de categoria da etapa 2 **não são o mesmo estado**. “Aprofundar” na tabela de diagnóstico vai para `/riscos` **sem** aplicar a categoria da linha.

Contagem de SKUs aparece no `flow-status` e no resumo da `FilterBar`.

Árvore: presets, inverter, reordenar níveis, expandir. Clique no chip seleciona; chevron expande (alvo pequeno, `role="button"` dentro de botão).

Simulação: seleção de SKUs + promo; seed por `location.state`, senão confirmadas, senão até 8 recomendações de saída.

Chat: perguntas sugeridas; respostas derivadas do recorte. Em riscos, sugere “matriz Saúde × FE” e “gráfico de dispersão” — telas **não roteadas**.

---

## 6. Gráficos, tabelas e visualizações

| Visual | Onde | Tipo | Observação factual |
| --- | --- | --- | --- |
| Barras de mix | Diagnóstico | `%` em track | Três gráficos irmãos; cor FE só no mix de FE |
| Pirâmide | Riscos | Largura CSS `92 - i×14%` | Largura **não** é proporcional a SKUs ou GMV |
| Tabela de categorias | Diagnóstico | Dados | Link não leva o recorte |
| Matriz 3×3 | Mapa | Saúde (Alto/Médio/Baixo) × ABC (C, B, A) | Eixo ABC invertido (C à esquerda) |
| Árvore horizontal | Árvore | Chips + detalhe | Resumo do nó só em `title` (hover) |
| Curva SVG | Ciclo de vida | Path fixo + pin | Posição via `lifecycleCurvePosition` |
| Barras de projeção | MPF | Composição | “Saída” usa denominador `totalGmv`, as outras usam `projected` |
| Tabela nicho | MPF contexto | Share marca vs cat. | Tendência só com ↑ ↓ → |
| Cards de cenário | Contexto e consenso | Texto + número | No consenso são chips; no contexto, cards |

Não há eixos rotulados, baseline, intervalo de confiança nem comparação período a período. Dispersão e matriz Saúde × FE existem só em `OverviewPage` (fora da rota).

---

## 7. Fluxos de utilização

**PPA feliz:** Diagnóstico → Riscos (selecionar SKU, ver evidência/exceção, confirmar ou override) → Governança → (CTA) Consenso MPF.

**Desvio frequente no próprio produto:** Diagnóstico → Mapa / Categoria / Árvore / Ciclo → voltar; ou Diagnóstico → Riscos **e também** Fila de ações → Simulação → Confirmadas.

**MPF feliz declarado:** Consenso (cenário + aceite com regras de ouro) → Projeção. Contexto A/B é apoio.

**Quebras observadas no fluxo (não em regra de negócio, em encadeamento de UI):**

1. Aceite no consenso não altera a projeção.
2. Cenário escolhido não altera números da fila nem da projeção.
3. Projeção pode mostrar saída 0 se ninguém confirmou no PPA, enquanto o consenso ainda lista candidatos via fallback.
4. Governança não reflete as confirmações da sessão.
5. Toggle MPF a partir de uma leitura de apoio **sai da tela atual** e vai ao consenso.

---

## 8. Componentes e padrões visuais

- DSGB parcial: `FloraButton`, `FloraSelect` na barra global, `FloraTypography` no header. Selects da etapa 2, chips, pirâmide e vários botões são nativos / CSS local.
- Badges (`Health`, `Label`, `Action`, `Lifecycle`, `Role`, `Uniqueness`, `Family`) empilhados em linhas da lista e na ficha.
- `JourneyStrip` entra em telas de apoio (`ActionsPage`, `SimulationPage`, `LifecyclePage`) **sempre no modo PPA default**, mesmo com o toggle em MPF.
- Densidade de cópia institucional (Comitê 02/12, H1, PEC, Working Day) na casca, no strip e no lede.
- `ModuleHelp` repete pergunta e decisão já visíveis no `flow-guide`.
- Empty de decisão na etapa 2 (`empty-decision`) é o único empty dedicado da jornada principal.

---

## 9. Responsividade

Há `@media` em 640, 900, 960, 980, 1000 e 1100 px: casca em coluna, grids 3/4 em uma coluna, layout riscos em coluna (painel deixa de ser `sticky`), jornada em 2 colunas, simulação/ciclo em uma coluna, filtros em 2 colunas.

**Limites observados:**

- `grid-4` de KPIs e pilares vira uma coluna só abaixo de 980 px (lista longa).
- Pirâmide e tabela larga dependem de `table-wrap` / overflow; não há layout específico de pirâmide no mobile.
- Header + strip + page header + filtros consomem viewport vertical antes da lista de SKUs.
- Árvore “horizontal” em `page-wide` não tem rearranjo declarado além do grid genérico.
- Não há evidência de viewport &lt; 640 tratada na casca (só no painel do chat).

---

## 10. Estados de carregamento, erro e ausência de dados

O app lê mock síncrono (`skus` inclui seed + 142 gerados). **Não existem** skeleton, loading, retry nem error boundary de rota.

| Situação | Comportamento atual |
| --- | --- |
| Lista de riscos vazia | “Nenhum SKU neste recorte.” |
| Recorte global vazio no diagnóstico | KPIs em 0; mix 0%; tabela vazia — sem empty state |
| SKU inválido | “SKU não encontrado” + link para `/riscos` |
| Sem ações confirmadas | Empty com instrução para `/acoes` |
| Projeção sem desativações confirmadas | Texto explicando saída zero |
| Consenso sem candidatos | Linha na tabela pedindo confirmação no PPA |
| Categoria sem SKUs | Painel “Nenhum SKU na seleção atual.” |
| Fórum sem decisões / perguntas | “Nenhuma decisão ainda.” / “Nenhuma pendência.” |
| Chat com recorte vazio | Mensagem para limpar filtros |
| Foto de SKU falha | `SkuThumb` trata `onError` |
| Publicar no fórum / PEC | Ações mock (limpa nota; botões PEC `disabled`) |

Não há estado de erro de rede, permissão, timeout ou dado parcialmente faltante além da faixa “Sem Dados” da pirâmide.

---

## Problemas identificados

Cada item abaixo aponta evidência. Não são hipóteses.

### P1 — Três cabeçalhos para a mesma etapa

Shell (`flow-guide`) + `JourneyStrip` + `PageHeader` repetem etapa, pergunta e CTAs. O H1 do shell e o H2 da página competem.

### P2 — Duas filas de decisão no portfólio ativo

`/riscos` e `/acoes` confirmam alavancas no mesmo `ConfirmedActionsContext`. A tela de confirmadas e vários CTAs privilegiam `/acoes`, enquanto a jornada numerada privilegia `/riscos`.

### P3 — Etapa 2 concentra recorte, leitura e decisão numa viewport

Na mesma tela: filtro local, pirâmide, três modos de lista, quatro lentes, busca, ordenação, lote, lista densa (badges + perda + data) e painel que só aparece após clique. Lista inicia em 12 itens.

### P4 — Encadeamento PPA → consenso → projeção não é o que a cópia descreve

- Consenso mistura confirmados PPA + fallback de 12 recomendações.  
- Projeção ignora status de aceite do consenso.  
- Cenário (conservador/moderado/otimista) não altera fila nem consolidado.  
- Fórum não consome confirmações da sessão.

### P5 — Recorte e drill-down não viajam juntos

Filtro global (categoria) ≠ select de categoria em riscos. “Aprofundar” na tabela de categorias não aplica o recorte. Contagem de SKUs duplicada (status + filtros).

### P6 — Chat descreve visualizações fora da jornada atual

`AiInsightChat` pede matriz Saúde × FE, scatter e “fila de desativação” no sentido da overview antiga. Essas superfícies não estão nas rotas ativas.

### P7 — Controle de perfil abre o assistente

O botão “Karina Silva” / “Perfil simulado” chama `setAiOpen(true)`.

### P8 — Pirâmide e mixes não codificam magnitude da forma que o rótulo sugere

Largura das faixas da pirâmide é índice visual fixo, não SKU/GMV. Três mixes do diagnóstico usam o mesmo encoding; o mix de ciclo não destaca Declínio/PM.

### P9 — Leituras de apoio inserem trilha PPA e competem com a jornada

`JourneyStrip` sem `journey="mpf"` em ciclo de vida, ações e simulação. Sete destinos em “Outras leituras” com o mesmo peso visual entre si. Toggle de jornada navega para o início da outra jornada.

### P10 — Componentes e linguagem inconsistentes

`FloraSelect` só na barra global; etapa 2 usa `<select>` nativo. Status de risco (`risk-alto` etc.) reutilizado para status de fórum e de aceite MPF. GMV com 1 ou 2 casas. Empty de confirmadas não menciona a etapa 2.

### P11 — Indicadores sem âncora de leitura

Score sem escala/meta no KPI. Pilares com unidades heterogêneas no mesmo grid. “% fracos” na tabela usa limiar 35 só na cor. Projeção de lançamentos é constante 18,4 MM. Cards de categoria usam meta de ações (`categoryProgress`), métrica diferente da tabela de diagnóstico.

### P12 — Comparação pedida pelo produto está fragmentada

Família lado a lado só no painel após selecionar SKU. Share marca vs categoria no MPF é tabela sem visual. Mapa compara saúde × ABC, não categoria × categoria. Árvore compara dimensões, mas o resumo do nó está no tooltip.

### P13 — Estados de sistema incompletos para um produto de dados

Sem loading/erro. Diagnóstico com filtro que zera a amostra não tem empty. Governança e contexto MPF escondem filtros globais sem explicar que o recorte não se aplica.

### P14 — Densidade vertical no viewport estreito

Abaixo de ~980 px, KPIs empilham e o layout de riscos vira coluna; sticky some. A decisão (lista + evidência) fica abaixo de casca + strip + header + filtros + pirâmide.

### P15 — Código morto na arquitetura percebida

`OverviewPage` e `SystemStatusBar` não entram na UI. O chat e parte do CSS (`shell-body`, scatter) ainda falam dessa casca.

---

## Hipóteses de experiência

A validar com Categorias, Saúde de Portfólio e Estratégia de Marketing — **não tratadas como fato**.

1. A pessoa **não percebe** qual bloco é a jornada e qual é leitura de apoio; “Outras leituras” parece módulo paralelo.
2. Na etapa 2, a pessoa **confirma pouco** porque não acha o painel de decisão (empty até selecionar) ou abandona na pirâmide/lentes.
3. Quem precisa **só aceitar desativação** vai para `/acoes` ou para o MPF sem passar pela explicabilidade da etapa 2.
4. Filtro global fechado por padrão faz a pessoa achar que está vendo o portfólio todo, ou o contrário: não acha como recortar.
5. Cards de cenário no MPF são lidos como **decisão já aplicada** ao número da projeção.
6. Score médio e % de alerta nos pilares são lidos como **a mesma família de indicador**.
7. O chat gera **desconfiança** ao citar matriz/scatter que não aparecem.
8. Em notebook, a etapa 2 é usada como **duas telas** (rolar lista, depois rolar evidência), não como mestre-detalhe.
9. Governança é percebida como **conteúdo institucional**, não como fechamento das decisões da sessão.
10. Exceções e regras de ouro são encontradas **tarde** (painel ou lista MPF), depois de a recomendação já ter sido lida como ordem.

---

## Oportunidades de melhoria

Preservam dados, regras (exceção, aceite, override, regras de ouro, impacto) e telas; mudam ênfase, ordem e redução de ruído.

1. **Um título, uma trilha, um CTA de avanço** por etapa; strip e help só quando a orientação da casca não basta.
2. **Uma superfície primária de aceite** no ativo (etapa 2), com a fila de alavancas e a simulação como profundidade — sem segundo “home” de decisão.
3. **Progressive disclosure na etapa 2:** recorte → distribuição → lista da tarefa → evidência. Lentes e nichos fora do caminho crítico.
4. **Fazer o fio PPA→MPF visível e verdadeiro na UI:** a projeção refletir o que o consenso aceitou; o cenário rotulado como leitura até haver regra; o fórum listar decisões da sessão (já existentes no contexto).
5. **Levar o recorte no drill-down** (categoria da tabela → riscos já filtrado) e unificar categoria global vs local.
6. **Calibrar visualizações existentes:** pirâmide proporcional ao dado que o rótulo mostra; mixes com ênfase no recorte de risco; mesma casa decimal e escala do score.
7. **Alinhar o assistente às telas roteadas** (diagnóstico, riscos, mapa ABC), ou reexpor a matriz Saúde × FE se ela continuar sendo a leitura que o insight assume.
8. **Separar perfil e chat.**
9. **Empty/erro honestos** no diagnóstico zerado e nas pontes MPF/PEC, sem inventar backend.
10. **Apoio como overlay ou trilho secundário**, sem `JourneyStrip` PPA em telas de ferramenta; toggle MPF sem apagar o contexto da leitura atual, se a jornada permitir.
11. **Comparação no fluxo:** família e categoria visíveis antes da ficha; mapa e árvore como “ver este recorte”, não destinos soltos.
12. **Hierarquia de KPI:** um número âncora + três alertas, em vez de oito `metric-xl` equivalentes.

---

## Cinco problemas de UX mais importantes

Prioridade por impacto na tarefa declarada (diagnosticar → decidir com explicabilidade → governar → aceitar desativação → projetar), evidência e frequência de tela.

| # | Problema | Por que é o mais importante |
| --- | --- | --- |
| 1 | **Chrome triplicado (casca + strip + page header)** | Empurra a análise para baixo, dilui o H1 e compete com a pergunta da etapa em todas as telas da jornada. |
| 2 | **Duas casas para a mesma decisão no PPA (`/riscos` vs `/acoes`)** | Quebra o modelo mental da jornada de 3 etapas e espalha o aceite que o MPF deveria herdar. |
| 3 | **Etapa 2 como página única sobrecarregada** | É o núcleo do mínimo viável (pirâmide + porquê + aceite). Filtros, lentes e lista densa atrasam a evidência. |
| 4 | **Ponte PPA → consenso → projeção inconsistente com o texto da própria UI** | A pessoa não consegue confiar no número consolidado nem no “cenário a perseguir”. |
| 5 | **Recorte que não acompanha o aprofundar** | Diagnóstico por categoria não chega filtrado em riscos; filtros globais e locais divergem. |

Itens 6–15 permanecem no diagnóstico para o plano; não entram neste recorte de aprovação.

---

## Próximo passo

Aguardar aprovação dos cinco problemas (ou ajuste de prioridade) antes de qualquer proposta de IA, wireframe ou alteração de código.
