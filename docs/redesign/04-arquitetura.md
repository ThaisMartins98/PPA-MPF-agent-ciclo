# Arquitetura da informação — proposta de redesign

**Base:** `01-diagnostico.md` (aprovado nos cinco problemas), `02-visao-de-experiencia.md`, `03-benchmark.md`  
**Data:** 13/12/2026  
**Escopo:** reorganizar descoberta e hierarquia do que **já existe**. Sem telas, métricas ou regras novas. **Não implementar neste passo.**

Critérios: clareza, hierarquia, simplicidade, exploração com um recorte, contexto, comparabilidade, autonomia (rápido vs profundo), confiança (a UI afirma o que o estado faz).

---

## 1. Arquitetura atual

### 1.1 Mapa do produto (rotas ativas)

```
GPORT · Saúde de Portfólio
│
├─ Toggle PPA | MPF  → navega para / ou /mpf/consenso
│
├─ Trilha da jornada (muda com o toggle)
│   ├─ PPA: 1 Diagnóstico (/) → 2 Riscos & decisão (/riscos) → 3 Governança (/governanca)
│   └─ MPF: A/B Contexto (/mpf/contexto) → 1 Consenso (/mpf/consenso) → 2 Projeção (/mpf/projecao)
│
├─ Casca em toda tela: flow-guide (H1 + pergunta + CTA) + status de SKUs
│   └─ A página ainda empilha JourneyStrip + PageHeader
│
├─ Filtros do portfólio (FilterBar) — ocultos em governança e contexto MPF
│
└─ “Outras leituras” (mesmo peso entre si; abrem sozinhas nessas rotas)
    ├─ Explorar: /mapa · /categoria · /arvore · /ciclo-vida
    └─ Decisões: /acoes · /confirmadas · /simulacao
        └─ /sku/:id (fora do menu; ligada à etapa 2)
```

`navGroupsForMode` já descreve três grupos (jornada / explorar / decisões), mas a UI **não usa** esses grupos: a trilha mostra só a jornada; o resto vira um único painel “Outras leituras”.

### 1.2 Superfícies de conteúdo por etapa

| Zona | O que a pessoa encontra hoje |
| --- | --- |
| Diagnóstico | 4 KPIs iguais + 4 pilares iguais + 3 mixes + tabela de categorias + strip + header + CTA ×3 |
| Riscos | Filtro local de categoria/família + pirâmide + 3 listas + 4 lentes + busca/ordem + lote + evidência + nichos |
| SKU | Ficha completa (segunda casa de evidência/aceite) |
| Governança | Fórum estático + rituais; filtros globais desligados |
| MPF contexto | Tabela nicho + cards de cenário |
| MPF consenso | KPIs de status + chips de cenário + regras de ouro + fila (PPA + fallback 12 SKUs) |
| MPF projeção | KPIs de GMV + barras + lista de saídas só de `confirmed` PPA |
| Apoio | Cada rota é um destino irmão, com strip PPA em várias delas |

### 1.3 Recorte e detalhe hoje

- **Recorte A:** `FilterContext` (marca-mãe, categoria, marca, papel, SKU).  
- **Recorte B:** estado local da etapa 2 (categoria, peer family, faixa da pirâmide, modo de lista, lente, busca).  
- **Detalhe:** clique na tabela de diagnóstico **não** aplica categoria; clique na lista abre painel; ficha `/sku/:id`; simulação por `location.state` ou seed.

### 1.4 Dois públicos na mesma malha

Quem quer a resposta da etapa e quem quer cruzar dimensões passam pelos **mesmos** 10+ destinos no mesmo nível. Não há “rápido” vs “profundo” na árvore de informação — só na densidade de cada página.

---

## 2. Problemas encontrados (IA)

Só o que o diagnóstico evidenciou, lido como arquitetura:

1. **Três camadas de orientação** (casca + strip + page header) ocupam o lugar da informação.  
2. **Jornada e ferramentas no mesmo plano mental** — “Outras leituras” parece módulo paralelo.  
3. **Duas raízes de decisão no ativo:** `/riscos` (etapa) e `/acoes` (menu de decisões). Confirmadas apontam para a fila, não para a etapa.  
4. **Recorte partido** (global vs local); aprofundar não herda o clique.  
5. **Indicadores sem camadas:** âncora, alerta e composição no mesmo nível.  
6. **Gráfico e tabela desligados:** mix não destaca a linha da tabela; pirâmide não é o filtro da lista de forma óbvia na hierarquia (está acima, mas com outros controles no meio).  
7. **Comparação espalhada** (tabela categoria, mapa ABC, árvore, família só no painel).  
8. **Detalhe com voltas genéricas** (“voltar ao diagnóstico”) em vez de origem + recorte.  
9. **MPF: três afirmações de arquitetura que o estado não cumpre** (cenário persegue número; consenso alimenta projeção; fórum alimentado por ações).  
10. **Código fora da árvore** (`OverviewPage`) ainda é citado pelo assistente — IA fantasma.

Não é falta de conteúdo. É falta de **lugar** e de **ordem**.

---

## 3. Arquitetura proposta

Uma árvore, dois modos de uso (rápido = permanecer na jornada; profundo = abrir *neste recorte*). Nenhuma rota nova obrigatória. Agrupamento e hierarquia mudam; URLs atuais podem permanecer.

### 3.1 Modelo mental

```
Recorte do portfólio (único)
        │
        ├─ Jornada PPA (ativo) ── 1 Situação → 2 Decisão → 3 Memória
        │                              │            │
        │                              │            └─ ficha SKU · simulação · playbook
        │                              └─ mapa ABC · árvore · ciclo · por categoria
        │
        └─ Jornada MPF (futuro) ── 1 Consenso → 2 Projeção
                                       └─ contexto A/B (secundário)
```

- **PPA** responde: o que está saudável e o que fazemos com o ativo.  
- **MPF** responde: o que sai de fato e o que isso faz no consolidado.  
- **Recorte** não é uma tela: é o contexto de todas as telas (exceto fórum, que lê *decisões*, não SKUs filtráveis — filtros globais continuam desligados lá, mas a casca explica isso).  
- **Apoio** nunca é irmão da etapa: é filho do recorte *e* da etapa de origem.

### 3.2 Navegação principal (casca única)

Uma faixa, nesta ordem:

| Zona | Conteúdo | Não contém |
| --- | --- | --- |
| Identidade | GPORT · Saúde de Portfólio | — |
| Jornada | Toggle **Ativo (PPA)** / **Futuro (MPF)** | Navegação que descarta o recorte sem aviso |
| Etapas | Só as etapas primárias da jornada atual | Contexto A/B misturado com o mesmo peso (no MPF vai como “apoio”) |
| Recorte | Chips + “N de M SKUs” + Limpar | Segunda linha de contagem; FilterBar duplicada na página |
| Utilitários | Ajuda da etapa · Assistente · Perfil (separados) | Perfil que abre o chat |

**Etapas PPA na trilha:** Diagnóstico · Decisão · Governança.  
**Etapas MPF na trilha:** Consenso · Projeção.  
**Fora da trilha numerada:** contexto A/B, mapa, categoria, árvore, ciclo, playbook, simulação, ficha SKU. Acesso por “Neste recorte” ou por clique no dado.

**Um H1** = pergunta da etapa. Sem `JourneyStrip` + `PageHeader` duplicados. Um CTA primário (“Seguir para Decisão” etc.).

### 3.3 Organização dos conteúdos

#### PPA 1 — Diagnóstico (resposta rápida)

Pergunta: *Qual a saudabilidade deste recorte?*

```
[Âncora] score médio + escala + GMV e SKUs como apoio
[Alertas] três leituras de pilar que pedem atenção (ops, canais, ciclo)
[Distribuição] mix de saúde (destaque no clique)
[Comparação] tabela por categoria  → clique = recorte + ir a Decisão
[Neste recorte] Mapas e cortes: ABC · árvore · ciclo · ficha por categoria
[Como ler] recolhido (Working Day, definições longas)
```

Pilar Saúde **não** repete o âncora como quarto card equivalente: o âncora *é* o pilar saúde. Mixes de FE e ciclo: segundo plano (aba ou bloco “outras composições”).

#### PPA 2 — Decisão (resposta rápida + profundo)

Pergunta: *Onde agir, por quê, e o que confirmamos?*

```
[Distribuição] pirâmide do recorte (clique = refina a lista; highlight no mix)
[Trabalho] abas Riscos | Oportunidades | Fila   + lista (saúde, ação, exceção)
           refino recolhido: busca, ordem, lentes, família, nichos
[Evidência] painel do SKU selecionado: porquê, exceções, impacto, família, aceite
[Neste recorte] Playbook de alavancas · Simular saída · Ficha completa
[Memória curta] atalho para confirmadas da sessão
```

**Uma casa de aceite:** esta etapa. `/acoes` deixa de ser item de navegação principal; vira profundidade (playbook / lote de alavancas que não cabem na lista). `/confirmadas` é memória da decisão, também filha desta etapa (e visível na governança).

#### PPA 3 — Governança (memória)

Pergunta: *O que alinhamos e o que ficou aberto?*

```
[Da sessão] decisões confirmadas que já existem no contexto (não inventar tópico; ligar as que há)
[Fórum] tópicos já cadastrados
[Apoio] rituais PI/PEC recolhidos
```

#### MPF 1 — Consenso

Pergunta: *Quais SKUs saem de fato neste recorte?*

```
[Fila] origem visível: confirmado no PPA vs ainda só recomendado
[Regras de ouro] no momento do aceite (bloqueio)
[Cenário] leitura (chips); não apresentado como input do consolidado até o cálculo usar
[Neste recorte] Contexto A/B
```

#### MPF 2 — Projeção

Pergunta: *Qual o consolidado e de onde vem cada parcela?*

```
[Composição] ativo remanescente · saídas (as que o consenso aceitou, quando o estado passar a refletir isso) · lançamentos (mock rotulado)
[Origem] lista dos SKUs que entram no número de saída
[Apoio] ponte PEC mock
```

A mudança “projeção lê o consenso” é **alinhamento de confiança da IA** (a cópia já promete), não feature nova de negócio. Até implementar, a arquitetura **não** deve dizer que o cenário ou o aceite alimentam o número.

#### Leituras filhas (“Neste recorte”)

| Destino atual | Papel na árvore nova | Pai típico |
| --- | --- | --- |
| `/mapa` | Comparar saúde × ABC | Diagnóstico |
| `/categoria` | Lista/meta por categoria | Diagnóstico (se a tabela da etapa 1 bastar para o rápido, esta página é o profundo) |
| `/arvore` | Mudar hierarquia de dimensões | Diagnóstico |
| `/ciclo-vida` | Pilar ciclo em detalhe | Diagnóstico (atalho no alerta de ciclo) |
| `/acoes` | Playbook e lote de alavancas | Decisão |
| `/simulacao` | Impacto se sair | Decisão (quando a alavanca é de saída) |
| `/confirmadas` | Histórico da sessão | Decisão / Governança |
| `/sku/:id` | Máximo detalhe | Decisão |
| `/mpf/contexto` | Mercado e cenários | Consenso |
| `OverviewPage` | Fora da IA até decisão explícita | Não promover |

### 3.4 Hierarquia das informações (todas as telas de jornada)

1. Jornada + etapa + recorte  
2. Âncora da pergunta  
3. Visual de distribuição **ligado** à tabela/lista  
4. Trabalho (lista, aceite)  
5. Profundidade nomeada  
6. Processo / mock / ajuda  

### 3.5 Organização dos indicadores

| Camada | Exemplos já existentes | Tratamento |
| --- | --- | --- |
| Âncora | Score médio de saúde (PPA 1); pendentes de aceite (MPF 1); projetado (MPF 2) | Um por tela; escala/unidade; tooltip de definição |
| Alerta | % detratores, canal frágil, declínio/PM; bloqueados por regra | Menor que o âncora; clicáveis só com destino já existente |
| Composição | Mix saúde/FE/ciclo; pirâmide; barras da projeção | Explicam o âncora; encoding proporcional |
| Trabalho | Linha da lista/tabela (GMV, score, ação, perda) | Densidade menor de badges na linha |
| Contexto | Meta categoria (`categoryProgress`); lançamentos 18,4 MM; cenário GMV | Rotulados como o que são (meta de ações ≠ GMV; mock; leitura) |

### 3.6 Agrupamento de filtros

**Grupo 1 — Recorte do portfólio** (casca, persistente)

- Marca-mãe → categoria → marca (cascata já existe)  
- Papel estratégico  
- SKU (busca)  
- Chips sempre visíveis quando preenchidos  

**Grupo 2 — Refino da lista** (só PPA 2, recolhido)

- Faixa da pirâmide (também pelo clique no visual)  
- Família / peer  
- Modo Riscos / Oportunidades / Fila  
- Lentes (briefing, ops)  
- Busca e ordenação na lista  

Não repetir categoria no grupo 2. Clique na tabela da etapa 1 escreve o grupo 1.

**Grupo 3 — Escopo da simulação** (só `/simulacao`)

- SKUs na simulação e promo — já é estado daquela tela; não misturar com o recorte global além do pool.

**Fora de filtro de SKU:** governança (explica: “esta etapa lê decisões, não o recorte de SKUs”). Contexto MPF pode mostrar o recorte como *leitura* (chips) mesmo que a tabela de nicho seja ilustrativa — sem segundo motor de filtro.

### 3.7 Relação gráficos ↔ tabelas

Regra: **o visual seleciona; a tabela trabalha; os dois mostram o mesmo recorte.**

| Tela | Visual | Tabela/lista | Ligação |
| --- | --- | --- | --- |
| Diagnóstico | Mix de saúde | Categorias | Clique no mix = highlight; clique na linha = recorte + Decisão |
| Decisão | Pirâmide | Lista de SKUs | Clique na faixa = grupo 2 (refino); clique na linha = evidência |
| Mapa | Matriz ABC | SKUs da célula | Clique na célula = lista da célula; “levar à Decisão” mantém recorte |
| Projeção | Barras de composição | SKUs da saída | Clique em “saída” destaca as linhas da lista |
| Consenso | (sem segundo gráfico) | Fila de aceite | KPIs de status = contagem da mesma tabela |

Highlight no overview; filter duro na fila de trabalho (benchmark 6.3).

### 3.8 Comparação (só eixos que o produto já tem)

Não há comparação de períodos na IA (dado inexistente na jornada).

| Pergunta | Onde |
| --- | --- |
| Qual categoria está pior? | Tabela da etapa 1 |
| Saúde vs curva ABC? | Mapa (filho do diagnóstico) |
| Como o recorte se parte se eu mudar a dimensão? | Árvore |
| Este SKU vs a família? | Painel da etapa 2 (já existe) |
| Share marca vs categoria? | Contexto MPF |
| Ativo vs sair vs lançar? | Projeção |
| Segmento vs resto | Highlight no mix/pirâmide (não apagar o todo) |

### 3.9 Acesso ao detalhamento

Cadeia única, sempre com **voltar à origem**:

```
Diagnóstico (categoria ou alerta)
  → Decisão (lista + evidência)     ← resposta rápida de aceite
      → Ficha SKU                   ← máximo
      → Simulação                   ← se a ação é sair
      → Playbook                    ← se a ação não é só manter/sair
  → Mapa / árvore / ciclo           ← análise sem obrigar aceite
Decisão confirmada
  → Governança
  → Consenso (desativações)
      → Projeção
      → Contexto A/B
```

Clique primário previsível (benchmark 5.4): no número/categoria **afunila**; no SKU da lista **abre evidência**; ficha e simulação são links nomeados.

---

## 4. Justificativa das mudanças

| Mudança | Problema que ataca | Princípio | Padrão de referência |
| --- | --- | --- | --- |
| Uma casca (trilha + H1 + recorte) | P1 chrome triplicado | Clareza, hierarquia | App Hex; trilha curta |
| Apoio como filho, não irmão | P9; descoberta ruim | Simplicidade, exploração | Drillthrough hidden pages |
| Aceite só na etapa 2 | P2 duas casas | Simplicidade, confiança | Tabela = trabalho |
| Recorte único + clique transporta | P5 | Exploração, autonomia | Filter actions / chips |
| Camadas de indicador | P11 | Hierarquia, contexto | KPI + composição |
| Visual ligado à lista | P8, comparação fraca | Comparabilidade | Highlight vs filter |
| MPF: fila com origem; cópia honesta | P4 | Confiança | CTA = estado |
| Rápido na jornada, profundo em “neste recorte” | Iniciante vs avançado | Autonomia | Hex App vs Explore from chart |
| Assistente e Overview fora da árvore até caberem | P6, P15 | Confiança | Definição no ponto de uso |

O que **não** muda de lugar na árvore de negócio: 3 etapas PPA, C→D MPF, A/B secundário, quatro pilares, exceções, regras de ouro, override, lote, mapa, árvore, ciclo, simulação, ficha, fórum, ponte PEC mock.

---

## 5. Fluxos principais

### 5.1 Resposta rápida — SdP

1. Entra no PPA (diagnóstico).  
2. Lê âncora + alertas no recorte atual (chips).  
3. Vê categoria crítica na tabela.  
4. Clica a linha → recorte aplicado → **Decisão** já na lista de riscos.  
5. Segue para Governança quando a rodada acabou, ou para MPF se o pacote de saídas está confirmado.

### 5.2 Resposta rápida — Categoria (aceite)

1. Entra em **Decisão** (trilha ou via 5.1).  
2. Pirâmide e aba Riscos/Fila.  
3. Seleciona SKU → lê evidência e exceção → confirma ou override.  
4. Lote só na aba Fila (já existe).  
5. Atalho “confirmadas” para revisar; Governança para alinhar.

### 5.3 Análise aprofundada — mesmo recorte

1. No diagnóstico, “Neste recorte” → mapa ABC **ou** árvore **ou** ciclo.  
2. Recorte e chips permanecem.  
3. Voltar = etapa de origem, não home genérico.  
4. “Levar à Decisão” leva a lista já refinada.

### 5.4 Saída com impacto

1. Na Decisão, SKU/lote com alavanca de saída.  
2. “Simular saída” (já existe o destino `/simulacao`).  
3. Volta à Decisão para confirmar.  
4. Consenso MPF vê os **confirmados**; projeção lista os que entram no número — quando o estado estiver alinhado à cópia.

### 5.5 Portfólio futuro — Estratégia

1. Toggle Futuro (MPF); recorte permanece.  
2. Consenso: fila com origem; aceite/recusa/bloqueio.  
3. Contexto A/B opcional.  
4. Projeção: composição com origem das parcelas.

### 5.6 Troca de jornada

Toggle Ativo/Futuro troca a **trilha**, não o recorte. Se houver trabalho não salvo na etapa, o padrão atual do protótipo (estado em memória) permanece — não se inventa modal de descarte.

---

## 6. Impactos nas funcionalidades existentes

Nada é apagado do produto. Muda **onde aparece** e **o que a casca promete**.

| Funcionalidade atual | Impacto de IA | Risco se ignorar |
| --- | --- | --- |
| Rotas `/`, `/riscos`, `/governanca`, `/mpf/*` | Permanecem; rótulos da trilha podem encurtar (Decisão, Consenso) | — |
| `FilterBar` | Sobe para a casca como chips + painel; some da duplicata da página | Recorte invisível |
| Filtros locais da etapa 2 | Viram “refino da lista”; categoria local some | P5 continua |
| `JourneyStrip` + `PageHeader` + `flow-guide` | Colapsar em uma orientação | P1 continua |
| `/acoes` | Sai da nav principal; entra em “Neste recorte” da Decisão; **continua confirmando** no mesmo contexto | Duas casas se o menu antigo ficar |
| `/confirmadas` | Filha de Decisão/Governança, não irmão de mapa | Empty state hoje aponta só para `/acoes` — precisa apontar para Decisão |
| `/mapa`, `/arvore`, `/ciclo-vida`, `/categoria` | Filhos do diagnóstico; strip PPA some | Apoio parece jornada |
| `/simulacao` | Filha da Decisão; seed atual permanece | — |
| `/sku/:id` | Detalhe com voltar à Decisão + recorte | — |
| Toggle PPA/MPF | Não navega para `/` ou consenso **apagando** a leitura de apoio sem o recorte; destino = primeira etapa da outra jornada **com o mesmo FilterContext** | P9 |
| Consenso fallback 12 SKUs | IA: rotular origem; não vender como “só PPA” | Confiança |
| Cenário MPF | Bloco de leitura, não de input da projeção, até o cálculo usar | P4 |
| Projeção vs aceite consenso | Cópia e hierarquia só mostram o que o estado faz; alinhar estado é passo posterior de implementação | P4 |
| Fórum `forumTopics` | Continua; bloco “da sessão” usa `confirmed` já existente | Cópia mentirosa |
| Filtros off em governança | Mantidos; copy na casca | Pessoa acha que o recorte vale |
| Chat | Utilitário separado; só cita nós desta IA | P6 |
| `OverviewPage`, `SystemStatusBar` | Fora da navegação; não reativar na IA | IA fantasma |
| Ajuda (`ModuleHelp`) | Uma vez: decisão da etapa + definições; não repete H1 | Ruído |
| PEC mock, publicar fórum mock | Permanecem rotulados mock | — |
| Regras de ouro, exceções, evidências, lote, override | Caminho crítico da Decisão/Consenso; não vão para tooltip | Perda de confiança |

**Não impactado (preservar):** cálculos de score, `buildDeactivationImpact`, `exceptionsForSku`, `goldenRules`, `ConfirmedActionsContext`, gerador de SKUs, fotos, DSGB Flora onde já está.

---

## 7. O que esta proposta não é

- Não é wireframe nem DS.  
- Não é backlog de features.  
- Não inclui período a período, Explore genérico, X-ray nem reativação da Overview.  
- Não reduz etapas de negócio.

---

## Próximo passo (quando aprovado)

Traduzir esta árvore em estrutura de telas (zonas por página) **ainda sem código**, ou em plano de implementação tela a tela.
