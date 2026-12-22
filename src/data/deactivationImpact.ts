import type { LifecycleStage, Sku } from './mock'

/** Impacto simplificado da desativação (escopo agenda Lila/Ka: GMV, descarte, margem, alcance). */

export type DeactivationImpact = {
  skuId: string
  gmvAtRiskMm: number
  /** Descarte de produto acabado (PA) estimado em R$ MM */
  discardPaMm: number
  /** Descarte de insumos estimado em R$ MM */
  discardInputMm: number
  discardTotalMm: number
  /** Margem de contribuição queimada no run-out (R$ MM) */
  marginBurnMm: number
  /** Alcance de estoque indústria (dias) — baseline */
  stockReachDays: number
  /** Alcance com promoção 30% (reduz cobertura) */
  stockReachWithPromoDays: number
  /** Data prevista recomendada para desativar (ISO date) */
  recommendedExitDate: string
  /** Ciclos até o declínio / post mortem predito */
  cyclesToExit: number
  reading: string
}

function addDays(isoBase: Date, days: number) {
  const d = new Date(isoBase)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function cyclesForStage(stage: LifecycleStage, declineInCycles?: number) {
  if (declineInCycles != null) return declineInCycles
  switch (stage) {
    case 'Post Mortem':
      return 0
    case 'Declínio':
      return 2
    case 'Declínio previsto':
      return 8
    case 'Amadurecimento':
      return 18
    case 'Estável':
      return 28
    case 'Rampeamento':
      return 36
    default:
      return 20
  }
}

/** 17 ciclos no ano comercial GB (~21,5 dias/ciclo) */
export const CYCLES_PER_YEAR = 17
const DAYS_PER_CYCLE = Math.round(365 / CYCLES_PER_YEAR)

export function buildDeactivationImpact(sku: Sku, asOf = new Date()): DeactivationImpact {
  const stockReachDays = sku.stockIndustryDays
  const stockReachWithPromoDays = Math.max(7, Math.round(stockReachDays * 0.62))
  const cyclesToExit = cyclesForStage(sku.lifecycleStage, sku.declineInCycles)

  // Data recomendada: maior entre esgotar estoque (com promo leve) e horizonte de ciclo
  const byStock = stockReachWithPromoDays + 14
  const byLifecycle = Math.max(21, cyclesToExit * DAYS_PER_CYCLE * 0.45)
  const exitInDays = Math.round(Math.max(byStock, Math.min(byLifecycle, stockReachDays + 30)))
  const recommendedExitDate = addDays(asOf, exitInDays)

  const gmvAtRiskMm = Math.round(sku.gmv * 100) / 100
  // Cobertura alta → mais PA/insumo parado; desconto alto → markdown/perda
  const stockFactor = Math.min(2.2, sku.stockIndustryDays / 90)
  const discardPaMm = Math.round(sku.gmv * (0.04 + stockFactor * 0.035) * 1000) / 1000
  const discardInputMm = Math.round(sku.gmv * (0.025 + stockFactor * 0.02) * 1000) / 1000
  const discardTotalMm = Math.round((discardPaMm + discardInputMm) * 1000) / 1000
  const marginBurnMm =
    Math.round(sku.gmv * (sku.margin / 100) * (0.35 + Math.min(0.4, stockFactor * 0.12)) * 1000) /
    1000

  const reading =
    sku.lifecycleStage === 'Post Mortem' || sku.lifecycleStage === 'Declínio'
      ? `Ciclo avançado · esgotar até ${recommendedExitDate} para limitar descarte (${discardTotalMm.toFixed(2)} MM).`
      : sku.stockIndustryDays >= 150
        ? `Estoque longo (${stockReachDays}d) · promo ~30% reduz alcance para ~${stockReachWithPromoDays}d antes do phase-out.`
        : `Horizonte preditivo ~${cyclesToExit} ciclos · saída sugerida em ${recommendedExitDate}.`

  return {
    skuId: sku.id,
    gmvAtRiskMm,
    discardPaMm,
    discardInputMm,
    discardTotalMm,
    marginBurnMm,
    stockReachDays,
    stockReachWithPromoDays,
    recommendedExitDate,
    cyclesToExit,
    reading,
  }
}

export function aggregateImpacts(skus: Sku[]) {
  const rows = skus.map((s) => buildDeactivationImpact(s))
  const sum = (fn: (r: DeactivationImpact) => number) =>
    Math.round(rows.reduce((a, r) => a + fn(r), 0) * 1000) / 1000
  return {
    rows,
    totals: {
      count: skus.length,
      gmvAtRiskMm: sum((r) => r.gmvAtRiskMm),
      discardPaMm: sum((r) => r.discardPaMm),
      discardInputMm: sum((r) => r.discardInputMm),
      discardTotalMm: sum((r) => r.discardTotalMm),
      marginBurnMm: sum((r) => r.marginBurnMm),
      avgStockReachDays: skus.length
        ? Math.round(rows.reduce((a, r) => a + r.stockReachDays, 0) / skus.length)
        : 0,
    },
  }
}

export const PROMO_OPTIONS = [0, 10, 20, 30] as const
export type PromoDiscount = (typeof PROMO_OPTIONS)[number]

export type PromoScenario = {
  skuId: string
  discountPct: PromoDiscount
  /** Aceleração de sell-out (1 = sem promo) */
  uplift: number
  stockReachDays: number
  discardPaMm: number
  discardInputMm: number
  discardTotalMm: number
  /** Descarte evitado vs sem promo */
  discardAvoidedMm: number
  /** Desconto concedido sobre o volume do run-out */
  markdownMm: number
  /** Margem dos itens que seriam descartados e passam a ser vendidos com desconto */
  recoveredMarginMm: number
  marginBurnMm: number
  /** Saldo vs sem promo: perdas evitadas + margem recuperada − desconto */
  netVsNoPromoMm: number
  exitDate: string
}

const round3 = (n: number) => Math.round(n * 1000) / 1000

/**
 * Cenário de promo no run-out (modelo do protótipo):
 * uplift = 1 + 2,05 × desconto; alcance = base ÷ uplift;
 * descarte cai até 90% conforme o sell-out acelera; desconto incide sobre o GMV do run-out (até 180d).
 */
export function simulatePromo(
  sku: Sku,
  discountPct: PromoDiscount,
  asOf = new Date(),
): PromoScenario {
  const base = buildDeactivationImpact(sku, asOf)
  const d = discountPct / 100
  const uplift = 1 + 2.05 * d
  const stockReachDays = Math.max(7, Math.round(base.stockReachDays / uplift))
  const discardCut = Math.min(0.9, 1.5 * (uplift - 1))
  const discardPaMm = round3(base.discardPaMm * (1 - discardCut))
  const discardInputMm = round3(base.discardInputMm * (1 - discardCut))
  const discardTotalMm = round3(discardPaMm + discardInputMm)
  const discardAvoidedMm = round3(base.discardTotalMm - discardTotalMm)
  const markdownMm = round3(sku.gmv * (Math.min(base.stockReachDays, 180) / 365) * d)
  const m = Math.min(0.9, sku.margin / 100)
  const recoveredMarginMm = round3(base.discardPaMm * discardCut * ((1 - d) / (1 - m) - 1))
  const marginBurnMm = round3(base.marginBurnMm + markdownMm - recoveredMarginMm)
  const netVsNoPromoMm = round3(discardAvoidedMm + recoveredMarginMm - markdownMm)

  const cyclesToExit = base.cyclesToExit
  const byLifecycle = Math.max(21, cyclesToExit * DAYS_PER_CYCLE * 0.45)
  const exitInDays = Math.round(
    Math.max(stockReachDays + 14, Math.min(byLifecycle, base.stockReachDays + 30)),
  )

  return {
    skuId: sku.id,
    discountPct,
    uplift,
    stockReachDays,
    discardPaMm,
    discardInputMm,
    discardTotalMm,
    discardAvoidedMm,
    markdownMm,
    recoveredMarginMm,
    marginBurnMm,
    netVsNoPromoMm,
    exitDate: addDays(asOf, exitInDays),
  }
}

export function aggregatePromo(skus: Sku[], discountPct: PromoDiscount) {
  const rows = skus.map((s) => simulatePromo(s, discountPct))
  const sum = (fn: (r: PromoScenario) => number) => round3(rows.reduce((a, r) => a + fn(r), 0))
  return {
    rows,
    totals: {
      discountPct,
      discardTotalMm: sum((r) => r.discardTotalMm),
      discardPaMm: sum((r) => r.discardPaMm),
      discardInputMm: sum((r) => r.discardInputMm),
      discardAvoidedMm: sum((r) => r.discardAvoidedMm),
      markdownMm: sum((r) => r.markdownMm),
      recoveredMarginMm: sum((r) => r.recoveredMarginMm),
      marginBurnMm: sum((r) => r.marginBurnMm),
      netVsNoPromoMm: sum((r) => r.netVsNoPromoMm),
      avgStockReachDays: skus.length
        ? Math.round(rows.reduce((a, r) => a + r.stockReachDays, 0) / skus.length)
        : 0,
      earliestExit: rows.length ? rows.map((r) => r.exitDate).sort()[0]! : null,
    },
  }
}

/**
 * Simulador de cenários fixos (phase-out): o que produzir ou comprar até a saída.
 * Modelo de protótipo — os fatores abaixo são heurísticas sobre o impacto-base de cada SKU,
 * não números do MPP. Cada cenário muda cobertura de produção, sobra de PA, ruptura e compra de insumos.
 */
export type ExitScenarioId = 'C0' | 'C1' | 'C2' | 'C3' | 'C4'

export const EXIT_SCENARIOS: {
  id: ExitScenarioId
  name: string
  hint: string
  /** Parcela do volume de referência que será produzida. */
  coverage: number
  /** Multiplicadores sobre sobra de PA, ruptura e compra de insumos do impacto-base. */
  sobra: number
  ruptura: number
  compra: number
}[] = [
  { id: 'C0', name: 'Sem Produção', hint: 'Zera fábrica e mapeia sobra', coverage: 0, sobra: 2.2, ruptura: 1.6, compra: 0 },
  { id: 'C1', name: 'Ordens Fixadas (IBP)', hint: 'Plano curto comprometido', coverage: 0.55, sobra: 1.2, ruptura: 0.6, compra: 0.3 },
  { id: 'C2', name: 'Data-Alvo', hint: 'Compra insumos para atender PV', coverage: 0.9, sobra: 0.8, ruptura: 0.05, compra: 1.8 },
  { id: 'C3', name: 'Limitante Insumos', hint: 'Máximo sem novas compras', coverage: 0.4, sobra: 0.8, ruptura: 1, compra: 0 },
  { id: 'C4', name: 'Menor Perda', hint: 'Equilíbrio de mínima perda', coverage: 0.65, sobra: 0.6, ruptura: 0.3, compra: 0.8 },
]

export type ExitScenarioRow = {
  id: ExitScenarioId
  name: string
  hint: string
  volume: number
  sobraPaMm: number
  rupturaMm: number
  compraInsumosMm: number
  perdaOperacionalMm: number
  firstExit: string | null
}

export function simulateExitScenarios(skus: Sku[]) {
  const impacts = skus.map((s) => ({ sku: s, base: buildDeactivationImpact(s) }))
  const firstExit = impacts.length
    ? impacts.map((i) => i.base.recommendedExitDate).sort()[0]!
    : null
  const rows: ExitScenarioRow[] = EXIT_SCENARIOS.map((sc) => {
    let volume = 0
    let sobra = 0
    let ruptura = 0
    let compra = 0
    for (const { sku, base } of impacts) {
      const runoutGmv = sku.gmv * (Math.min(base.stockReachDays, 180) / 365)
      volume += sc.coverage * sku.gmv * 150
      sobra += base.discardPaMm * sc.sobra
      ruptura += runoutGmv * 0.35 * sc.ruptura
      compra += base.discardInputMm * sc.compra
    }
    return {
      id: sc.id,
      name: sc.name,
      hint: sc.hint,
      volume: Math.round(volume),
      sobraPaMm: round3(sobra),
      rupturaMm: round3(ruptura),
      compraInsumosMm: round3(compra),
      perdaOperacionalMm: round3(0.6 * sobra + 0.45 * ruptura + 0.35 * compra),
      firstExit,
    }
  })
  const best = rows.length
    ? rows.reduce((a, b) => (b.perdaOperacionalMm < a.perdaOperacionalMm ? b : a))
    : null
  return { rows, best, firstExit }
}

/** Posição 0–100 na curva de ciclo (esquerda = início, direita = fim de vida). */
export function lifecycleCurvePosition(sku: Sku): number {
  const order: LifecycleStage[] = [
    'Rampeamento',
    'Estável',
    'Amadurecimento',
    'Declínio previsto',
    'Declínio',
    'Post Mortem',
  ]
  const idx = order.indexOf(sku.lifecycleStage)
  const base = ((idx < 0 ? 2 : idx) / (order.length - 1)) * 100
  const nudge = sku.declineInCycles != null ? Math.max(-8, 12 - sku.declineInCycles) : 0
  return Math.min(98, Math.max(2, base + nudge))
}

export const lifecycleCurveStages: { stage: LifecycleStage; from: number; to: number }[] = [
  { stage: 'Rampeamento', from: 0, to: 16 },
  { stage: 'Estável', from: 16, to: 36 },
  { stage: 'Amadurecimento', from: 36, to: 55 },
  { stage: 'Declínio previsto', from: 55, to: 72 },
  { stage: 'Declínio', from: 72, to: 88 },
  { stage: 'Post Mortem', from: 88, to: 100 },
]

/** Etapas da jornada TO BE (desativação) — protótipo (similares ficam no zoom do SKU). */
export const deactivationJourney = [
  {
    id: 'perf',
    step: 1,
    title: 'Performance portfólio ativo',
    question: 'Como está a saúde do portfólio?',
    to: '/',
  },
  {
    id: 'reco',
    step: 2,
    title: 'Recomendação automática',
    question: 'O que desativar?',
    to: '/acoes',
  },
  {
    id: 'sim',
    step: 3,
    title: 'Otimizador lucros/perdas',
    question: 'Qual a melhor estratégia?',
    to: '/simulacao',
  },
  {
    id: 'phase',
    step: 4,
    title: 'Harmoniza phase-out',
    question: 'Quando executar?',
    to: '/simulacao',
  },
] as const

const STAGE_FLOW: LifecycleStage[] = [
  'Rampeamento',
  'Estável',
  'Amadurecimento',
  'Declínio previsto',
  'Declínio',
  'Post Mortem',
]

export type LifecycleTimelinePoint = {
  /** Índice relativo ao ciclo atual (0 = agora; negativo = histórico; positivo = predição) */
  offset: number
  label: string
  stage: LifecycleStage
  /** 0 = Rampeamento … 5 = Post Mortem */
  stageIndex: number
  kind: 'history' | 'current' | 'prediction'
  /** Ciclo previsto para a saída recomendada */
  isExit: boolean
}

export const LIFECYCLE_STAGE_FLOW = STAGE_FLOW

/** Janela de 1 ano (17 ciclos): histórico observado + C0 + predição até completar o ano. */
export function buildLifecycleTimeline(sku: Sku): LifecycleTimelinePoint[] {
  const idx = Math.max(0, STAGE_FLOW.indexOf(sku.lifecycleStage))
  const last = STAGE_FLOW.length - 1
  const cyclesToExit = cyclesForStage(sku.lifecycleStage, sku.declineInCycles)
  const historyLen = Math.min(10, Math.max(4, idx * 2 + 2))
  const futureLen = CYCLES_PER_YEAR - 1 - historyLen
  const exitOffset = cyclesToExit <= futureLen ? Math.max(1, cyclesToExit) : null

  const point = (offset: number, stageIndex: number, kind: LifecycleTimelinePoint['kind']) => ({
    offset,
    label: offset === 0 ? 'C0' : offset > 0 ? `C+${offset}` : `C${offset}`,
    stage: STAGE_FLOW[stageIndex]!,
    stageIndex,
    kind,
    isExit: offset === exitOffset,
  })

  const points: LifecycleTimelinePoint[] = []
  for (let i = historyLen; i >= 1; i--) {
    points.push(point(-i, Math.max(0, idx - Math.ceil((i * idx) / historyLen)), 'history'))
  }
  points.push(point(0, idx, 'current'))
  for (let i = 1; i <= futureLen; i++) {
    const progress = Math.min(1, i / Math.max(1, cyclesToExit))
    points.push(point(i, Math.min(last, idx + Math.round(progress * (last - idx))), 'prediction'))
  }
  return points
}
