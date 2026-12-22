/**
 * Escopo deste build: MVP H1'27 (mínimos viáveis da planilha).
 * O protótipo full potential permanece em PPA-MPF-agent (porta 5176).
 */
export const PRODUCT_SCOPE = 'mvp' as const

/** Rotas fora do MVP — não entram na nav; redirecionam se abertas. */
export const mvpExcludedPaths = ['/mpf/contexto', '/arvore'] as const

/** Etapas sob validação funcional — fora da trilha obrigatória. */
export const mvpOptionalPaths = ['/governanca'] as const

export const SCOPE_BANNER =
  'Protótipo MVP H1’27 · comparativo com o full potential em :5176'
