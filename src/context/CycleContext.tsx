import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { actionFamilyOf, skus, type Sku } from '../data/mock'

/** 4 ações simplificadas do fluxo. */
export type CycleAction = 'Desativar' | 'Manter' | 'Acelerar' | 'Recuperar'

export const CYCLE_ACTIONS: CycleAction[] = ['Desativar', 'Manter', 'Acelerar', 'Recuperar']

export function recommendedCycleAction(sku: Sku): CycleAction {
  const fam = actionFamilyOf[sku.recommendedAction]
  if (fam === 'Sair com controle') return 'Desativar'
  if (fam === 'Configurar assortment') return 'Manter'
  if (fam === 'Acelerar') return 'Acelerar'
  return 'Recuperar'
}

export function cycleActionTone(
  action: CycleAction,
): 'negative' | 'neutral' | 'positive' | 'warning' {
  if (action === 'Desativar') return 'negative'
  if (action === 'Acelerar') return 'positive'
  if (action === 'Recuperar') return 'warning'
  return 'neutral'
}

export type CategoryFlowStatus = 'pending' | 'draft' | 'sent'

export type CategoryCycleState = {
  category: string
  /** Módulo 2: Revisão (Portfólio) */
  reviewStatus: CategoryFlowStatus
  reviewResponsible?: string
  reviewSentAt?: string
  definedTarget?: number
  /** Módulo 3: Validação (Categorias) */
  validationStatus: 'waiting' | CategoryFlowStatus
  validationResponsible?: string
  validationSentAt?: string
}

export type SkuCycleDecision = {
  portfolioStatus: 'pending' | 'approved' | 'suggested'
  /** Fica undefined ("-") enquanto Portfólio não revisa o SKU. */
  portfolioAction?: CycleAction
  portfolioReason?: string
  categoryStatus: 'pending' | 'approved' | 'suggested'
  /** Fica undefined enquanto Categoria não valida o SKU. */
  categoryAction?: CycleAction
  categoryReason?: string
}

export const cycleCategories = [...new Set(skus.map((s) => s.category))].sort((a, b) =>
  a.localeCompare(b, 'pt-BR'),
)

const skuById = new Map(skus.map((s) => [s.id, s]))

/** SKUs que já entram no ciclo com abertura de briefing em andamento (bloqueados em Revisão/Validação). */
const INITIAL_BRIEFING_OPENING_IDS: ReadonlySet<string> = (() => {
  const ids = new Set<string>()
  for (const cat of cycleCategories) {
    const out = skus
      .filter((s) => s.category === cat && recommendedCycleAction(s) === 'Desativar')
      .slice(0, 2)
    for (const s of out) ids.add(s.id)
  }
  return ids
})()

function buildInitialCategories(): Record<string, CategoryCycleState> {
  const out: Record<string, CategoryCycleState> = {}
  cycleCategories.forEach((cat) => {
    const catSkus = skus.filter((s) => s.category === cat)
    const suggestedTarget =
      catSkus.length - catSkus.filter((s) => recommendedCycleAction(s) === 'Desativar').length

    out[cat] = {
      category: cat,
      reviewStatus: 'pending',
      definedTarget: suggestedTarget,
      validationStatus: 'pending',
    }
  })
  return out
}

function buildInitialDecisions(): Record<string, SkuCycleDecision> {
  return {}
}

const DEFAULT_DECISION: SkuCycleDecision = {
  portfolioStatus: 'pending',
  categoryStatus: 'pending',
}

type CycleContextValue = {
  categoryStates: Record<string, CategoryCycleState>
  getCategoryState: (category: string) => CategoryCycleState
  getDecision: (sku: Sku) => SkuCycleDecision
  /** Ação efetiva na visão de Revisão (Portfólio). */
  portfolioEffectiveAction: (sku: Sku) => CycleAction
  /** Ação efetiva na visão de Validação / Briefing (Categoria). */
  validationEffectiveAction: (sku: Sku) => CycleAction

  /** Ações do Portfólio (Módulo 2: Revisão) */
  portfolioApprove: (skuIds: string[]) => void
  portfolioSuggest: (skuIds: string[], action: CycleAction, reason?: string) => void
  portfolioReset: (skuIds: string[]) => void
  sendCategoryToValidation: (category: string, target: number, responsible?: string) => void

  /** Ações da Categoria (Módulo 3: Validação) */
  categoryApprove: (skuIds: string[]) => void
  categorySuggest: (skuIds: string[], action: CycleAction, reason?: string) => void
  categoryReset: (skuIds: string[]) => void
  sendCategoryToBriefing: (category: string, responsible?: string) => void

  /** SKUs disponíveis no Módulo 4: Briefing (categorias enviadas para briefing com ação final Desativar). */
  briefingPendingSkus: Sku[]
  /** SKUs cujo briefing já foi aberto (formulário acessado), por data ISO de abertura. */
  briefingOpenedAt: Record<string, string>
  openBriefing: (skuId: string) => void
  /** Indica se o SKU está em abertura de briefing (ações bloqueadas em Revisão e Validação). */
  isInBriefingOpening: (sku: Sku) => boolean
}

const CycleContext = createContext<CycleContextValue | null>(null)

export function CycleProvider({ children }: { children: ReactNode }) {
  const [categoryStates, setCategoryStates] = useState<Record<string, CategoryCycleState>>(
    buildInitialCategories,
  )
  const [decisions, setDecisions] = useState<Record<string, SkuCycleDecision>>(
    buildInitialDecisions,
  )
  const [briefingOpenedAt, setBriefingOpenedAt] = useState<Record<string, string>>({})

  const getCategoryState = useCallback(
    (category: string): CategoryCycleState =>
      categoryStates[category] ?? {
        category,
        reviewStatus: 'pending',
        validationStatus: 'waiting',
      },
    [categoryStates],
  )

  const getDecision = useCallback(
    (sku: Sku): SkuCycleDecision => decisions[sku.id] ?? DEFAULT_DECISION,
    [decisions],
  )

  const portfolioEffectiveAction = useCallback(
    (sku: Sku): CycleAction => decisions[sku.id]?.portfolioAction ?? recommendedCycleAction(sku),
    [decisions],
  )

  const validationEffectiveAction = useCallback(
    (sku: Sku): CycleAction => {
      const d = decisions[sku.id]
      return d?.categoryAction ?? d?.portfolioAction ?? recommendedCycleAction(sku)
    },
    [decisions],
  )

  const markReviewDraft = useCallback((skuIds: string[]) => {
    const cats = new Set<string>()
    for (const id of skuIds) {
      const s = skuById.get(id)
      if (s) cats.add(s.category)
    }
    if (cats.size === 0) return
    setCategoryStates((prev) => {
      const next = { ...prev }
      for (const cat of cats) {
        const cur = prev[cat]
        if (cur && cur.reviewStatus === 'pending') {
          next[cat] = {
            ...cur,
            reviewStatus: 'draft',
            reviewResponsible: cur.reviewResponsible ?? 'Karina Silva',
          }
        }
      }
      return next
    })
  }, [])

  const markValidationDraft = useCallback((skuIds: string[]) => {
    const cats = new Set<string>()
    for (const id of skuIds) {
      const s = skuById.get(id)
      if (s) cats.add(s.category)
    }
    if (cats.size === 0) return
    setCategoryStates((prev) => {
      const next = { ...prev }
      for (const cat of cats) {
        const cur = prev[cat]
        if (cur && cur.validationStatus === 'pending') {
          next[cat] = {
            ...cur,
            validationStatus: 'draft',
            validationResponsible: cur.validationResponsible ?? 'Lila Mendes',
          }
        }
      }
      return next
    })
  }, [])

  const portfolioApprove = useCallback(
    (skuIds: string[]) => {
      setDecisions((prev) => {
        const next = { ...prev }
        for (const id of skuIds) {
          const sku = skuById.get(id)
          if (!sku) continue
          const base = prev[id] ?? DEFAULT_DECISION
          next[id] = {
            ...base,
            portfolioStatus: 'approved',
            portfolioAction: recommendedCycleAction(sku),
            portfolioReason: undefined,
          }
        }
        return next
      })
      markReviewDraft(skuIds)
    },
    [markReviewDraft],
  )

  const portfolioSuggest = useCallback(
    (skuIds: string[], action: CycleAction, reason?: string) => {
      const cleaned = reason?.trim() || undefined
      setDecisions((prev) => {
        const next = { ...prev }
        for (const id of skuIds) {
          const sku = skuById.get(id)
          if (!sku) continue
          const base = prev[id] ?? DEFAULT_DECISION
          const reco = recommendedCycleAction(sku)
          next[id] = {
            ...base,
            portfolioStatus: action === reco ? 'approved' : 'suggested',
            portfolioAction: action,
            portfolioReason: action === reco ? undefined : cleaned,
          }
        }
        return next
      })
      markReviewDraft(skuIds)
    },
    [markReviewDraft],
  )

  const portfolioReset = useCallback((skuIds: string[]) => {
    setDecisions((prev) => {
      const next = { ...prev }
      for (const id of skuIds) {
        const base = prev[id] ?? DEFAULT_DECISION
        next[id] = {
          ...base,
          portfolioStatus: 'pending',
          portfolioAction: undefined,
          portfolioReason: undefined,
        }
      }
      return next
    })
  }, [])

  const sendCategoryToValidation = useCallback(
    (category: string, target: number, responsible = 'Karina Silva') => {
      const now = new Date().toISOString()
      setCategoryStates((prev) => ({
        ...prev,
        [category]: {
          ...(prev[category] ?? { category, reviewStatus: 'pending', validationStatus: 'waiting' }),
          reviewStatus: 'sent',
          reviewResponsible: responsible,
          reviewSentAt: now,
          definedTarget: target,
          validationStatus:
            prev[category]?.validationStatus === 'sent' ? 'sent' : 'pending',
        },
      }))
    },
    [],
  )

  const categoryApprove = useCallback(
    (skuIds: string[]) => {
      setDecisions((prev) => {
        const next = { ...prev }
        for (const id of skuIds) {
          const sku = skuById.get(id)
          if (!sku) continue
          const base = prev[id] ?? DEFAULT_DECISION
          const proposed = base.portfolioAction ?? recommendedCycleAction(sku)
          next[id] = {
            ...base,
            categoryStatus: 'approved',
            categoryAction: proposed,
            categoryReason: undefined,
          }
        }
        return next
      })
      markValidationDraft(skuIds)
    },
    [markValidationDraft],
  )

  const categorySuggest = useCallback(
    (skuIds: string[], action: CycleAction, reason?: string) => {
      const cleaned = reason?.trim() || undefined
      setDecisions((prev) => {
        const next = { ...prev }
        for (const id of skuIds) {
          const sku = skuById.get(id)
          if (!sku) continue
          const base = prev[id] ?? DEFAULT_DECISION
          const proposed = base.portfolioAction ?? recommendedCycleAction(sku)
          next[id] = {
            ...base,
            categoryStatus: action === proposed ? 'approved' : 'suggested',
            categoryAction: action,
            categoryReason: action === proposed ? undefined : cleaned,
          }
        }
        return next
      })
      markValidationDraft(skuIds)
    },
    [markValidationDraft],
  )

  const categoryReset = useCallback((skuIds: string[]) => {
    setDecisions((prev) => {
      const next = { ...prev }
      for (const id of skuIds) {
        const base = prev[id] ?? DEFAULT_DECISION
        next[id] = {
          ...base,
          categoryStatus: 'pending',
          categoryAction: undefined,
          categoryReason: undefined,
        }
      }
      return next
    })
  }, [])

  const sendCategoryToBriefing = useCallback(
    (category: string, responsible = 'Lila Mendes') => {
      const now = new Date().toISOString()
      setCategoryStates((prev) => ({
        ...prev,
        [category]: {
          ...(prev[category] ?? { category, reviewStatus: 'sent', validationStatus: 'pending' }),
          validationStatus: 'sent',
          validationResponsible: responsible,
          validationSentAt: now,
        },
      }))
    },
    [],
  )

  const briefingPendingSkus = useMemo(
    () =>
      skus.filter(
        (s) =>
          categoryStates[s.category]?.validationStatus === 'sent' &&
          validationEffectiveAction(s) === 'Desativar',
      ),
    [categoryStates, validationEffectiveAction],
  )

  const openBriefing = useCallback((skuId: string) => {
    setBriefingOpenedAt((prev) =>
      prev[skuId] ? prev : { ...prev, [skuId]: new Date().toISOString() },
    )
  }, [])

  const isInBriefingOpening = useCallback(
    (sku: Sku): boolean => {
      if (briefingOpenedAt[sku.id]) return false
      if (INITIAL_BRIEFING_OPENING_IDS.has(sku.id)) return true
      return (
        categoryStates[sku.category]?.validationStatus === 'sent' &&
        validationEffectiveAction(sku) === 'Desativar'
      )
    },
    [briefingOpenedAt, categoryStates, validationEffectiveAction],
  )

  const value = useMemo<CycleContextValue>(
    () => ({
      categoryStates,
      getCategoryState,
      getDecision,
      portfolioEffectiveAction,
      validationEffectiveAction,
      portfolioApprove,
      portfolioSuggest,
      portfolioReset,
      sendCategoryToValidation,
      categoryApprove,
      categorySuggest,
      categoryReset,
      sendCategoryToBriefing,
      briefingPendingSkus,
      briefingOpenedAt,
      openBriefing,
      isInBriefingOpening,
    }),
    [
      categoryStates,
      getCategoryState,
      getDecision,
      portfolioEffectiveAction,
      validationEffectiveAction,
      portfolioApprove,
      portfolioSuggest,
      portfolioReset,
      sendCategoryToValidation,
      categoryApprove,
      categorySuggest,
      categoryReset,
      sendCategoryToBriefing,
      briefingPendingSkus,
      briefingOpenedAt,
      openBriefing,
      isInBriefingOpening,
    ],
  )

  return <CycleContext.Provider value={value}>{children}</CycleContext.Provider>
}

export function useCycle() {
  const ctx = useContext(CycleContext)
  if (!ctx) throw new Error('useCycle must be used within CycleProvider')
  return ctx
}
