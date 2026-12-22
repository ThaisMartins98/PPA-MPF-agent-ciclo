# Direção visual — PPA + MPF

**Base:** arquitetura (`04`) e fluxos (`05`); tokens atuais em `src/styles/flora-tokens.css`, casca em `gport-shell.css`, páginas em `index.css`.  
**Data:** 13/12/2026  
**Escopo:** linguagem visual do redesign. **Não implementar neste passo.**  
**Identidade a preservar:** GPORT (navy `#011e38`), ação Flora (`#1e6bff`), família Sofia Pro / Circular (com fallback), raios 4/8, superfícies claras. Não copiar skin de Tableau/Power BI.

Posicionamento: ferramenta **corporativa de decisão com análise** — editorial, densa e calma. Não é um dashboard de cards KPI repetidos, não é um notebook, não é um relatório Power BI.

---

## 1. Análise do design atual

O que já funciona e deve continuar:

- Marca **navy** no toggle ativo, no “G” e na leitura de autoridade.  
- **Azul de ação** em links, botão primário e foco.  
- Fundo cinza-azulado (`#f4f6f8` / `#f5f7fa`) e superfície branca.  
- Botões Flora (primary / secondary / ghost) e selects da barra de filtro.  
- Matriz ABC com uma escala ouro/prata/sub ( paleta própria, não arco-íris genérico).  
- Largura de conteúdo ~1180 px, adequada a analista em desktop.

O que define o *problema* visual (além da IA):

- **Fazenda de cards:** `.panel` + `box-shadow` em KPI, pilar, mix, tabela e CTA — todos o mesmo peso.  
- **Três cabeçalhos** empilham tipo e botões antes do dado.  
- **Tipografia dupla:** `FloraTypography` (heading/title/body) convive com `.page-title` 1,5 rem, `.metric-xl` 1,75 rem, `.eyebrow` uppercase azul, `.tiny` 0,75 rem. Sofia está no token; o CSS importa só **Roboto**.  
- **Cor semântica quebrada:** `--flora-color-feedback-positive` = o mesmo azul da ação; `.risk-baixo` também é azul; saúde, uniqueness, papel e família de ação reutilizam as mesmas classes `tone-*`.  
- **Tabela:** `th` navy, uppercase, sticky — bloco pesado demais para uma ferramenta de leitura contínua.  
- **Badges** em fileira na lista (saúde + rótulo + ação + ciclo + papel).  
- **Gradientes** em `.action-explain` e `.panel.highlight` (azul lavado) — ruído, não hierarquia.  
- **Hex soltos** na casca (`#011e38`, `#e5e7eb`, `#f5f7fa`) ao lado de tokens Flora.  
- **Token quebrado:** `--radius-pill: var(--flora-border-radius-4)` (4 px, não pílula).  
- **Espaço:** mistura `1rem`, `0.85rem`, `12px`, `16px`, `20px` na casca vs `stack-lg` 16 px nas páginas.  
- **Dois `.chip`** em `index.css` (legado + jornada).  
- Gráficos: barras 8 px sem eixo; pirâmide com cor de faixa mas largura não proporcional (já na visão).

O resultado é *SaaS dashboard 2022*: muitos retângulos iguais, muita cor de badge, pouca escala entre “o número da pergunta” e o resto.

---

## 2. Inconsistências (inventário)

| Tema | Inconsistência |
| --- | --- |
| Marca | Header GPORT navy legado no CSS do `shell` vs casca `flow` clara |
| Fonte | Token Sofia/Circular vs `@import` Roboto |
| Tipo | Flora variants vs classes locais (page-title, metric-xl, lede, tiny) |
| Espaço | Escala Flora 4–32 vs rem soltos vs px na casca |
| Sombra | Todo `.panel` elevado; casca sem elevação |
| Raio | 8 px painéis, 6 px tabela, 10 px marca, 12 px toggle |
| Borda | `--gport-border` vs hex `#e5e7eb` na casca |
| Primário | Navy (toggle) e azul (botão) competem como “o” ênfase |
| Feedback | Positive = info = action blue |
| Risco | Alto vermelho, médio âmbar, baixo **azul** (não “ok”) |
| Status fórum/MPF | Reusa `.risk-*` |
| Badge | 5+ sistemas de tone (saúde, uniqueness, papel, família, label) |
| Tabela | Header navy vs tabelas “quiet” (`.table-quiet`) |
| Select | Flora na FilterBar, nativo na etapa 2 |
| Chip | Dois blocos CSS; ativo às vezes navy, às vezes borda azul |
| Gráfico | Mix cinza único vs FE com classe vs pirâmide ouro/prata/sub |
| CTA | Flora + `flora-button` em `Link` cru na CategoryPage |

---

## 3. Linguagem visual proposta

**Nome de trabalho:** *GPORT Analítico* — a casca da plataforma (navy, Sofia, azul de ação) aplicada a uma **folha de análise**, não a um mural de cards.

Princípios visuais (além dos oito de experiência):

1. **Uma superfície de trabalho por zona** — o dado mora num plano contínuo (fundo de página + divisões tipográficas). Card só para *objeto* (SKU selecionado, empty, diálogo).  
2. **Escala, não moldura** — hierarquia por tamanho, peso e espaço; não por sombra.  
3. **Cor como dado** — navy = estrutura e recorte ativo; azul = ação do usuário; escala de saúde = só classes de portfólio; o resto é neutro.  
4. **Número tabular, texto editorial** — métricas alinhadas, títulos em frase (pergunta da etapa), sem uppercase em massa.  
5. **Denso e respirável** — mais informação por viewport que hoje *depois* de tirar chrome e cards; não comprimir linha de tabela abaixo de ~36 px.  
6. **Sofisticação quieta** — 0 gradiente, 0 sombra de marketing, 0 ilustração. Acento = 4 px navy ou azul no âncora e no SKU selecionado.

Metáfora: relatório interno bem diagramado (tipo memorandum + planilha), não “analytics startup”.

O que **não** faremos: glassmorphism, dark mode neste ciclo, ilustrações, ícones coloridos em toda nav, KPI em quatro tiles iguais, header navy em toda a viewport (a casca clara atual é a identidade certa para leitura; navy fica no toggle, marca e estados ativos).

---

## 4. Padrões de componentes

Mapa do que existe → como se comporta no redesign. Componentes Flora quando já cobrem o padrão.

| Peça | Padrão | Card? |
| --- | --- | --- |
| Casca | Fundo `--surface-canvas`; conteúdo 1180; uma faixa de jornada + recorte | Não |
| Toggle PPA/MPF | Segmented control (já existe); ativo = preenchimento navy | Não |
| Trilha de etapas | Texto + indicador de etapa atual (linha ou peso), não stepper 3D | Não |
| Recorte | Chips; painel de campos numa linha; sem sombra | Não |
| H1 | Pergunta da etapa; um CTA primário à direita | Não |
| Âncora | Bloco tipográfico (número grande + definição), borda à esquerda 3 px navy | Não (não é tile) |
| Alertas | Três números em linha, separados por regra, sem caixa | Não |
| Mix / pirâmide / matriz | Visual no fluxo, fundo transparente, eixo/rótulo | Não |
| Tabela | Superfície da página; header *light*; linha hover neutro | Não |
| Lista de SKU | Linhas; selecionada = fundo `--surface-selected` + barra 3 px azul | Não |
| Painel de evidência | **Único card elevado** da etapa 2 (objeto SKU) | Sim |
| Empty | Um card leve ou estado in-line | Opcional |
| Filtro refino | Grupo “Refinar lista” recolhido; chips de faixa | Não |
| Botão | Flora primary / secondary / ghost / sm | — |
| Select / input | Sempre Flora (etapa 2 deixa o nativo) | — |
| Badge | No máximo **dois** na linha (saúde + ação ou exceção); os outros na evidência | — |
| Tag de recorte | Chip navy outline; removível | — |
| Dialog ajuda / chat | Superfície elevada Flora (já há) | Sim |
| CTA de etapa | Um primary; ghost para voltar | — |

**Proibido como padrão de tela:** `grid-4` de `.kpi-panel` iguais; `.panel` em volta de cada mix; sombra em tabela.

---

## 5. Hierarquia tipográfica

Fonte **primária:** Sofia Pro (token). Fallback: Roboto, system-ui — o `@import` deve servir Sofia **ou** o stack Flora, não só Roboto.  
**Secundária (números):** mesma família em `tabular-nums`; se Circular estiver disponível, usá-la só em métricas.

Alinhamento aos variants Flora já existentes:

| Papel | Variant Flora | Tamanho alvo | Peso | Uso |
| --- | --- | --- | --- | --- |
| Pergunta da etapa (H1) | `heading` | 28 px / 1,75 rem | 700 | Um por tela |
| Nome do SKU / seção | `title` | 18 px | 600 | Painel, `h3` de bloco |
| Âncora numérico | — | 40 px | 700 | Só o âncora da pergunta |
| Alerta / KPI secundário | — | 22 px | 600 | Não competir com âncora |
| Corpo | `body` | 14 px | 400 | Ledes curtos, evidência |
| Tabela | `body` | 13–14 px | 400 | Células; header 12 px 600, **sentence case** |
| Meta / chip / definição | `caption` | 12 px | 400 | “0–100 · média do recorte” |
| Label de campo | `label` | 11–12 px | 600 | Filtros; **sem** tracking alto |
| Eyebrow | `label` | 11 px | 600 | Só jornada (“PPA · etapa 1”), cor navy/secondary, **não** azul uppercase de marketing |

Linha: 1,35 títulos; 1,5 corpo; 1,2 números. Corpo de apoio `max 65–72 ch`.  
**Não usar** `.eyebrow` azul + uppercase no H2 da página.  
**Não usar** `.risk` uppercase para status de fórum — virar texto sentence case + ponto de cor.

---

## 6. Espaçamentos e dimensões

Escala **só Flora** (4, 8, 12, 16, 24, 32). Proibido misturar 0,85 rem / 1,05 rem novos.

| Token | Uso |
| --- | --- |
| 4 | Gap interno de chip, barra de seleção 3–4 px |
| 8 | Gap entre label e valor; padding compacto de chip |
| 12 | Gap entre colunas de alerta; padding de célula (tabela) |
| 16 | Padding de evidência; gap entre linhas de um bloco |
| 24 | Gap entre **zonas** (âncora → mix → tabela) |
| 32 | Gap após a casca / entre etapas visuais grandes |

**Layout**

- Conteúdo: `min(1180px, 100% − 48px)` (manter).  
- Casca: padding vertical 16; trilha 8; recorte 12; depois H1.  
- Etapa 2 desktop: lista `minmax(0, 1fr)` + evidência `400–440 px`, gap 24; evidência `sticky` top 16.  
- Linha de tabela / SKU: altura mínima ~40–44 px.  
- Âncora: padding 16 0, sem caixa 24.  
- Botão Flora sm / md inalterados.  
- Raio: **8** superfícies e controles; **4** chips densos e barra de seleção; **pill** só no toggle interno e avatar (corrigir o token).  
- Sombra: **somente** evidência SKU, dialog, dropdown. Resto: 1 px `--border-subtle`.  
- Focus: anel 2 px azul ação (já no chat); aplicar a pirâmide, chips e linhas clicáveis.

---

## 7. Cores semânticas

Preservar marca. Separar **estrutura**, **ação** e **dado**.

### Estrutura (identidade)

| Papel | Token atual | Hex |
| --- | --- | --- |
| Navy | `--flora-color-brand-primary` | `#011e38` |
| Navy 2 | `--flora-color-brand-secondary` | `#0b2847` |
| Canvas | `--flora-color-container-solid-secondary` | `#f4f6f8` |
| Superfície | `--flora-color-container-solid-primary` | `#ffffff` |
| Superfície 2 | tertiary | `#eef2f7` |
| Selecionado | novo uso | navy 4% ou `#e8eef8` (já no avatar) |
| Borda | subtle / strong | `#e5e7eb` / `#d1d5db` |
| Texto | primary / secondary / disabled | `#1f2937` / `#4b5563` / `#9ca3af` |
| On navy | on-brand | `#ffffff` |

### Ação (só interação)

| Papel | Token | Hex |
| --- | --- | --- |
| Ação | `--flora-color-action-primary` | `#1e6bff` |
| Hover / pressed | já existem | `#1557d6` / `#0f4ab8` |

Azul **não** significa “saudável”, “risco baixo” nem “positivo de negócio”.

### Dado — saúde (única escala cromática longa)

Ordem do mix, da pior para a melhor, em tons sóbrios (não saturados):

| Classe | Papel | Direção |
| --- | --- | --- |
| Crítico | negativo | `#dc2626` (negative Flora) |
| Subperformante | alerta forte | `#ea580c` (`--sub` atual) |
| Sensível | atenção | `#d97706` (warning Flora) |
| Consolidada | estável | navy 60% ou `#0b2847` |
| Exponencial | destaque positivo de **portfólio** | navy cheio `#011e38` |
| Sem dados | neutro | `#9ca3af` |

Barras do mix: essa escala. Pirâmide Ouro/Prata/Sub: manter a família verde-oliva / areia / rosa-cinza da **matriz** (já específica) — não recolorir com o azul de ação.

### Feedback de interface (não é saúde)

| Estado | Cor | Não usar |
| --- | --- | --- |
| Erro de sistema / risco alto | `#dc2626` | — |
| Aviso | `#d97706` | — |
| Sucesso / confirmado / risco baixo operacional | **verde** próprio, ex. `#0f7b5a` (novo token `--feedback-positive` **distinto** do azul) | azul de ação |
| Info | azul de ação | — |
| Exceção (override possível) | warning, 1 pill | vermelho de crítico |
| Bloqueado regra de ouro | negative | — |
| Mock / PEC | secondary text + tag neutra | laranja “proto” no meio da análise |

Uniqueness e papel estratégico: **neutro + texto**, ou um único cinza com ícone, para parar de competir com saúde. Família de ação: reusa a escala de saúde só quando a família é “Sair”; Acelerar/Recuperar = navy/warning, não um quarto arco-íris.

---

## 8. Padrões: gráficos, tabelas, filtros, estados

### Gráficos

- Um visual = uma pergunta no `title` (`h3` 18 px).  
- Encoding proporcional (visão + benchmark).  
- Track: `--surface-2`; fill: escala de saúde ou navy para composição MPF (remanescente navy, lançamento azul ação, saída negative).  
- Altura de barra 10 px; gap 8.  
- Sem 3D, sem gradiente, sem eixos fantasma. Se precisar de eixo, linha 1 px `#e5e7eb` e ticks em caption.  
- Matriz ABC: células atuais; selecionada = borda 2 px navy, não glow.  
- Curva de ciclo: stroke navy 2 px; pin azul ação.  
- Legenda: caption, à direita ou abaixo, não em badge.  
- Highlight: opacidade 1 no foco, 0,35 no resto — não filtrar o contexto no overview.

### Tabelas

- Header: fundo `--surface-2` ou branco; texto secondary 12 px 600; **sem** uppercase navy.  
- Linha zebra opcional muito leve (`#f9fafb`) ou só hover `#e8eef8`.  
- Números à direita, `tabular-nums`.  
- Primeira coluna (nome) 600, link navy/ação no hover.  
- Sem sombra no `table-wrap`; borda 1 px; raio 8 no wrap, não em cada célula.  
- Densidade: padding 12 16; não compactar abaixo disso na jornada.  
- Ordenação: indicador no `th` (já há sort na etapa 2 — visualmente o mesmo que Flora).

### Filtros

- **Grupo 1** na casca: uma linha de chips; campo extra em painel sem card (fundo canvas, borda superior 1 px).  
- Chip inativo: borda subtle, texto secondary.  
- Chip ativo: fundo navy 8% ou outline navy, texto navy; × para remover.  
- **Limpar recorte** = ghost sm, só se houver chip.  
- **Grupo 2:** heading caption “Refinar esta lista”; chips de faixa alinhados à pirâmide (mesma cor da faixa).  
- Selects: Flora, altura alinhada aos chips (~40 px).  
- Não usar `<details>` como único revelador do recorte ativo.

### Estados

| Estado | Visual |
| --- | --- |
| Default | canvas + tipo |
| Hover (linha, marca) | fundo selected; cursor pointer |
| Selected (SKU, célula, etapa) | barra 3–4 px azul ou navy + fundo selected |
| Focus teclado | anel 2 px ação |
| Disabled | texto disabled; botão Flora disabled (PEC mock) |
| Empty | título title + um parágrafo + ação ghost (Limpar recorte / ir à Decisão) |
| Confirmado | check discreto + caption “salvo: [alavanca]”; verde de sucesso só no ponto |
| Erro (SKU não encontrado) | texto + link; sem ilustração |
| Loading | **não há no mock**; se aparecer, Flora spinner / skeleton linha, não cards pulse |
| Mock | caption “Protótipo · não envia” junto do controle, tag neutra |

---

## 9. Densidade vs sobrecarga

**Tirar (ruído):** sombra em massa, grid de 4 KPIs iguais, badges extras na linha, gradiente, uppercase de eyebrow, header de tabela navy, strip+H2 duplicados, lentes sempre abertas.

**Manter densidade útil:** âncora + 3 alertas visíveis sem scroll; tabela de categorias com 5 colunas; lista de decisão com ~8–12 linhas na dobra; evidência completa no card único.

Teste do squint: deve-se ver **número âncora** e **lista/tabela**, não um tabuleiro de retângulos.

---

## 10. O que esta direção não é

- Não é troca de DS (continua Flora / GPORT).  
- Não é dark mode, nova ilustração, nem “glass”.  
- Não redefine a paleta de negócio além de separar positivo ≠ azul de ação.  
- Não implementa componentes neste passo.

---

## Relação com o redesign

| Decisão de UX | Tradução visual |
| --- | --- |
| Um H1 | heading 28, sem page-header clone |
| Um recorte | chips, não FilterBar-card |
| Âncora + alertas | tipo, não `grid-4` panels |
| Etapa 2 lista + evidência | só a evidência é card |
| Apoio filho | mesma casca, sem strip de jornada |
| Confiança | verde de confirmado ≠ azul de clique |

---

## Próximo passo (quando aprovado)

Aplicar a direção em estrutura de zonas por tela (ainda spec) ou no código da casca + diagnóstico como primeira prova, **depois** da aprovação desta linguagem.
