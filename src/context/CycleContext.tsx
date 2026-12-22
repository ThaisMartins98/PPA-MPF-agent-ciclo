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

export const LAUNCH_YEARS = ['2027', '2028', '2029'] as const
export type LaunchYear = (typeof LAUNCH_YEARS)[number]

export type AdminConfig = {
  totalPortfolioTarget: number
  totalPlannedLaunchesByYear: Record<LaunchYear, number>
  categoryTargets: Record<string, number>
  categoryLaunchesByYear: Record<string, Record<LaunchYear, number>>
}

export type AdminHistoryEntry = {
  id: string
  createdAt: string
  responsible: string
  config: AdminConfig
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

export function buildDefaultAdminConfig(): AdminConfig {
  const categoryTargets: Record<string, number> = {}
  const categoryLaunchesByYear: Record<string, Record<LaunchYear, number>> = {}
  let sumTargets = 0
  const sumByYear: Record<LaunchYear, number> = { '2027': 0, '2028': 0, '2029': 0 }

  cycleCategories.forEach((cat) => {
    const catSkus = skus.filter((s) => s.category === cat)
    const suggested =
      catSkus.length - catSkus.filter((s) => recommendedCycleAction(s) === 'Desativar').length
    const target = Math.max(1, suggested - 2)
    const baseYear = Math.max(2, Math.round(catSkus.length * 0.15))
    const byYear: Record<LaunchYear, number> = {
      '2027': baseYear,
      '2028': baseYear,
      '2029': Math.max(2, baseYear - 1),
    }
    categoryTargets[cat] = target
    categoryLaunchesByYear[cat] = byYear
    sumTargets += target
    for (const y of LAUNCH_YEARS) sumByYear[y] += byYear[y]
  })

  return {
    totalPortfolioTarget: sumTargets,
    totalPlannedLaunchesByYear: sumByYear,
    categoryTargets,
    categoryLaunchesByYear,
  }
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
  /** Parâmetros do Painel administrativo (targets e lançamentos 3 anos). */
  adminConfig: AdminConfig
  adminHistory: AdminHistoryEntry[]
  updateAdminConfig: (next: AdminConfig, responsible?: string) => void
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
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(buildDefaultAdminConfig)
  const [adminHistory, setAdminHistory] = useState<AdminHistoryEntry[]>(() => {
    const current = buildDefaultAdminConfig()
    const prevTargets: Record<string, number> = {}
    const prevLaunches: Record<string, Record<LaunchYear, number>> = {}
    let prevSumTargets = 0
    const prevSumByYear: Record<LaunchYear, number> = { '2027': 0, '2028': 0, '2029': 0 }
    for (const cat of cycleCategories) {
      prevTargets[cat] = (current.categoryTargets[cat] ?? 0) + 2
      prevSumTargets += prevTargets[cat]
      prevLaunches[cat] = {
        '2027': (current.categoryLaunchesByYear[cat]?.['2027'] ?? 0) + 1,
        '2028': current.categoryLaunchesByYear[cat]?.['2028'] ?? 0,
        '2029': current.categoryLaunchesByYear[cat]?.['2029'] ?? 0,
      }
      for (const y of LAUNCH_YEARS) prevSumByYear[y] += prevLaunches[cat][y]
    }
    return [
      {
        id: 'hist-2026-12',
        createdAt: '2026-12-15T14:20:00.000Z',
        responsible: 'Karina Silva',
        config: current,
      },
      {
        id: 'hist-2026-10',
        createdAt: '2026-10-28T10:05:00.000Z',
        responsible: 'Thiago Andrade',
        config: {
          totalPortfolioTarget: prevSumTargets,
          totalPlannedLaunchesByYear: prevSumByYear,
          categoryTargets: prevTargets,
          categoryLaunchesByYear: prevLaunches,
        },
      },
    ]
  })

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

  const updateAdminConfig = useCallback((next: AdminConfig, responsible = 'Karina Silva') => {
    setAdminConfig(next)
    setAdminHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        createdAt: new Date().toISOString(),
        responsible,
        config: next,
      },
      ...prev,
    ])
  }, [])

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
      adminConfig,
      adminHistory,
      updateAdminConfig,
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
      adminConfig,
      adminHistory,
      updateAdminConfig,
    ],
  )

  return <CycleContext.Provider value={value}>{children}</CycleContext.Provider>
}

export function useCycle() {
  const ctx = useContext(CycleContext)
  if (!ctx) throw new Error('useCycle must be used within CycleProvider')
  return ctx
}
