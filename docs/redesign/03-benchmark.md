# Benchmark de experiência — análise de dados

**Base:** `01-diagnostico.md`, `02-visao-de-experiencia.md`  
**Referências:** Tableau, Power BI, Metabase, Hex, Looker  
**Data:** 13/12/2026  
**Escopo:** padrões de *experiência*, não de skin visual. Nenhum layout, paleta ou componente desses produtos deve ser copiado.

**Método:** padrões recorrentes na literatura de produto e na documentação oficial (ações de filtro Tableau; painel de filtros, drillthrough e tooltips de página Power BI; Explores e filtros de dashboard Looker; drill-through, click behavior e X-rays Metabase; Apps, project filters e Explore Hex). Cada padrão é confrontado com o que o PPA/MPF **já faz** e com os oito princípios da visão.

**Filtro de adequação**

| Veredito | Significado |
| --- | --- |
| **Levar** | Resolve um problema do diagnóstico com dados e fluxos que já existem. |
| **Adaptar** | O mecanismo vale; a forma no GPORT é outra (jornada de decisão, não BI genérico). |
| **Não agora** | Padrão real, mas exige série temporal, modelo semântico extra ou superfície que o protótipo não tem — a visão proíbe inventar. |

Não assumimos que “o que o mercado faz” cabe aqui. PPA/MPF não é um laboratório de queries: é uma **jornada de decisão de portfólio** com análise no caminho.

---

## Como cada referência enquadra a experiência

| Produto | Papel típico da UX | O que nos interessa | O que não copiar |
| --- | --- | --- | --- |
| **Tableau** | Visualização como verbo: marcar, filtrar, destacar, tooltip na marca | Ação na marca carrega recorte; tooltip rico; história guiada | Show Me, marks card, pastiche de dashboard corporativo |
| **Power BI** | Relatório paginado: visão → detalhe; filtros com *escopo* explícito | Drillthrough + voltar; KPI com alvo; tooltip de página; bookmarks como vistas | Painel direito de campos, slicers em pílula, canvas de relatório |
| **Metabase** | Autoatendimento para não analista | Clique abre menu de “e agora?”; zoom in/out; card que filtra o resto | X-ray automático de qualquer tabela; SQL notebook |
| **Hex** | Notebook (complexo) vs App publicada (simples) | Duas profundidades do mesmo trabalho; filtro de projeto com células ligadas; narrativa entre números | Células Python/SQL; estética de notebook |
| **Looker** | Camada semântica + Explore vs dashboard | Definição do campo ao lado do uso; drill a partir do número; chips de filtro; precedência de filtros | Field picker LookML; “Run query” |

---

## 1. Organização de dashboards

### 1.1 Zonas: âncora → distribuição → detalhe

- **Problema que resolve:** tudo com o mesmo peso; a pessoa não sabe por onde começar (diagnóstico: KPIs e pilares em `metric-xl` iguais).
- **Como funciona:** Tableau e Power BI bem construídos colocam 2–4 cartões no topo, um visual de composição no meio, tabela ou lista embaixo. Hex App ordena células nessa sequência com texto entre blocos. Looker dashboard: filtros no topo, tiles em grelha com um destaque.
- **Onde faz sentido:** tela de *leitura* de um recorte estável (nosso diagnóstico, projeção).
- **No GPORT:** etapa 1 e projeção MPF. Um âncora de saudabilidade + alertas de pilar; mix; tabela de categorias. **Levar.** Não transformar a etapa 2 (decisão) num dashboard de tiles — ela é mestre-detalhe.

### 1.2 Relatório vs exploração vs app de decisão

- **Problema:** um único canvas tenta ser overview, Explore e formulário de aceite (diagnóstico: etapa 2 + “Outras leituras” como módulos paralelos).
- **Como funciona:** Looker separa Dashboard (consumo) e Explore (ad hoc). Hex separa App publicada e Notebook. Power BI esconde páginas de drillthrough.
- **Onde faz sentido:** produtos com dois públicos (leitor vs analista).
- **No GPORT:** **Adaptar.** Jornada numerada = “App”. Mapa, árvore, ciclo, simulação = exploração do *mesmo* recorte, não um segundo home. Não criar um Explore genérico tipo Looker (visão: sem construtor novo de cruzamentos).

### 1.3 Texto de narrativa entre visuais

- **Problema:** números soltos sem a pergunta da etapa.
- **Como funciona:** Hex (células de markdown), Tableau Stories, Metabase (caixas de texto no dashboard).
- **Onde faz sentido:** onboarding e leitura executiva.
- **No GPORT:** **Adaptar com parcimônia.** Uma pergunta por etapa (visão). Não reintroduzir três cabeçalhos nem texto de Comitê no H1.

---

## 2. Hierarquia de indicadores

### 2.1 KPI com status, não só valor

- **Problema:** score sem escala, pilares com unidades misturadas, “% fracos” só na cor (diagnóstico P11).
- **Como funciona:** visual KPI do Power BI (valor, meta, tendência, semáforo). Tableau: big number + subtítulo + delta. Looker: description do measure no hover do campo.
- **Onde faz sentido:** quando existe meta ou série. Sem isso, o padrão degrada para “número grande”.
- **No GPORT:** **Adaptar.** Mostrar escala (ex. 0–100) e unidade no âncora; alertas de pilar como *leitura do âncora*, não segundo KPI. Meta 2029 e `categoryProgress` só onde o dado já existe. **Não agora** para sparkline/YoY no score — o mock da jornada atual não é uma série do recorte.

### 2.2 Um âncora, poucos alertas

- **Problema:** oito números gritam juntos.
- **Como funciona:** relatórios executivos Power BI / landing Tableau: um número da pergunta, o resto em tamanho menor ou em composição.
- **Onde faz sentido:** primeira tela da jornada.
- **No GPORT:** **Levar.** Alinha à visão (hierarquia) e ao diagnóstico (score duplicado no KPI e no pilar Saúde).

---

## 3. Filtros e segmentações

### 3.1 Um recorte visível, com escopo explícito

- **Problema:** filtro global fechado + filtro local de categoria na etapa 2; pessoa não sabe o que vale (P5).
- **Como funciona:** Power BI nomeia Report / Page / Visual e mostra “(All)” vs valor. Looker declara precedência (cross-filter > visual > dashboard > query). Hex marca células ligadas ao project filter. Tableau distingue filtro do dashboard vs da planilha.
- **Onde faz sentido:** sempre que houver mais de um nível de recorte.
- **No GPORT:** **Levar o princípio, não o painel lateral.** Uma barra de recorte (já existe: marca-mãe, categoria, marca, papel, SKU). Etapa 2 **não** duplica categoria. Linha de status única: “N de M · filtros ativos”. Escopos extras (faixa da pirâmide, lente) são *refino da lista*, rotulados como tal — não como segundo portfólio.

### 3.2 A marca/célula *é* o filtro (cross-filter)

- **Problema:** “Aprofundar” navega sem aplicar o valor clicado (P5).
- **Como funciona:** Tableau Filter Action (selecionar marca filtra alvos). Metabase: clique atualiza filtro do dashboard. Hex: clique no chart oferece aplicar a elementos ligados. Looker: cross-filter no dashboard.
- **Onde faz sentido:** overview e detalhe **do mesmo** universo.
- **No GPORT:** **Levar.** Clique em categoria, faixa da pirâmide ou célula do mapa ABC aplica o recorte e, se houver navegação, **leva o recorte**. Limpar seleção restaura o recorte anterior de forma explícita (Tableau: leave / show all / exclude — escolher *show all* visível).

### 3.3 Chips de filtro, não só dropdowns escondidos

- **Problema:** recorte invisível até abrir `<details>`.
- **Como funciona:** Looker e Metabase mostram chips do que está aplicado; remover chip = limpar aquele campo.
- **Onde faz sentido:** leitores que não abrem “filtros avançados”.
- **No GPORT:** **Levar.** Chips do recorte global sempre visíveis quando houver valor; “Limpar” já existe.

### 3.4 Filtro avançado no painel (contains, not in…)

- **Problema:** analista precisa de expressões.
- **Como funciona:** Power BI Basic vs Advanced no Filter pane.
- **No GPORT:** **Não agora.** A busca de SKU e os enums atuais cobrem o MVP. Não abrir um construtor de predicados.

---

## 4. Comparações entre períodos

### 4.1 Período + período de comparação

- **Problema:** tendência ilegível (“subiu ou caiu?”).
- **Como funciona:** Power BI (time intelligence / slicer relativo), Tableau (relative date + table calc), Looker (date filter + measure de comparação), Metabase (agrupar por tempo).
- **Onde faz sentido:** métricas com série e calendário confiável.
- **No GPORT:** **Não agora** como padrão da jornada. O diagnóstico e a visão recusam inventar série. Comparação **já existente** e adequada: categoria vs categoria, família lado a lado, saúde × ABC, share marca vs categoria (MPF contexto), ativo vs saída vs lançamento (projeção). Se no futuro o dado tiver ciclo/PEC, aí sim período.

### 4.2 Comparar segmento vs resto

- **Problema:** número isolado sem base.
- **Como funciona:** Metabase X-ray “Compare to the rest”; Tableau highlight (destaca sem remover o contexto).
- **Onde faz sentido:** mix e pirâmide.
- **No GPORT:** **Adaptar.** Destacar a faixa/categoria selecionada **mantendo** o mix visível (highlight, não só filter que apaga o contexto). Útil na etapa 1–2. Não gerar dashboard automático “vs resto” tipo X-ray.

---

## 5. Exploração e detalhamento

### 5.1 Drillthrough com volta ao ponto de origem

- **Problema:** detalhe sem “de onde vim”; toggle PPA/MPF descarta a tela (diagnóstico P9, visão: exploração com volta).
- **Como funciona:** Power BI cria botão Voltar automático na página de drillthrough e recomenda *esconder* a página de detalhe da navegação principal. Tableau: ação de ir + parâmetro de retorno.
- **Onde faz sentido:** ficha de entidade (SKU, categoria).
- **No GPORT:** **Levar.** `/sku/:id`, simulação e leituras de apoio: voltar para a etapa e recorte de origem — não um menu genérico “Diagnóstico”. Páginas de apoio não competem com as etapas numeradas (equivalente a hide page).

### 5.2 Drill na hierarquia *dentro* do visual

- **Problema:** mudar de nível (categoria → marca → SKU) sem perder o gráfico.
- **Como funciona:** Power BI drill mode; Tableau hierarchies; Looker clique no valor abre linhas do próximo nível.
- **Onde faz sentido:** dimensão hierárquica única.
- **No GPORT:** **Adaptar via árvore já existente**, não novo controle de hierarquia em todo gráfico. Tabela de categorias → lista de SKUs da etapa 2 é o drill principal.

### 5.3 “Explore from here” / Explore a partir do chart

- **Problema:** o avançado precisa sair do caminho guiado.
- **Como funciona:** Looker Explore from Here; Hex Explore no chart da App; Metabase drill menu (filtrar, ver registros).
- **Onde faz sentido:** analistas; nunca como única porta.
- **No GPORT:** **Adaptar.** A profundidade já é mapa / árvore / ciclo / simulação / playbook. Um comando “ver este recorte no mapa” a partir do diagnóstico basta. **Não agora** um Explore Looker (dimensões livres + Run).

### 5.4 Menu de clique: filtrar vs ir vs atualizar recorte

- **Problema:** clique ambíguo (navega? filtra? abre ficha?).
- **Como funciona:** Metabase click behavior (drill menu *ou* destino *ou* filtro). Tableau: hover / select / menu na ação.
- **Onde faz sentido:** muitos destinos possíveis no mesmo visual.
- **No GPORT:** **Adaptar com um clique primário previsível.** Diagnóstico: clique na categoria = recorte + ir à decisão. Pirâmide: clique = filtrar lista. Lista: clique = selecionar SKU (evidência). Destinos extras (ficha, simulação) como link explícito, não menu de BI. Evitar o menu Metabase completo — ruído para iniciante.

---

## 6. Gráficos e tabelas

### 6.1 Encoding fiel à magnitude

- **Problema:** pirâmide com largura fixa `92 − i×14%`; mixes irmãos sem ênfase no risco (P8).
- **Como funciona:** Tableau (tamanho do mark = medida); barras Metabase/Looker com eixo e valor.
- **Onde faz sentido:** sempre que o rótulo cita SKUs ou GMV.
- **No GPORT:** **Levar.** Pirâmide e barras de mix/projeção proporcionais ao dado do rótulo; mesma casa decimal. Não importar treemap/scatter da Overview só porque o Tableau usa.

### 6.2 Tabela como superfície de trabalho, gráfico como situação

- **Problema:** decisão escondida atrás de visualização.
- **Como funciona:** Looker Data pane + viz; Hex tabela + chart; Power BI matrix para linhas acionáveis.
- **Onde faz sentido:** etapa de aceite (SKU a SKU).
- **No GPORT:** **Levar.** Etapa 2 e consenso: lista/tabela é o trabalho; pirâmide/KPI são orientação. Alinha à visão.

### 6.3 Highlight vs filter

- **Problema:** filtrar some o contexto da comparação.
- **Como funciona:** Tableau highlight; Power BI cross-highlight vs cross-filter.
- **Onde faz sentido:** mix, mapa ABC, família.
- **No GPORT:** **Levar** no diagnóstico e no mapa (célula selecionada destaca, totais da linha permanecem). Filter duro quando a tarefa é a *fila* da etapa 2.

---

## 7. Tooltips e contextualização

### 7.1 Definição do indicador no ponto de uso

- **Problema:** “canal frágil”, score e % fracos definidos só no código ou num `<details>` distante (P11, princípio Contexto).
- **Como funciona:** Looker field description; Power BI tooltip nativo; Tableau viz in tooltip.
- **Onde faz sentido:** todo KPI e badge de classe.
- **No GPORT:** **Levar.** Tooltip curto: o que é, unidade, recorte, como foi cortado (ex. score &lt; 45 e GMV de canal &gt; 0,05). Sem parágrafo de Working Day.

### 7.2 Tooltip de página (mini-viz no hover)

- **Problema:** aprofundar exige mudar de tela.
- **Como funciona:** Power BI report page tooltip (card + sparkline, canvas pequeno); Tableau viz in tooltip.
- **Onde faz sentido:** tendência ou quebra leve. Power BI recomenda: tooltip para olhar, drillthrough para ler tabela.
- **No GPORT:** **Adaptar no limite.** Hover na categoria pode mostrar SKUs / GMV / % fracos (já na linha da tabela). **Não agora** tooltip-página com scatter ou série. Exceções e evidências **não** cabem em tooltip — são decisão (painel da etapa 2).

### 7.3 Assistente alinhado ao que está na tela

- **Problema:** chat cita matriz Saúde × FE fora da rota (P6) — quebra confiança.
- **Como funciona:** Hex/Looker (quando há AI) resumem o Explore/App atual, não um modelo antigo.
- **No GPORT:** **Levar.** Só telas roteadas. Separar perfil e chat (P7). Não é padrão dos cinco BI clássicos; é padrão de *confiança* que eles tratam via definições semânticas.

---

## 8. Navegação

### 8.1 Navegação guiada curta + detalhe oculto

- **Problema:** 3 etapas + 7 leituras no mesmo peso; chrome triplicado (P1, P9).
- **Como funciona:** Power BI tabs poucas + páginas hidden; Tableau stories ou container com botões; Hex App com nav mínima vs notebook completo.
- **Onde faz sentido:** produto com caminho feliz e profundidade.
- **No GPORT:** **Levar.** Trilha PPA 1–3 e MPF consenso–projeção. Apoio não ganha `JourneyStrip`. Contexto A/B permanece secundário.

### 8.2 Estado da investigação (recorte) sobrevive à navegação

- **Problema:** drill perde filtro; toggle de jornada reseta contexto.
- **Como funciona:** prática de dashboard (Fuselab e ações Tableau): o pacote filtro + seleção + ordenação é a “investigation state”; o Voltar restaura.
- **Onde faz sentido:** qualquer drill.
- **No GPORT:** **Levar.** Recorte global único; aprofundar não remonta filtro. Troca PPA/MPF é explícita; o recorte permanece (visão).

### 8.3 Destino do clique = próxima pergunta, não “mais um relatório”

- **Problema:** CTAs triplicados “seguir para…”.
- **Como funciona:** Metabase destino customizado; Power BI botão de drillthrough só quando o contexto existe.
- **No GPORT:** **Adaptar.** Um CTA primário por etapa, alinhado ao estado real (não “alimenta a projeção” se o número não usa o consenso).

---

## 9. Complexidade progressiva

### 9.1 App simples / analista profundo (Hex)

- **Problema:** iniciante e avançado no mesmo canvas lotado (P3).
- **Como funciona:** editor monta o Notebook; stakeholder usa a App (filtros e charts). Explore opcional no chart.
- **Onde faz sentido:** um artefato, duas permissões de profundidade.
- **No GPORT:** **Levar o modelo mental, não o notebook.** Jornada = App. Lentes, árvore, simulação = profundidade. Sem segundo login.

### 9.2 Progressive disclosure de controles

- **Problema:** lentes, nichos, busca e pirâmide antes da lista (P3).
- **Como funciona:** Metabase query builder em passos; Looker filtros no pane, campos no picker; Power BI bookmarks para “vista simples / vista completa”.
- **Onde faz sentido:** telas com mais de ~4 controles.
- **No GPORT:** **Levar.** Etapa 2: distribuição → lista → evidência; “Refinar lista” recolhe lentes e nichos. Bookmarks Power BI **adaptar** só se precisarmos de vista riscos vs fila — hoje já há abas; não criar motor de bookmarks.

### 9.3 X-ray / insights automáticos

- **Problema:** não saber o que perguntar.
- **Como funciona:** Metabase gera dashboard e sugere zoom in/out/related.
- **Onde faz sentido:** tabela crua, usuário perdido.
- **No GPORT:** **Não agora.** A jornada já diz a pergunta. Gerar cards automáticos aumentaria ruído. Insights do chat só se forem do recorte atual.

---

## 10. Experiência para não especialistas

### 10.1 Linguagem da pergunta, não da ferramenta

- **Problema:** “lente briefing”, “peer group”, kicker de Comitê.
- **Como funciona:** Metabase (“Automatic insights”, “Zoom in”); dashboards Looker com título de negócio; Hex App com prosa.
- **Onde faz sentido:** primeira exposição.
- **No GPORT:** **Levar.** Título = pergunta da etapa. Jargão na evidência e na ajuda. Lentes com nomes da tarefa (“sem briefing de desativação”), não de pipeline interno, se a cópia atual for opaca.

### 10.2 Recomendação como ponto de partida (não “a verdade do modelo”)

- **Problema:** score lido como ordem; exceção tarde (hipótese 10 do diagnóstico).
- **Como funciona:** os BI clássicos mostram o número; a *governança do número* é fraca neles. Looker se aproxima (description, yesno de negócio). Hex App de decisão coloca o controle ao lado do chart.
- **Onde faz sentido:** ferramenta de decisão, não só de BI.
- **No GPORT:** **Não copiar o BI aqui — é vantagem nossa.** Manter evidências a favor/contra, exceções e regras de ouro no caminho crítico. O benchmark serve para *achar* o SKU, não para suavizar o override.

### 10.3 Foco / uma coisa por vez

- **Problema:** overflow no notebook (P14).
- **Como funciona:** Power BI Focus mode; Tableau full viz.
- **Onde faz sentido:** visual denso (mapa, árvore, simulação).
- **No GPORT:** **Adaptar.** Etapa 2 em duas colunas no desktop; no estreito, lista e evidência em sequência com o SKU selecionado preso no topo — sem inventar “focus mode” de produto BI.

---

## Síntese: o que levar para o PPA/MPF

### Levar (encaixa na visão e no diagnóstico)

1. Zonas âncora → distribuição → detalhe nas telas de leitura.  
2. Um âncora + alertas, não oito números iguais.  
3. Recorte único, visível em chips, com escopo claro (portfólio vs refino da lista).  
4. Clique na marca aplica e **transporta** o recorte.  
5. Highlight para comparar; filter para trabalhar a fila.  
6. Encoding proporcional ao dado do rótulo.  
7. Tabela como superfície de aceite; gráfico como situação.  
8. Tooltip de definição no indicador.  
9. Drill com volta à origem; apoio fora da trilha numerada.  
10. Jornada = “App”; mapa/árvore/simulação = profundidade (modelo Hex).  
11. Controles avançados recolhidos (etapa 2).  

### Adaptar (mecanismo sim, forma BI não)

- Escopo de filtro Power BI → uma frase de recorte, não Filter pane.  
- Drillthrough → ficha SKU e simulação, não página escondida de relatório.  
- Click menu Metabase → um clique primário previsível + links nomeados.  
- Field description Looker → tooltip e linha de apoio, não LookML.  
- Compare to the rest → highlight no mix/pirâmide.  

### Não agora (padrão real, produto errado ou dado inexistente)

- Comparação de períodos / time intelligence.  
- Explore genérico (Looker) ou X-ray (Metabase).  
- Filter pane avançado (contains / not in).  
- Tooltip-página com mini-dashboard ou scatter da Overview.  
- Bookmarks como produto.  
- Visual KPI com tendência sem série.  
- Copiar chrome Tableau/Power BI/Looker.

---

## Relação com os cinco problemas prioritários

| Problema | Padrões que atacam |
| --- | --- |
| Chrome triplicado | 1.3 parcimônia de narrativa; 8.1 trilha curta; modelo App Hex |
| Duas casas de decisão | 1.2 relatório vs exploração; 6.2 tabela de trabalho numa superfície |
| Etapa 2 sobrecarregada | 9.2 disclosure; 5.4 clique previsível; 6.2 lista + detalhe |
| Ponte PPA→MPF falsa | 8.3 CTA = estado real (confiança; os BI falham nisso — nós não copiamos) |
| Recorte que não viaja | 3.1–3.3; 5.1; 8.2 investigation state |

---

## Princípio extra deste benchmark

**Somos um produto de decisão que usa análise, não um BI que ocasionalmente decide.**  
Dos cinco, Hex (App vs profundidade) e Looker (definição no ponto de uso + drill no número) são os mais próximos da visão. Tableau e Power BI ensinam recorte, highlight e drillthrough. Metabase ensina o clique do não especialista — com o cuidado de não virar um menu de opções.

Toda aplicação no redesign continua subordinada a: princípio da visão **e** problema do diagnóstico **e** dado já existente.
