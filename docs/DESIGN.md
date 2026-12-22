# PPA/MPF v2 — diretrizes de design

## Plataforma

O protótipo simula o **GPORT** (`gport.grupoboticario.com.br`) com o produto **Saúde de Portfólio** em dois submódulos:

- **PPA** — jornada de diagnóstico, riscos e governança.
- **MPF** — modelagem de portfólio futuro (consenso, projeção, contexto).

Casca: header institucional GPORT, sidemenu por grupos, breadcrumb `GPORT › Saúde de Portfólio › PPA|MPF › etapa`.

## Design System (DSGB / Flora)

Primitivos em `src/components/dsgb/*` espelham API Flora v3 (`data-flora`, tokens `--flora-*`).

Quando o registry GB estiver disponível, substituir por `@grupoboticario/flora-react` e `@grupoboticario/flora-tokens`.

## Usabilidade (Nielsen)

| # | Heurística | Aplicação no protótipo |
|---|------------|-------------------------|
| 1 | Status visível | `SystemStatusBar` (SKUs, filtros, confirmações) |
| 2 | Mundo real | Rótulos da jornada PPA/MPF e linguagem do PEC |
| 3 | Controle e liberdade | Limpar filtros, saída do help, confirmação PPA↔MPF |
| 4 | Consistência | Nav única em `moduleNav.ts`, componentes DSGB |
| 5 | Prevenção de erros | Confirmação ao trocar módulo; filtros em cascata |
| 6 | Reconhecimento | Menu com hints; busca por SKU; breadcrumbs |
| 7 | Flexibilidade | Menu recolhível; atalhos skip links |
| 8 | Design minimalista | Filtros ocultos em telas sem portfólio filtrado |
| 9 | Erros recuperáveis | Mensagens em linguagem simples (help, IA) |
| 10 | Ajuda | `ModuleHelp` contextual por etapa |

## Navegação

Fonte única: `src/navigation/moduleNav.ts`.

## Páginas internas

- Cabeçalho padrão: `PageHeader` (`src/components/PageHeader.tsx`).
- Ações e links de navegação: `FloraButton` / `FloraButtonLink` (`src/components/dsgb/`).