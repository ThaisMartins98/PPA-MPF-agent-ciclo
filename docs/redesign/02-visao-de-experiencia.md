# Visão de experiência — PPA + MPF

**Base:** `docs/redesign/01-diagnostico.md`  
**Data:** 13/12/2026  
**Escopo:** orientar o redesign da experiência. Não cria telas, métricas nem regras novas. Preserva informação, funcionalidades e cálculos já existentes.

A ferramenta continua sendo o módulo **GPORT · Saúde de Portfólio**, com duas jornadas já definidas:

- **PPA** — performance do portfólio ativo (diagnosticar → decidir com explicabilidade → governar).
- **MPF** — modelagem do portfólio futuro (consenso de desativações → projeção consolidada; mercado/cenários como apoio).

---

## Princípios que orientam todas as decisões futuras de design

Estes oito princípios são o filtro de qualquer wireframe, cópia, componente ou priorização. Em conflito, o de cima não anula o de baixo: **confiança** e **clareza** não se negociam; simplicidade não apaga dado.

| # | Princípio | Significa na prática | Não significa |
| --- | --- | --- | --- |
| 1 | **Clareza** | Cada tela responde a uma pergunta. Rótulos dizem o que o número é. Visualização corresponde ao que o rótulo promete (ex.: pirâmide proporcional ao dado mostrado). | Esconder exceção, perda ou regra de ouro. |
| 2 | **Hierarquia** | Um âncora, poucos alertas, depois o restante. Um H1, uma trilha, um avançar por etapa. | Todos os `metric-xl` com o mesmo peso. |
| 3 | **Simplicidade** | Um caminho de decisão. Controles no momento da tarefa. Menos chrome repetido. | Menos etapas de negócio ou menos alavancas. |
| 4 | **Exploração** | Recorte único que viaja no aprofundar. Leituras de apoio abrem o **mesmo** universo, não um módulo paralelo. | Inventar cruzamentos que o produto ainda não calcula. |
| 5 | **Contexto** | Score com escala; GMV com unidade e recorte; “fraco”, “detrator”, “canal frágil” com definição ao lado do indicador; período/variação só quando o dado existir. | Texto institucional (Comitê, PEC, H1) no lugar da definição do indicador. |
| 6 | **Comparabilidade** | Mesma casa decimal, mesmos eixos, família/categoria visíveis no fluxo de decisão — usando tabelas e mapas **já existentes**. | Novo dashboard de tendências temporais se o mock não tiver série. |
| 7 | **Autonomia** | Iniciante cumpre a jornada numerada sem glossário prévio. Avançado alcança lentes, árvore, mapa e simulação sem sair do recorte. | Dois produtos distintos. |
| 8 | **Confiança** | A UI só afirma o que o estado faz. Recomendação = ponto de partida. Exceções ao lado do score. Ponte PPA→MPF verdadeira (o que a tela diz é o que o número usa). Assistente só cita telas roteadas. | “Alimenta o fórum / a projeção / o cenário” se o dado não fluir. |

**Regra de ouro do redesign:** se uma mudança não atende a um princípio **e** a um problema do diagnóstico, não entra.

---

## Experiência ideal

A pessoa abre o GPORT e **sabe em que jornada está** (ativo ou futuro), **o que esta etapa pede** e **qual recorte está vendo** — numa faixa só, sem repetir título três vezes.

Ela **lê o portfólio de longe para perto**:

1. **Situação** — um número âncora de saudabilidade do recorte + alertas dos quatro pilares (já existentes), com unidade e significado.
2. **Onde olhar** — mix e categorias como mapa de atenção, não como segundo dashboard.
3. **O que fazer** — uma lista de trabalho (riscos, oportunidades ou fila) ligada a **uma** superfície de aceite, com o “porquê” e as exceções **ao lado** do SKU escolhido.
4. **O que já foi decidido** — governança e ações confirmadas como memória da sessão, não como conteúdo institucional solto.
5. **O que isso implica no futuro** — consenso de desativação sobre o que o PPA de fato confirmou; projeção que reflete o aceite do consenso; cenário e mercado como leitura, até o cálculo os usar.

Explorar (mapa ABC, categoria, árvore, ciclo de vida, simulação, playbook de alavancas) é **aprofundar o mesmo recorte**, sempre com volta clara à etapa da jornada. A ficha do SKU continua sendo o máximo de detalhe — não o ponto de entrada.

A recomendação permanece o que o produto já declara: **ponto de partida**. Override, justificativa, regras de ouro e bloqueio continuam visíveis. Nenhum gráfico mente sobre magnitude. Nenhum CTA promete um número que outra tela ignora.

Tom da interface: analítico e calmo. Cópia curta, pergunta da etapa visível, ajuda só para a decisão da tela. Perfil e assistente são controles distintos. O assistente, se existir, descreve o que está na jornada atual.

---

## Objetivos principais das pessoas usuárias

Derivados dos papéis já nomeados nas etapas (`ppaJourney`, `mpfJourney`) e das tarefas já implementadas — não de personas inventadas.

### Saúde de Portfólio (dona do diagnóstico contínuo)

- Ver a saudabilidade do recorte nos quatro pilares.
- Saber o que está fraco, detrator, em declínio ou com canal frágil — e o tamanho disso (SKU e GMV).
- Levar a categoria (ou marca) para a etapa de decisão **sem remontar o filtro**.

### Categorias (dona do aceite e das exceções)

- Entender **por que** a recomendação existe (evidências a favor / que tensionam / contexto).
- Ver exceções (tom, complementaridade, família herói, etc.) **antes** de tratar o score como ordem.
- Confirmar, trocar alavanca ou sinalizar desativação — inclusive em lote quando a fila já existir.
- Registrar o alinhamento no fórum da etapa 3.
- No MPF: aceitar, recusar ou respeitar bloqueio por regra de ouro nos SKUs que realmente saíram do PPA.

### Estratégia de Marketing (dona da projeção)

- Ver ativo remanescente + saídas + lançamentos (valores já existentes) num consolidado **legível**.
- Entender o que entra no número (origem: PPA, consenso, pipeline mock).
- Não confundir card de cenário com meta já aplicada.

### Transversal (todos os perfis)

- Confiar que o recorte (N de M SKUs) é o mesmo da análise.
- Comparar SKUs da família e categorias sem perder o fio.
- Simular impacto de saída (perda, estoque, data, promo) **quando** a tarefa for desativar — não no caminho de quem só está diagnosticando.

---

## Iniciantes e avançados na mesma ferramenta

Não são dois modos de produto. São **duas profundidades da mesma jornada**.

| | Iniciante (pouca prática em análise) | Avançado (SdP, analista, quem já opera PEC/PPA) |
| --- | --- | --- |
| Entrada | Jornada numerada PPA 1→2→3 ou MPF consenso→projeção. Uma pergunta por tela. | Mesma entrada; atalhos para mapa, árvore, ciclo, simulação **dentro do recorte**. |
| Indicadores | âncora + definição em uma linha (“score 0–100, média do recorte”). Alertas em linguagem da pergunta (“% do recorte em declínio”). | Mesmos números; acesso a composição (mix, FE, ABC) sem tutorial. |
| Decisão | Lista da etapa 2 + painel de explicabilidade + confirmar/override. Lentes e glossário recolhidos. | Lentes (briefing, ops), ordenação por perda, lote, playbook de alavancas e simulação como profundidade — não como segundo home. |
| Exploração | Clique em categoria ou faixa da pirâmide = filtrar e seguir. | Cruzar dimensões na árvore e na matriz ABC já existentes. |
| Ajuda | “O que esta etapa pede” uma vez; help da tela = pergunta + decisão esperada. | Help opcional; sem repetir lede. |
| Confiança | Recomendação rotulada como ponto de partida; exceção visível. | Mesmas regras; vê evidência, impacto e memória de cálculo já mockada. |

**O que não fazer:** wizard que bloqueia o avançado; “modo expert” que esconde exceção do iniciante; chat como substituto da hierarquia.

---

## O que recebe maior destaque

Ordem de ênfase visual e narrativa (do que já existe):

1. **Pergunta da etapa** e **recorte ativo** (quantos SKUs, se há filtro).
2. **Âncora de saudabilidade** no diagnóstico (score médio **com escala**) e **alertas dos pilares** que pedem ação — não o número de categorias no mesmo peso.
3. **Distribuição que explica o âncora** (mix de saúde; pirâmide na etapa 2).
4. **Lista da tarefa** (riscos / oportunidades / fila) com a recomendação visível.
5. **Explicabilidade, exceções e impacto** do SKU selecionado (data, perda, família).
6. **Estado da decisão** (pendente / confirmada / override; no MPF: pendente / aceito / bloqueado / recusado).
7. **Ponte para a próxima etapa** um CTA, alinhado ao que o estado realmente alimenta.

**Segundo plano** (acessível, não competindo com o âncora): mixes de FE e ciclo, tabela de categorias, nichos, regras de ouro, contexto A/B, glossário de alavancas, rituais de PI, checklist PEC.

**Terceiro plano:** cópia de processo (Comitê 02/12, H1/H2, Working Day) em ajuda ou “como ler”, não no H1.

---

## Complexidade progressiva (mesmo conteúdo, ordem melhor)

Níveis já suportados pelo protótipo — só se reorganiza a revelação.

```
Recorte
  → Situação (diagnóstico: âncora + pilares + mix principal)
    → Onde (categoria / pirâmide / mapa ABC)
      → Quem (lista de SKUs da tarefa)
        → Por quê (evidências + exceções)
          → O que fazer (aceite / override / lote)
            → E se sair (simulação, quando a alavanca for de saída)
              → Memória (confirmadas + fórum)
                → Futuro (consenso → projeção)
```

**PPA etapa 1:** âncora e pilares primeiro; mixes e tabela em seguida; mapa/árvore/ciclo como “ver este recorte”.  
**PPA etapa 2:** distribuição → lista → detalhe. Lentes, busca avançada e tabela de nichos depois da lista ou recolhidos. Uma casa de aceite. Ficha `/sku/:id` para o máximo.  
**PPA etapa 3:** tópicos ligados às decisões da sessão (o dado de confirmação já existe); rituais em apoio.  
**MPF:** consenso sobre a fila real do PPA; regras de ouro no momento do aceite; cenário/mercado como contexto; projeção só com origens verdadeiras dos números.  
**Apoio:** nunca duplica a trilha da jornada; nunca reseta o recorte.

---

## Como facilitar a exploração dos indicadores

Usar o que já está no produto, com um recorte só:

1. **Um filtro de portfólio** (marca-mãe, categoria, marca, papel, SKU) visível o bastante para saber o que está aplicado — e o mesmo estado na etapa 2 (sem segundo select de categoria).
2. **Aprofundar = filtrar e navegar**, não abrir um mundo novo: linha da categoria, faixa da pirâmide, célula do mapa ABC carregam o recorte.
3. **Indicador clicável só quando já existe destino:** pilar de ciclo → leitura de ciclo de vida; mix de saúde / pirâmide → lista da etapa 2; GMV em risco na simulação permanece na simulação.
4. **Comparar no fluxo:** família lado a lado (já no painel da etapa 2) visível quando há SKU; tabela de categorias para lado a lado de grupos; mapa para saúde × ABC. Árvore para quem precisa mudar a hierarquia de dimensões.
5. **Definição ao lado do número** (tooltip ou linha de apoio), não só em “Como ler este diagnóstico” no rodapé da página.
6. **Assistente alinhado às telas roteadas** (diagnóstico, riscos, mapa ABC). Não apontar matriz Saúde × FE ou scatter enquanto não estiverem na jornada — reexpor essa matriz só se a exploração avançada **já existente em `OverviewPage`** for recolocada de propósito, não por inércia.

Não se cria um construtor genérico de cruzamentos: a árvore e o mapa já são o construtor.

---

## Como reduzir ruídos e redundâncias

Lista de corte de **interface**, não de dado:

| Ruído (diagnóstico) | Direção |
| --- | --- |
| H1 do shell + H2 da página + strip com a mesma pergunta | Uma trilha + um título + um avançar |
| CTA no shell, no header e no rodapé | Um primário por etapa |
| Score médio no KPI e de novo no pilar Saúde, mesmo peso | Um âncora; pilares como leitura do âncora |
| Contagem de SKUs no status e no resumo dos filtros | Uma linha de recorte |
| `/riscos` e `/acoes` como dois homes de aceite | Aceite primário na etapa 2; fila de alavancas e simulação como profundidade |
| Lentes, nichos e prompt longo antes da lista | Depois da lista ou em “refinar” |
| JourneyStrip PPA em ciclo/ações/simulação | Trilha só na jornada; apoio diz “leitura do recorte atual” |
| Toggle PPA/MPF que descarta a tela de apoio | Troca de jornada explícita; recorte permanece |
| Chat no botão de perfil | Controles separados |
| “Alimenta fórum / cenário / PEC” sem o estado correspondente | Cópia e número só do que o estado faz; mock PEC continua rotulado mock |
| Fallback de 12 SKUs no consenso vs projeção só com confirmados | Uma regra visível: a fila mostra origem (confirmado PPA vs recomendado ainda não aceito) |
| Cópia de Comitê/H1 no kicker de toda tela | Ajuda ou nota de versão |
| Help que repete a pergunta já no H1 | Help só com critério de decisão e definição de indicador |
| Badges empilhados na linha da lista | Na lista: saúde + ação (+ exceção se houver); demais na evidência |
| GMV com 1 ou 2 casas conforme a página | Um padrão de formatação |

**O que não se corta:** quatro pilares, exceções, regras de ouro, evidências, impacto de desativação, lote, override com justificativa, mapa ABC, árvore, ciclo de vida, simulação, contexto A/B, ponte PEC mock.

---

## Critérios para decisões futuras de design

Antes de desenhar ou implementar:

1. Qual princípio atende? Qual problema do diagnóstico reduz?
2. A informação já existe nesta jornada? Se não, não entra neste redesign.
3. Iniciante completa a etapa sem a leitura de apoio? Avançado chega à profundidade em no máximo um clique a partir do recorte?
4. O número na tela é o mesmo que a próxima etapa usa?
5. Removemos chrome antes de adicionar painel?

---

## Fora desta visão

- Novos indicadores, séries temporais ou personas não presentes no protótipo.
- Backend, autenticação real, calculadora PEC além do mock já rotulado.
- Redesign visual do DSGB por si só (tokens Flora já entram onde a hierarquia pedir).
- Reativar `OverviewPage` sem decisão explícita de exploração avançada.

---

## Relação com o diagnóstico

Os cinco problemas prioritários viram compromissos desta visão:

1. Chrome único → Clareza, hierarquia, simplicidade.  
2. Uma casa de decisão no PPA → Simplicidade, confiança, autonomia.  
3. Etapa 2 em camadas → Hierarquia, simplicidade, contexto.  
4. Ponte PPA→MPF verdadeira → Confiança, contexto.  
5. Recorte que viaja → Exploração, comparabilidade, autonomia.
