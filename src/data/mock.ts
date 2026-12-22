export type HealthClass =
  | 'Exponencial'
  | 'Consolidada'
  | 'Sensível'
  | 'Subperformante'
  | 'Crítico'
  | 'Sem Dados'

export type AbcCurve = 'A' | 'B' | 'C' | '—'

export type PortfolioLabel =
  | 'Ouro A'
  | 'Ouro B'
  | 'Ouro C'
  | 'Prata A'
  | 'Prata B'
  | 'Prata C'
  | 'Subperformante A'
  | 'Subperformante B'
  | 'Subperformante C'
  | 'Sem Dados'

export type ActionFamily = 'Acelerar' | 'Recuperar' | 'Configurar assortment' | 'Sair com controle'

export type RecommendedAction =
  | 'Manter e acelerar'
  | 'Proteger e monitorar'
  | 'Expandir distribuição'
  | 'Repack / claims'
  | 'Relançamento'
  | 'Refixação de preço'
  | 'Racionalizar promoção'
  | 'Reformular produto'
  | 'Redistribuir canal'
  | 'Regionalizar oferta'
  | 'Consolidar gramaturas'
  | 'Migrar para sucessor'
  | 'Justificar manutenção'
  | 'Pausar produção'
  | 'Revisar timing de estoque'
  | 'Sinalizar desativação'

export const actionPlaybook: {
  family: ActionFamily
  action: RecommendedAction
  when: string
}[] = [
  {
    family: 'Acelerar',
    action: 'Manter e acelerar',
    when: 'Ouro/Exponencial com supply ok — empurrar exposição e sell-in.',
  },
  {
    family: 'Acelerar',
    action: 'Proteger e monitorar',
    when: 'Hero de marca: não mexer na fórmula; vigiar desconto e canibalização.',
  },
  {
    family: 'Acelerar',
    action: 'Expandir distribuição',
    when: 'Saúde boa, mas penetração de PDV/canal abaixo do potencial da família.',
  },
  {
    family: 'Recuperar',
    action: 'Repack / claims',
    when: 'Performance cai e o produto ainda tem papel, mas a leitura de pack/claim está datada.',
  },
  {
    family: 'Recuperar',
    action: 'Relançamento',
    when: 'Trajetória positiva ou uniqueness alta — renovar sem aumentar size of line líquido.',
  },
  {
    family: 'Recuperar',
    action: 'Refixação de preço',
    when: 'Relevância A/B com margem pressionada por preço, não por falta de demanda.',
  },
  {
    family: 'Recuperar',
    action: 'Racionalizar promoção',
    when: '% desconto B2C alto puxa score para baixo; testar menos promoção e mais preço cheio.',
  },
  {
    family: 'Recuperar',
    action: 'Reformular produto',
    when: 'Peer group mudou (textura, ativos, sensorial) e o SKU ficou para trás da categoria.',
  },
  {
    family: 'Configurar assortment',
    action: 'Redistribuir canal',
    when: 'Perform a em um modelo (ex. loja) e destoa em outro (ex. BLZ) — não cortar o SKU inteiro.',
  },
  {
    family: 'Configurar assortment',
    action: 'Regionalizar oferta',
    when: 'Demanda concentrada (ex. Nordeste/nicho) — reduzir cobertura nacional, não desativar.',
  },
  {
    family: 'Configurar assortment',
    action: 'Consolidar gramaturas',
    when: 'Duas+ SKUs da mesma família com overlap; unificar para liberar espaço de gondola.',
  },
  {
    family: 'Configurar assortment',
    action: 'Migrar para sucessor',
    when: 'Já existe lançamento/repack que herda o papel; planejar ponte de GMV e estoque.',
  },
  {
    family: 'Configurar assortment',
    action: 'Justificar manutenção',
    when: 'Score baixo, mas uniqueness alta (tom, nicho, hero) — papel estrutural na carta.',
  },
  {
    family: 'Sair com controle',
    action: 'Pausar produção',
    when: 'Estoque alto e tendência ruim: parar fábrica antes de abrir briefing de saída.',
  },
  {
    family: 'Sair com controle',
    action: 'Revisar timing de estoque',
    when: 'Subperformante A com alcance longo — desativar agora geraria perda de PA/insumo.',
  },
  {
    family: 'Sair com controle',
    action: 'Sinalizar desativação',
    when: 'Saúde crítica + uniqueness baixa + substitutos claros + janela de alcance favorável.',
  },
]

export const actionFamilyOf: Record<RecommendedAction, ActionFamily> = {
  'Manter e acelerar': 'Acelerar',
  'Proteger e monitorar': 'Acelerar',
  'Expandir distribuição': 'Acelerar',
  'Repack / claims': 'Recuperar',
  Relançamento: 'Recuperar',
  'Refixação de preço': 'Recuperar',
  'Racionalizar promoção': 'Recuperar',
  'Reformular produto': 'Recuperar',
  'Redistribuir canal': 'Configurar assortment',
  'Regionalizar oferta': 'Configurar assortment',
  'Consolidar gramaturas': 'Configurar assortment',
  'Migrar para sucessor': 'Configurar assortment',
  'Justificar manutenção': 'Configurar assortment',
  'Pausar produção': 'Sair com controle',
  'Revisar timing de estoque': 'Sair com controle',
  'Sinalizar desativação': 'Sair com controle',
}

export type StrategicRole =
  | 'Top receita'
  | 'B2B/B2P'
  | 'Frequência'
  | 'Complemento'
  | 'Atratividade'
  | 'Régua de cores'

export const strategicPapers: {
  role: StrategicRole
  shareHint: string
  why: string
  whenWeak: string
  target: number
  tone: 'role-revenue' | 'role-b2b' | 'role-freq' | 'role-comp' | 'role-attr' | 'role-regua'
}[] = [
  {
    role: 'Top receita',
    shareHint: '80% da receita',
    why: 'Heroes que concentram GMV. Cortar aqui distorce a meta e a arquitetura.',
    whenWeak: 'Proteger ou substituir o hero — não apagar o papel de receita.',
    target: 5,
    tone: 'role-revenue',
  },
  {
    role: 'B2B/B2P',
    shareHint: 'canal revenda',
    why: 'Assortment que sustenta consultora/revenda; performance B2C sozinha não decide.',
    whenWeak: 'Redistribuir canal ou reposicionar — o papel de rede permanece.',
    target: 2,
    tone: 'role-b2b',
  },
  {
    role: 'Frequência',
    shareHint: 'recompra',
    why: 'Itens de rotina/cesta. Margem fraca não anula o papel de tráfego.',
    whenWeak: 'Trocar o SKU, manter o papel — não matar frequência da categoria.',
    target: 3,
    tone: 'role-freq',
  },
  {
    role: 'Complemento',
    shareHint: 'completude',
    why: 'Flanqueadores, gramaturas e nichos que fecham a linha.',
    whenWeak: 'Consolidar overlap; só sair se o complemento já está coberto.',
    target: 2,
    tone: 'role-comp',
  },
  {
    role: 'Atratividade',
    shareHint: 'conquista',
    why: 'Itens que puxam trial, vitrine e diferenciação percebida.',
    whenWeak: 'Relançar ou reformular antes de abrir espaço no size of line.',
    target: 2,
    tone: 'role-attr',
  },
  {
    role: 'Régua de cores',
    shareHint: 'diversidade',
    why: 'Tons e variants de carta. Score baixo é esperado em pontas da régua.',
    whenWeak: 'Não matar a família: substituir tom/base, preservar completeness.',
    target: 6,
    tone: 'role-regua',
  },
]

export type UniquenessLevel = 'Muito único' | 'Único' | 'Moderado' | 'Comum' | 'Redundante'

export type LifecycleStage =
  | 'Rampeamento'
  | 'Estável'
  | 'Amadurecimento'
  | 'Declínio previsto'
  | 'Declínio'
  | 'Post Mortem'

/** Clusters da Função Econômica (visão FP&A / indústria) */
export type FeClass = 'Saudável' | 'Alerta' | 'Detrator'

/**
 * Função Econômica (protótipo alinhado a FP&A):
 * FE_REAL = MC − Custo Carregamento − Perdas
 * FE_TEÓRICA = MC − CC − Perdas (Estoque + Markdown) − Rupturas
 */
export type EconomicFunction = {
  /** Margem de contribuição absoluta (R$ MM) */
  mc: number
  /** CC Estoque + CF Log (R$ MM) */
  carryingCost: number
  /** Perdas estoque + markdown (R$ MM) */
  losses: number
  /** Impacto de rupturas (R$ MM) — entra na FE teórica */
  ruptures: number
  feReal: number
  feTeorica: number
  feClass: FeClass
  /** Índice 0–100 (análogo ao RF%) para eixos e clusters */
  feIndex: number
}

export const feOrder: FeClass[] = ['Saudável', 'Alerta', 'Detrator']

export function feClassFromIndex(feIndex: number): FeClass {
  if (feIndex >= 55) return 'Saudável'
  if (feIndex >= 30) return 'Alerta'
  return 'Detrator'
}

/** Deriva FE a partir de margem, estoque, desconto e ciclo — visão indústria/financeira. */
export function buildEconomicFunction(input: {
  id: string
  gmv: number
  margin: number
  discount: number
  stockIndustryDays: number
  healthScore: number
  lifecycleStage: LifecycleStage
}): EconomicFunction {
  let h = 0
  for (let i = 0; i < input.id.length; i++) h = (h * 31 + input.id.charCodeAt(i)) >>> 0
  const jitter = ((h % 1000) / 1000 - 0.5) * 0.08

  const mc = Math.round(input.gmv * (input.margin / 100) * 1000) / 1000
  const stockFactor = clamp(input.stockIndustryDays / 120, 0.15, 2.2)
  const carryingCost =
    Math.round(input.gmv * (0.012 + stockFactor * 0.028 + Math.max(0, input.discount - 12) * 0.001) * 1000) /
    1000
  const declinePenalty =
    input.lifecycleStage === 'Post Mortem'
      ? 0.045
      : input.lifecycleStage === 'Declínio'
        ? 0.032
        : input.lifecycleStage === 'Declínio previsto'
          ? 0.02
          : input.lifecycleStage === 'Amadurecimento'
            ? 0.01
            : 0.006
  const losses =
    Math.round(input.gmv * (declinePenalty + input.discount * 0.0018 + Math.max(0, 0.02 - input.margin / 2000)) * 1000) /
    1000
  // Ruptura maior quando cobertura de estoque é baixa
  const ruptureRate = clamp(0.04 - input.stockIndustryDays / 4000 + (100 - input.healthScore) * 0.00015, 0.002, 0.06)
  const ruptures = Math.round(input.gmv * ruptureRate * 1000) / 1000

  const feReal = Math.round((mc - carryingCost - losses) * 1000) / 1000
  const feTeorica = Math.round((mc - carryingCost - losses - ruptures) * 1000) / 1000

  // Índice relativo (RF%): eficiência da MC após custos industriais + saúde comercial
  const efficiency = mc > 0 ? clamp(feReal / mc, -0.4, 1.15) : -0.2
  const feIndex = Math.round(
    clamp(efficiency * 62 + input.margin * 0.55 + (100 - input.discount) * 0.12 + jitter * 100, 4, 96),
  )

  return {
    mc,
    carryingCost,
    losses,
    ruptures,
    feReal,
    feTeorica,
    feClass: feClassFromIndex(feIndex),
    feIndex,
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

export type Sku = {
  id: string
  sku: string
  name: string
  parentBrand: string
  brand: string
  category: string
  un: string
  healthScore: number
  healthClass: HealthClass
  abc: AbcCurve
  label: PortfolioLabel
  gmv: number
  margin: number
  discount: number
  trendYoY: number
  scoreBase: number
  uniqueness: number
  uniquenessLevel: UniquenessLevel
  uniquenessRole: string
  strategicRole: StrategicRole
  substituteCount: number
  recommendedAction: RecommendedAction
  alternativeActions: RecommendedAction[]
  actionRationale: string
  channels: { model: string; score: number; gmv: number }[]
  stockIndustryDays: number
  stockRetailDays: number
  sellInDate?: string
  sellOutDate?: string
  hasBriefing: boolean
  criticalOps: boolean
  peerGroup: string
  peerPriceIndex?: number
  lifecycleStage: LifecycleStage
  declineInCycles?: number
  /** Visão financeira/indústria (FP&A) — complementar ao score de saúde */
  fe: EconomicFunction
  consumer?: {
    newCpfIndex: number
    frequencyIndex: number
    giftabilityIndex: number
  }
  cannibalizes?: { id?: string; name: string }[]
  cannibalizedBy?: { id?: string; name: string }[]
  relaunchHistory?: { when: string; action: string; result: string }[]
}

function attachEconomicFunction<T extends Omit<Sku, 'fe'>>(sku: T): T & { fe: EconomicFunction } {
  return {
    ...sku,
    fe: buildEconomicFunction({
      id: sku.id,
      gmv: sku.gmv,
      margin: sku.margin,
      discount: sku.discount,
      stockIndustryDays: sku.stockIndustryDays,
      healthScore: sku.healthScore,
      lifecycleStage: sku.lifecycleStage,
    }),
  }
}

export function channelHealthClass(score: number): HealthClass {
  if (score >= 80) return 'Exponencial'
  if (score >= 65) return 'Consolidada'
  if (score >= 45) return 'Sensível'
  if (score >= 25) return 'Subperformante'
  return 'Crítico'
}

export function paperOf(role: StrategicRole) {
  return strategicPapers.find((p) => p.role === role)!
}

export function roleMix(list: Sku[]) {
  return strategicPapers.map((paper) => ({
    ...paper,
    count: list.filter((s) => s.strategicRole === paper.role).length,
  }))
}

export const healthBandsForCross = [
  'Exponencial',
  'Consolidada',
  'Sensível',
  'Subperformante',
  'Crítico',
] as const

export function healthRoleCross(list: Sku[]) {
  return healthBandsForCross.map((health) => ({
    health,
    cells: strategicPapers.map((paper) => ({
      role: paper.role,
      items: list.filter((s) => s.healthClass === health && s.strategicRole === paper.role),
    })),
  }))
}

export function lifecycleLabel(sku: {
  lifecycleStage: LifecycleStage
  declineInCycles?: number
}) {
  if (sku.lifecycleStage === 'Declínio previsto') {
    const n = sku.declineInCycles ?? 0
    return `Declínio previsto em ${n} ciclo${n === 1 ? '' : 's'}`
  }
  if (sku.lifecycleStage === 'Amadurecimento') return 'Fase de amadurecimento'
  return sku.lifecycleStage
}

export function uniquenessLevelFromScore(score: number): UniquenessLevel {
  if (score >= 85) return 'Muito único'
  if (score >= 70) return 'Único'
  if (score >= 45) return 'Moderado'
  if (score >= 25) return 'Comum'
  return 'Redundante'
}

export const meta2029 = {
  targetActiveSkus: 2044,
  currentActiveSkus: 2600,
  deactivationsNeededPerYear: 508,
  currentDeactivationPace: 350,
  lossesBudgetMm: 145,
  lossesFromDeactivationPct: 51,
  /** Visão corporativa YTD (mock) — usada na visão executiva */
  ytdRevenueMm: 261.8,
  ytdMarginPct: 34.6,
}

export const healthBars = [
  { label: 'Exponencial', value: 312, tone: 'exp' as const },
  { label: 'Consolidada', value: 748, tone: 'cons' as const },
  { label: 'Sensível', value: 520, tone: 'sens' as const },
  { label: 'Subperformante', value: 610, tone: 'sub' as const },
  { label: 'Crítico', value: 290, tone: 'crit' as const },
  { label: 'Sem Dados', value: 120, tone: 'na' as const },
]

export const categoryProgress = [
  { name: 'Corpo & Banho', meta: 86, done: 54, risk: 'médio' },
  { name: 'Perfumaria', meta: 120, done: 71, risk: 'alto' },
  { name: 'Make', meta: 160, done: 98, risk: 'alto' },
  { name: 'Cabelos', meta: 64, done: 41, risk: 'baixo' },
  { name: 'Cuidados Faciais', meta: 78, done: 33, risk: 'alto' },
]

type SkuSeed = Omit<Sku, 'fe'>

const seedSkus: SkuSeed[] = [
  {
    id: 'sku-1',
    strategicRole: 'Top receita',
    sku: '789102030001',
    name: 'Nativa SPA Ameixa Loção 400ml',
    parentBrand: 'O Boticário',
    brand: 'Nativa SPA',
    category: 'Corpo & Banho',
    un: 'C&B',
    healthScore: 84,
    healthClass: 'Exponencial',
    abc: 'A',
    label: 'Ouro A',
    gmv: 18.4,
    margin: 42,
    discount: 8,
    trendYoY: 22,
    scoreBase: 86,
    uniqueness: 62,
    uniquenessLevel: 'Moderado',
    uniquenessRole: 'Hero de fragrância Ameixa na linha Nativa — há variantes, mas este gramatura é o âncora de sell-out.',
    substituteCount: 2,
    recommendedAction: 'Manter e acelerar',
    alternativeActions: ['Expandir distribuição', 'Proteger e monitorar'],
    actionRationale:
      'Performance relativa alta e relevância A. Uniqueness moderada: há substitutos parciais, mas o SKU ancora a linha — acelerar exposição e testar mais PDVs.',
    channels: [
      { model: 'B2C', score: 88, gmv: 11 },
      { model: 'B2B', score: 76, gmv: 5.2 },
      { model: 'BLZ', score: 81, gmv: 2.2 },
    ],
    stockIndustryDays: 42,
    stockRetailDays: 55,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · C&B · Loções hidratantes',
    lifecycleStage: 'Amadurecimento',
  },
  {
    id: 'sku-2',
    strategicRole: 'Top receita',
    sku: '789102030118',
    name: 'Malbec Black EDT 100ml',
    parentBrand: 'O Boticário',
    brand: 'Malbec',
    category: 'Perfumaria',
    un: 'Perfumaria',
    healthScore: 71,
    healthClass: 'Consolidada',
    abc: 'A',
    label: 'Ouro A',
    gmv: 42.1,
    margin: 48,
    discount: 12,
    trendYoY: 4,
    scoreBase: 78,
    uniqueness: 78,
    uniquenessLevel: 'Único',
    uniquenessRole: 'Assinatura olfativa Black sem equivalente direto no portfólio masculino premium.',
    substituteCount: 0,
    recommendedAction: 'Proteger e monitorar',
    alternativeActions: ['Racionalizar promoção', 'Manter e acelerar'],
    actionRationale:
      'Ouro A com uniqueness alta e zero substituto. Proteger franquia; vigiar desconto B2C para não diluir a marca. Briefing de saída seria inconsistente. Histórico de flanqueadores Malbec mostra que relaunch sem fórmula nova raramente recupera o patamar.',
    channels: [
      { model: 'B2C', score: 74, gmv: 28 },
      { model: 'B2P', score: 68, gmv: 9 },
      { model: 'B2B', score: 65, gmv: 5.1 },
    ],
    stockIndustryDays: 68,
    stockRetailDays: 90,
    hasBriefing: true,
    criticalOps: false,
    peerGroup: '2025 · B2C · Perfumaria · EDT masculinos',
    peerPriceIndex: 118,
    lifecycleStage: 'Estável',
    consumer: { newCpfIndex: 61, frequencyIndex: 54, giftabilityIndex: 82 },
    cannibalizes: [{ id: 'sku-16', name: 'Malbec Club EDT 100ml' }],
    cannibalizedBy: [],
    relaunchHistory: [
      {
        when: '2022 · Malbec Club',
        action: 'Relaunch de flanqueador',
        result: 'Lift inicial seguido de canibalização do Black; GMV líquido da franquia quase estável.',
      },
    ],
  },
  {
    id: 'sku-3',
    strategicRole: 'Frequência',
    sku: '789102045201',
    name: 'Intense Café Desodorante 75g',
    parentBrand: 'Eudora',
    brand: 'Intense',
    category: 'Corpo & Banho',
    un: 'C&B',
    healthScore: 48,
    healthClass: 'Sensível',
    abc: 'B',
    label: 'Prata B',
    gmv: 3.2,
    margin: 31,
    discount: 18,
    trendYoY: -6,
    scoreBase: 52,
    uniqueness: 38,
    uniquenessLevel: 'Comum',
    uniquenessRole: 'Fragrância café coberta por outros desodorantes Intense/Eudora com overlap de atributos.',
    substituteCount: 4,
    recommendedAction: 'Repack / claims',
    alternativeActions: ['Racionalizar promoção', 'Consolidar gramaturas'],
    actionRationale:
      'Saúde sensível e uniqueness comum (4 substitutos). Pack/claim datado e desconto alto. Recuperar leitura de gôndola antes de qualquer corte.',
    channels: [
      { model: 'B2C', score: 50, gmv: 2.1 },
      { model: 'B2B', score: 44, gmv: 1.1 },
    ],
    stockIndustryDays: 110,
    stockRetailDays: 140,
    hasBriefing: false,
    criticalOps: true,
    peerGroup: '2025 · B2C · C&B · Desodorantes',
    lifecycleStage: 'Declínio previsto',
    declineInCycles: 12,
  },
  {
    id: 'sku-4',
    strategicRole: 'Régua de cores',
    sku: '789102078901',
    name: 'Vult Batom Matte #12',
    parentBrand: 'Vult',
    brand: 'Vult',
    category: 'Make',
    un: 'Make',
    healthScore: 28,
    healthClass: 'Subperformante',
    abc: 'B',
    label: 'Subperformante B',
    gmv: 1.1,
    margin: 22,
    discount: 24,
    trendYoY: -19,
    scoreBase: 30,
    uniqueness: 91,
    uniquenessLevel: 'Muito único',
    uniquenessRole:
      'Único tom médio-escuro da carta matte #12 — sem substituto equivalente. Essencial para cobertura completa de tons no sortimento.',
    substituteCount: 0,
    recommendedAction: 'Justificar manutenção',
    alternativeActions: ['Relançamento', 'Expandir distribuição'],
    actionRationale:
      'Subperformante, porém uniqueness 91: zero substituto na carta de tons. Manter para completeness de maquiagem; alternativa é relançar o tom com pack novo, não sair da carta.',
    channels: [
      { model: 'B2C', score: 26, gmv: 0.7 },
      { model: 'BLZ', score: 32, gmv: 0.4 },
    ],
    stockIndustryDays: 35,
    stockRetailDays: 48,
    sellInDate: '15/03/2027',
    sellOutDate: '14/05/2027',
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · Make · Batons matte',
    lifecycleStage: 'Declínio previsto',
    declineInCycles: 6,
  },
  {
    id: 'sku-5',
    strategicRole: 'Complemento',
    sku: '789102066611',
    name: 'Cuide-se Bem Boa Noite Creme 100g',
    parentBrand: 'O Boticário',
    brand: 'Cuide-se Bem',
    category: 'Cuidados Faciais',
    un: 'Skincare',
    healthScore: 16,
    healthClass: 'Crítico',
    abc: 'C',
    label: 'Subperformante C',
    gmv: 0.4,
    margin: 15,
    discount: 28,
    trendYoY: -34,
    scoreBase: 18,
    uniqueness: 18,
    uniquenessLevel: 'Redundante',
    uniquenessRole: 'Benefício overlapping com outros cremes noturnos Botik/Cuide-se Bem; baixa diferenciação.',
    substituteCount: 5,
    recommendedAction: 'Sinalizar desativação',
    alternativeActions: ['Migrar para sucessor', 'Pausar produção'],
    actionRationale:
      'Crítico C + uniqueness redundante (5 substitutos) + estoque curto. Migrar GMV residual para Botik/Cuide-se Bem equivalente e abrir phase-out.',
    channels: [
      { model: 'B2C', score: 14, gmv: 0.3 },
      { model: 'B2B', score: 20, gmv: 0.1 },
    ],
    stockIndustryDays: 18,
    stockRetailDays: 25,
    sellInDate: '20/01/2027',
    sellOutDate: '21/03/2027',
    hasBriefing: false,
    criticalOps: true,
    peerGroup: '2025 · B2C · Skincare · Cremes noturnos',
    lifecycleStage: 'Post Mortem',
  },
  {
    id: 'sku-6',
    strategicRole: 'B2B/B2P',
    sku: '789102099001',
    name: 'Match. Science Resgate Óleo 50ml',
    parentBrand: 'O Boticário',
    brand: 'Match.',
    category: 'Cabelos',
    un: 'Cabelos',
    healthScore: 55,
    healthClass: 'Sensível',
    abc: 'A',
    label: 'Prata A',
    gmv: 9.8,
    margin: 37,
    discount: 14,
    trendYoY: -2,
    scoreBase: 58,
    uniqueness: 55,
    uniquenessLevel: 'Moderado',
    uniquenessRole: 'Posicionamento science/resgate parcialmente coberto por outros óleos Match.',
    substituteCount: 2,
    recommendedAction: 'Refixação de preço',
    alternativeActions: ['Racionalizar promoção', 'Reformular produto'],
    actionRationale:
      'Prata A: relevância alta, saúde sensível. Desconto e preço, não falta de demanda. Testar preço cheio; se o peer group science avançou, reformular ativos.',
    channels: [
      { model: 'B2C', score: 57, gmv: 6.5 },
      { model: 'B2P', score: 51, gmv: 3.3 },
    ],
    stockIndustryDays: 75,
    stockRetailDays: 95,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · Cabelos · Óleos tratamento',
    lifecycleStage: 'Estável',
  },
  {
    id: 'sku-7',
    strategicRole: 'Atratividade',
    sku: '789102011122',
    name: 'Quem Disse, Berenice? Primer HD',
    parentBrand: 'Quem Disse, Berenice?',
    brand: 'Quem Disse, Berenice?',
    category: 'Make',
    un: 'Make',
    healthScore: 63,
    healthClass: 'Consolidada',
    abc: 'B',
    label: 'Ouro B',
    gmv: 4.6,
    margin: 40,
    discount: 9,
    trendYoY: 11,
    scoreBase: 61,
    uniqueness: 72,
    uniquenessLevel: 'Único',
    uniquenessRole: 'Primer HD com textura e claim sem par direto na marca; ancora a rotina de base QDB.',
    substituteCount: 1,
    recommendedAction: 'Expandir distribuição',
    alternativeActions: ['Manter e acelerar', 'Proteger e monitorar'],
    actionRationale:
      'Ouro B em rampeamento com saúde consolidada e papel de atratividade. Ainda está formando volume — acelerar distribuição/penetração, não relançar. Relançamento só faz sentido com histórico de tentativas e retorno financeiro.',
    channels: [
      { model: 'B2C', score: 64, gmv: 3.1 },
      { model: 'BLZ', score: 60, gmv: 1.5 },
    ],
    stockIndustryDays: 50,
    stockRetailDays: 62,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · Make · Primers',
    peerPriceIndex: 102,
    lifecycleStage: 'Rampeamento',
    consumer: { newCpfIndex: 68, frequencyIndex: 42, giftabilityIndex: 55 },
    cannibalizes: [{ name: 'QDB Primer Facial clássico', id: undefined }],
    cannibalizedBy: [],
    relaunchHistory: [
      {
        when: '2023 · peer primers QDB',
        action: 'Repack sem mudança de fórmula',
        result: 'Lift de 4% no 1º ciclo; sem recuperação sustentada — reforça cautela em relançar cedo.',
      },
    ],
  },
  {
    id: 'sku-8',
    strategicRole: 'B2B/B2P',
    sku: '789102055533',
    name: 'Dr.Botica Sabonete Infantil 80g',
    parentBrand: 'O Boticário',
    brand: 'Dr.Botica',
    category: 'Corpo & Banho',
    un: 'C&B',
    healthScore: 34,
    healthClass: 'Subperformante',
    abc: 'C',
    label: 'Subperformante C',
    gmv: 0.7,
    margin: 28,
    discount: 11,
    trendYoY: -8,
    scoreBase: 36,
    uniqueness: 88,
    uniquenessLevel: 'Muito único',
    uniquenessRole: 'Único sabonete infantil da marca-mãe no funil ativo — cobre necessidade demográfica/região sem par.',
    substituteCount: 0,
    recommendedAction: 'Regionalizar oferta',
    alternativeActions: ['Justificar manutenção', 'Redistribuir canal'],
    actionRationale:
      'Subperformante nacional, mas uniqueness 88 no nicho infantil. Concentrar em praças com demanda (ex. regional) em vez de desativar o único sabonete infantil da marca-mãe.',
    channels: [
      { model: 'B2C', score: 33, gmv: 0.5 },
      { model: 'B2B', score: 36, gmv: 0.2 },
    ],
    stockIndustryDays: 160,
    stockRetailDays: 200,
    hasBriefing: false,
    criticalOps: true,
    peerGroup: '2025 · B2C · C&B · Infantil (fallback categoria)',
    lifecycleStage: 'Declínio previsto',
    declineInCycles: 10,
  },
  {
    id: 'sku-9',
    strategicRole: 'Frequência',
    sku: '789102088800',
    name: 'Eudora Siàge Nutri Óleos Shampoo 250ml',
    parentBrand: 'Eudora',
    brand: 'Siàge',
    category: 'Cabelos',
    un: 'Cabelos',
    healthScore: 22,
    healthClass: 'Subperformante',
    abc: 'A',
    label: 'Subperformante A',
    gmv: 7.2,
    margin: 19,
    discount: 21,
    trendYoY: -15,
    scoreBase: 25,
    uniqueness: 33,
    uniquenessLevel: 'Comum',
    uniquenessRole: 'Nutrição com óleos coberta por outros shampoos Siàge/Eudora; overlap alto.',
    substituteCount: 3,
    recommendedAction: 'Revisar timing de estoque',
    alternativeActions: ['Pausar produção', 'Migrar para sucessor'],
    actionRationale:
      'Subperformante A com 210d de indústria. Uniqueness comum: dá para migrar para outro Siàge, mas cortar agora estoura perdas. Pausar fábrica e alinhar sell-out. Atenção: B2P/B2B sustentam melhor que B2C — score agregado mascara o modelo de negócio.',
    channels: [
      { model: 'B2C', score: 20, gmv: 4.8 },
      { model: 'B2P', score: 58, gmv: 2.4 },
    ],
    stockIndustryDays: 210,
    stockRetailDays: 240,
    sellInDate: '01/08/2027',
    sellOutDate: '30/09/2027',
    hasBriefing: false,
    criticalOps: true,
    peerGroup: '2025 · B2C · Cabelos · Shampoos nutrição',
    peerPriceIndex: 88,
    lifecycleStage: 'Declínio previsto',
    declineInCycles: 4,
    consumer: { newCpfIndex: 28, frequencyIndex: 71, giftabilityIndex: 22 },
    cannibalizes: [],
    cannibalizedBy: [{ id: 'sku-6', name: 'Match. Science Resgate Óleo 50ml' }],
    relaunchHistory: [
      {
        when: '2024 · Siàge Nutri',
        action: 'Repack + claim óleos',
        result: 'GMV não recuperou patamar pré-declínio; histórico desaconselha novo relaunch sem mudança de fórmula.',
      },
    ],
  },
  {
    id: 'sku-10',
    strategicRole: 'Top receita',
    sku: '789102077700',
    name: 'Botik Ácido Hialurônico Sérum 30ml',
    parentBrand: 'O Boticário',
    brand: 'Botik',
    category: 'Cuidados Faciais',
    un: 'Skincare',
    healthScore: 77,
    healthClass: 'Consolidada',
    abc: 'A',
    label: 'Ouro A',
    gmv: 14.2,
    margin: 45,
    discount: 7,
    trendYoY: 18,
    scoreBase: 75,
    uniqueness: 74,
    uniquenessLevel: 'Único',
    uniquenessRole: 'Sérum AH hero da Botik; diferencia concentração/textura frente a pares internos.',
    substituteCount: 1,
    recommendedAction: 'Manter e acelerar',
    alternativeActions: ['Proteger e monitorar', 'Expandir distribuição'],
    actionRationale:
      'Ouro A + uniqueness alta. Briefing de saída conflita com papel único. Acelerar e cancelar inconsistência de phase-out. Em B2C o score é forte; ler por modelo de negócio antes de qualquer corte.',
    channels: [
      { model: 'B2C', score: 79, gmv: 9.5 },
      { model: 'BLZ', score: 74, gmv: 4.7 },
    ],
    stockIndustryDays: 40,
    stockRetailDays: 52,
    hasBriefing: true,
    criticalOps: false,
    peerGroup: '2025 · B2C · Skincare · Séruns',
    peerPriceIndex: 110,
    lifecycleStage: 'Rampeamento',
    consumer: { newCpfIndex: 74, frequencyIndex: 58, giftabilityIndex: 48 },
    cannibalizes: [{ id: 'sku-15', name: 'Botik Vitamina C Sérum 30ml' }],
    cannibalizedBy: [],
  },
  {
    id: 'sku-11',
    strategicRole: 'Régua de cores',
    sku: '789102066612',
    name: 'Vult Base Líquida Matte Cor 05',
    parentBrand: 'Vult',
    brand: 'Vult',
    category: 'Make',
    un: 'Make',
    healthScore: 31,
    healthClass: 'Subperformante',
    abc: 'C',
    label: 'Subperformante C',
    gmv: 0.9,
    margin: 24,
    discount: 16,
    trendYoY: -11,
    scoreBase: 34,
    uniqueness: 94,
    uniquenessLevel: 'Muito único',
    uniquenessRole:
      'Única cor 05 (tom médio com undertone específico) na base matte — sem ela, a carta de tons fica incompleta para o mercado.',
    substituteCount: 0,
    recommendedAction: 'Justificar manutenção',
    alternativeActions: ['Expandir distribuição', 'Relançamento'],
    actionRationale:
      'Score baixo, uniqueness 94: única cor 05 da carta matte. Manter para completeness de tons; se vender pouco, o problema é distribuição da carta, não o tom em si.',
    channels: [
      { model: 'B2C', score: 30, gmv: 0.6 },
      { model: 'BLZ', score: 33, gmv: 0.3 },
    ],
    stockIndustryDays: 55,
    stockRetailDays: 70,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · Make · Bases líquidas',
    lifecycleStage: 'Declínio previsto',
    declineInCycles: 8,
  },
  {
    id: 'sku-12',
    strategicRole: 'Complemento',
    sku: '789102033344',
    name: 'Nativa SPA Ameixa Loção 200ml',
    parentBrand: 'O Boticário',
    brand: 'Nativa SPA',
    category: 'Corpo & Banho',
    un: 'C&B',
    healthScore: 41,
    healthClass: 'Sensível',
    abc: 'C',
    label: 'Prata C',
    gmv: 1.4,
    margin: 29,
    discount: 15,
    trendYoY: -9,
    scoreBase: 44,
    uniqueness: 22,
    uniquenessLevel: 'Redundante',
    uniquenessRole: 'Mesma fragrância Ameixa da 400ml — overlap de papel; só muda a gramatura.',
    substituteCount: 1,
    recommendedAction: 'Consolidar gramaturas',
    alternativeActions: ['Migrar para sucessor', 'Sinalizar desativação'],
    actionRationale:
      'A 400ml já ancora a linha. Manter as duas gramaturas infla size of line e disputa espaço de gôndola. Consolidar no SKU âncora.',
    channels: [
      { model: 'B2C', score: 42, gmv: 1.0 },
      { model: 'B2B', score: 38, gmv: 0.4 },
    ],
    stockIndustryDays: 95,
    stockRetailDays: 110,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · C&B · Loções hidratantes',
    lifecycleStage: 'Declínio previsto',
    declineInCycles: 9,
  },
  {
    id: 'sku-13',
    strategicRole: 'Atratividade',
    sku: '789102044455',
    name: 'Eudora Rouge Paleta 12 cores',
    parentBrand: 'Eudora',
    brand: 'Rouge',
    category: 'Make',
    un: 'Make',
    healthScore: 58,
    healthClass: 'Sensível',
    abc: 'B',
    label: 'Prata B',
    gmv: 5.1,
    margin: 33,
    discount: 26,
    trendYoY: 2,
    scoreBase: 54,
    uniqueness: 68,
    uniquenessLevel: 'Moderado',
    uniquenessRole: 'Paleta com combinação de tons própria, mas overlap com kits QDB/Vult em ocasião similar.',
    substituteCount: 2,
    recommendedAction: 'Racionalizar promoção',
    alternativeActions: ['Refixação de preço', 'Repack / claims'],
    actionRationale:
      'Volume depende de desconto 26% no B2C — isso puxa o Score Base para baixo. Tirar da rotina promocional e medir sell-out a preço cheio por 2 ciclos.',
    channels: [
      { model: 'B2C', score: 49, gmv: 3.8 },
      { model: 'BLZ', score: 72, gmv: 1.3 },
    ],
    stockIndustryDays: 60,
    stockRetailDays: 72,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · Make · Paletas',
    lifecycleStage: 'Estável',
  },
  {
    id: 'sku-14',
    strategicRole: 'Frequência',
    sku: '789102055566',
    name: 'Match. Respeito aos Cachos Creme 250g',
    parentBrand: 'O Boticário',
    brand: 'Match.',
    category: 'Cabelos',
    un: 'Cabelos',
    healthScore: 67,
    healthClass: 'Consolidada',
    abc: 'B',
    label: 'Ouro B',
    gmv: 6.4,
    margin: 39,
    discount: 10,
    trendYoY: 14,
    scoreBase: 64,
    uniqueness: 81,
    uniquenessLevel: 'Único',
    uniquenessRole: 'Único creme de pentear cacheado na linha Match. ativa — papel de rotina específica.',
    substituteCount: 0,
    recommendedAction: 'Expandir distribuição',
    alternativeActions: ['Manter e acelerar', 'Relançamento'],
    actionRationale:
      'Saúde consolidada e uniqueness alta, mas penetração de PDV abaixo da família Match. lisos. Expandir módulos/lojas antes de pensar em SKU extra.',
    channels: [
      { model: 'B2C', score: 70, gmv: 4.2 },
      { model: 'B2P', score: 62, gmv: 2.2 },
    ],
    stockIndustryDays: 38,
    stockRetailDays: 44,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · Cabelos · Cremes cacheados',
    lifecycleStage: 'Rampeamento',
  },
  {
    id: 'sku-15',
    strategicRole: 'Atratividade',
    sku: '789102066677',
    name: 'Botik Vitamina C Sérum 30ml',
    parentBrand: 'O Boticário',
    brand: 'Botik',
    category: 'Cuidados Faciais',
    un: 'Skincare',
    healthScore: 46,
    healthClass: 'Sensível',
    abc: 'B',
    label: 'Prata B',
    gmv: 3.8,
    margin: 28,
    discount: 13,
    trendYoY: -7,
    scoreBase: 50,
    uniqueness: 44,
    uniquenessLevel: 'Comum',
    uniquenessRole: 'Vitamina C já coberta por outros séruns Botik; concentração percebida abaixo do peer.',
    substituteCount: 3,
    recommendedAction: 'Reformular produto',
    alternativeActions: ['Migrar para sucessor', 'Repack / claims'],
    actionRationale:
      'Peer group de séruns evoluiu (estabilidade, % ativo). Reformular para recuperar ranking; se P&D não priorizar, migrar GMV para o sérum AH.',
    channels: [
      { model: 'B2C', score: 47, gmv: 2.5 },
      { model: 'BLZ', score: 44, gmv: 1.3 },
    ],
    stockIndustryDays: 80,
    stockRetailDays: 96,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · Skincare · Séruns',
    lifecycleStage: 'Declínio previsto',
    declineInCycles: 11,
  },
  {
    id: 'sku-16',
    strategicRole: 'B2B/B2P',
    sku: '789102077788',
    name: 'Malbec Club EDT 100ml',
    parentBrand: 'O Boticário',
    brand: 'Malbec',
    category: 'Perfumaria',
    un: 'Perfumaria',
    healthScore: 52,
    healthClass: 'Sensível',
    abc: 'A',
    label: 'Prata A',
    gmv: 11.6,
    margin: 41,
    discount: 19,
    trendYoY: -4,
    scoreBase: 56,
    uniqueness: 49,
    uniquenessLevel: 'Moderado',
    uniquenessRole: 'Flanqueador de Malbec; overlap olfativo com Black e clássico em parte da base.',
    substituteCount: 2,
    recommendedAction: 'Redistribuir canal',
    alternativeActions: ['Racionalizar promoção', 'Proteger e monitorar'],
    actionRationale:
      'B2C/loja sustentam o SKU; BLZ destoa e puxa desconto. Tirar ou reduzir no e-com e reforçar loja/VD — não desativar o flanqueador inteiro.',
    channels: [
      { model: 'B2C', score: 64, gmv: 8.4 },
      { model: 'BLZ', score: 31, gmv: 3.2 },
    ],
    stockIndustryDays: 70,
    stockRetailDays: 88,
    hasBriefing: false,
    criticalOps: false,
    peerGroup: '2025 · B2C · Perfumaria · EDT masculinos',
    lifecycleStage: 'Declínio previsto',
    declineInCycles: 14,
  },
  {
    id: 'sku-17',
    strategicRole: 'Complemento',
    sku: '789102088899',
    name: 'Cuide-se Bem Deleite Loção 200ml',
    parentBrand: 'O Boticário',
    brand: 'Cuide-se Bem',
    category: 'Corpo & Banho',
    un: 'C&B',
    healthScore: 24,
    healthClass: 'Subperformante',
    abc: 'C',
    label: 'Subperformante C',
    gmv: 0.6,
    margin: 21,
    discount: 22,
    trendYoY: -21,
    scoreBase: 27,
    uniqueness: 29,
    uniquenessLevel: 'Comum',
    uniquenessRole: 'Loção Deleite coberta por Nativa e outras CSB; sucessor 400ml já em linha.',
    substituteCount: 3,
    recommendedAction: 'Migrar para sucessor',
    alternativeActions: ['Pausar produção', 'Sinalizar desativação'],
    actionRationale:
      'Há sucessor claro na família. Planejar ponte de GMV, esgotar insumos casados e só então briefing — evita ruptura de narrativa da linha e perda de estoque.',
    channels: [
      { model: 'B2C', score: 22, gmv: 0.4 },
      { model: 'B2B', score: 28, gmv: 0.2 },
    ],
    stockIndustryDays: 125,
    stockRetailDays: 150,
    hasBriefing: false,
    criticalOps: true,
    peerGroup: '2025 · B2C · C&B · Loções hidratantes',
    lifecycleStage: 'Post Mortem',
  },
  {
    id: 'sku-18',
    strategicRole: 'Régua de cores',
    sku: '789102099900',
    name: 'Vult Sombra Unitária Nude 02',
    parentBrand: 'Vult',
    brand: 'Vult',
    category: 'Make',
    un: 'Make',
    healthScore: 19,
    healthClass: 'Crítico',
    abc: 'C',
    label: 'Subperformante C',
    gmv: 0.3,
    margin: 18,
    discount: 20,
    trendYoY: -28,
    scoreBase: 21,
    uniqueness: 16,
    uniquenessLevel: 'Redundante',
    uniquenessRole: 'Nude 02 duplica paletas e outras unitárias; não fecha carta de tons crítica.',
    substituteCount: 6,
    recommendedAction: 'Pausar produção',
    alternativeActions: ['Consolidar gramaturas', 'Sinalizar desativação'],
    actionRationale:
      'Crítico e redundante, mas ainda há PA na cadeia. Pausar produção agora, queimar varejo, e só então desativar — reduz o R$ de perdas do PEC.',
    channels: [
      { model: 'B2C', score: 18, gmv: 0.2 },
      { model: 'BLZ', score: 21, gmv: 0.1 },
    ],
    stockIndustryDays: 180,
    stockRetailDays: 210,
    hasBriefing: false,
    criticalOps: true,
    peerGroup: '2025 · B2C · Make · Sombras unitárias',
    lifecycleStage: 'Post Mortem',
  },
]

/** PRNG determinístico para amostras estáveis entre reloads */
function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(rand: () => number, list: readonly T[]): T {
  return list[Math.floor(rand() * list.length)]!
}

function weightedPick<T>(rand: () => number, weights: { item: T; w: number }[]): T {
  const total = weights.reduce((a, x) => a + x.w, 0)
  let r = rand() * total
  for (const row of weights) {
    r -= row.w
    if (r <= 0) return row.item
  }
  return weights[weights.length - 1]!.item
}

type CatalogRow = {
  parentBrand: string
  brand: string
  category: string
  un: string
  line: string
  forms: string[]
}

const catalogSeed: CatalogRow[] = [
  {
    parentBrand: 'O Boticário',
    brand: 'Nativa SPA',
    category: 'Corpo & Banho',
    un: 'C&B',
    line: 'Nativa SPA',
    forms: ['Loção 200ml', 'Loção 400ml', 'Óleo 50ml', 'Sabonete 90g', 'Body Splash 200ml'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Cuide-se Bem',
    category: 'Corpo & Banho',
    un: 'C&B',
    line: 'Cuide-se Bem',
    forms: ['Loção 200ml', 'Sabonete 80g', 'Hidratante 150ml', 'Desodorante 75g'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Malbec',
    category: 'Perfumaria',
    un: 'Perfumaria',
    line: 'Malbec',
    forms: ['EDT 100ml', 'EDT 50ml', 'Deo Colônia 100ml', 'Refil 100ml'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Lily',
    category: 'Perfumaria',
    un: 'Perfumaria',
    line: 'Lily',
    forms: ['EDP 75ml', 'Body Splash 200ml', 'Hidratante 250ml'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Coffee',
    category: 'Perfumaria',
    un: 'Perfumaria',
    line: 'Coffee',
    forms: ['EDT 100ml', 'Deo Colônia 100ml', 'Body Splash 200ml'],
  },
  {
    parentBrand: 'Eudora',
    brand: 'Siàge',
    category: 'Cabelos',
    un: 'Cabelos',
    line: 'Siàge',
    forms: ['Shampoo 250ml', 'Condicionador 250ml', 'Máscara 250g', 'Leave-in 100ml', 'Óleo 50ml'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Match.',
    category: 'Cabelos',
    un: 'Cabelos',
    line: 'Match.',
    forms: ['Shampoo 250ml', 'Condicionador 250ml', 'Creme 250g', 'Spray 120ml'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Botik',
    category: 'Cuidados Faciais',
    un: 'Skincare',
    line: 'Botik',
    forms: ['Sérum 30ml', 'Creme 40g', 'Gel Limpeza 150ml', 'Água Micelar 200ml', 'Protetor 40ml'],
  },
  {
    parentBrand: 'Eudora',
    brand: 'Neo Dermo',
    category: 'Cuidados Faciais',
    un: 'Skincare',
    line: 'Neo Dermo',
    forms: ['Sérum 30ml', 'Creme Noite 50g', 'Tônico 150ml'],
  },
  {
    parentBrand: 'Vult',
    brand: 'Vult',
    category: 'Make',
    un: 'Make',
    line: 'Vult',
    forms: ['Batom Matte', 'Base 30ml', 'Corretivo 5ml', 'Pó Compacto', 'Sombra Unitária', 'Máscara Cílios'],
  },
  {
    parentBrand: 'Eudora',
    brand: 'Rouge',
    category: 'Make',
    un: 'Make',
    line: 'Rouge',
    forms: ['Paleta 12 cores', 'Batom Cream', 'Blush 5g', 'Iluminador 6g'],
  },
  {
    parentBrand: 'Eudora',
    brand: 'Intense',
    category: 'Corpo & Banho',
    un: 'C&B',
    line: 'Intense',
    forms: ['Desodorante 75g', 'Body Splash 200ml', 'Loção 200ml'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Dr. Botica',
    category: 'Corpo & Banho',
    un: 'C&B',
    line: 'Dr. Botica',
    forms: ['Sabonete 80g', 'Shampoo 200ml', 'Colônia 100ml'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Quasar',
    category: 'Perfumaria',
    un: 'Perfumaria',
    line: 'Quasar',
    forms: ['EDT 125ml', 'EDT 75ml', 'Deo Colônia 100ml'],
  },
  {
    parentBrand: 'O Boticário',
    brand: 'Floratta',
    category: 'Perfumaria',
    un: 'Perfumaria',
    line: 'Floratta',
    forms: ['EDT 75ml', 'Body Splash 200ml', 'Loção 200ml'],
  },
  {
    parentBrand: 'Eudora',
    brand: 'Instance',
    category: 'Corpo & Banho',
    un: 'C&B',
    line: 'Instance',
    forms: ['Loção 400ml', 'Sabonete 90g', 'Óleo 100ml'],
  },
]

const scentPool = [
  'Ameixa',
  'Cereja',
  'Baunilha',
  'Jasmim',
  'Rosa',
  'Citrus',
  'Café',
  'Madeiras',
  'Lavanda',
  'Coco',
  'Pitanga',
  'Algodão',
  'Nude',
  'Berry',
  'Fresh',
  'Intense',
  'Night',
  'Solar',
  'Urban',
  'Classic',
]

/** Faixas de score com sobreposição nas bordas — SKUs “entre” classes */
const healthProfiles: {
  healthClass: HealthClass
  score: [number, number]
  margin: [number, number]
  gmv: [number, number]
  label: PortfolioLabel
  abc: AbcCurve
  lifecycle: LifecycleStage[]
  actions: RecommendedAction[]
  alts: RecommendedAction[]
}[] = [
  {
    healthClass: 'Exponencial',
    score: [76, 100],
    margin: [38, 52],
    gmv: [8, 38],
    label: 'Ouro A',
    abc: 'A',
    lifecycle: ['Rampeamento', 'Estável', 'Amadurecimento'],
    actions: ['Manter e acelerar', 'Expandir distribuição', 'Proteger e monitorar'],
    alts: ['Proteger e monitorar', 'Racionalizar promoção'],
  },
  {
    healthClass: 'Consolidada',
    score: [60, 84],
    margin: [34, 48],
    gmv: [4, 28],
    label: 'Ouro B',
    abc: 'A',
    lifecycle: ['Estável', 'Amadurecimento'],
    actions: ['Proteger e monitorar', 'Expandir distribuição', 'Racionalizar promoção'],
    alts: ['Manter e acelerar', 'Refixação de preço'],
  },
  {
    healthClass: 'Sensível',
    score: [40, 70],
    margin: [28, 38],
    gmv: [1.2, 8],
    label: 'Prata B',
    abc: 'B',
    lifecycle: ['Amadurecimento', 'Declínio previsto', 'Estável'],
    actions: ['Repack / claims', 'Refixação de preço', 'Redistribuir canal', 'Reformular produto'],
    alts: ['Relançamento', 'Racionalizar promoção'],
  },
  {
    healthClass: 'Subperformante',
    score: [20, 50],
    margin: [18, 32],
    gmv: [0.4, 4.5],
    label: 'Subperformante B',
    abc: 'B',
    lifecycle: ['Declínio previsto', 'Declínio', 'Amadurecimento'],
    actions: [
      'Sinalizar desativação',
      'Pausar produção',
      'Migrar para sucessor',
      'Justificar manutenção',
      'Regionalizar oferta',
    ],
    alts: ['Revisar timing de estoque', 'Consolidar gramaturas'],
  },
  {
    healthClass: 'Crítico',
    score: [0, 30],
    margin: [12, 24],
    gmv: [0.15, 1.8],
    label: 'Subperformante C',
    abc: 'C',
    lifecycle: ['Declínio', 'Post Mortem', 'Declínio previsto'],
    actions: ['Sinalizar desativação', 'Pausar produção', 'Revisar timing de estoque'],
    alts: ['Migrar para sucessor', 'Consolidar gramaturas'],
  },
]

/** Classificação oficial a partir do score contínuo 0–100 */
function healthClassFromScore(score: number): HealthClass {
  if (score >= 80) return 'Exponencial'
  if (score >= 65) return 'Consolidada'
  if (score >= 45) return 'Sensível'
  if (score >= 25) return 'Subperformante'
  return 'Crítico'
}

function labelFromScore(score: number, rand: () => number): PortfolioLabel {
  const cls = healthClassFromScore(score)
  if (cls === 'Exponencial') return pick(rand, ['Ouro A', 'Ouro B'] as PortfolioLabel[])
  if (cls === 'Consolidada') return pick(rand, ['Ouro B', 'Ouro C', 'Prata A'] as PortfolioLabel[])
  if (cls === 'Sensível') return pick(rand, ['Prata A', 'Prata B', 'Prata C'] as PortfolioLabel[])
  if (cls === 'Subperformante')
    return pick(rand, ['Subperformante A', 'Subperformante B', 'Subperformante C'] as PortfolioLabel[])
  return pick(rand, ['Subperformante B', 'Subperformante C'] as PortfolioLabel[])
}

type PersonaBias = {
  /** pesos na ordem de healthProfiles: Exp, Cons, Sens, Sub, Crit */
  healthWeights: [number, number, number, number, number]
  lifecycleWeights: { stage: LifecycleStage; w: number }[]
  roleWeights: { item: StrategicRole; w: number }[]
  gmvMul: number
  marginDelta: number
  uniqueness: [number, number]
  newCpf: [number, number]
  frequency: [number, number]
  giftability: [number, number]
  channelPref?: Partial<Record<'B2C' | 'B2B' | 'B2P' | 'BLZ', number>>
}

/** Narrativa fictícia por categoria — contraste proposital para o workshop */
const categoryBias: Record<string, PersonaBias> = {
  Make: {
    healthWeights: [0.04, 0.1, 0.18, 0.28, 0.4],
    lifecycleWeights: [
      { stage: 'Rampeamento', w: 0.06 },
      { stage: 'Estável', w: 0.1 },
      { stage: 'Amadurecimento', w: 0.16 },
      { stage: 'Declínio previsto', w: 0.24 },
      { stage: 'Declínio', w: 0.24 },
      { stage: 'Post Mortem', w: 0.2 },
    ],
    roleWeights: [
      { item: 'Régua de cores', w: 0.45 },
      { item: 'Complemento', w: 0.25 },
      { item: 'Atratividade', w: 0.15 },
      { item: 'Frequência', w: 0.1 },
      { item: 'Top receita', w: 0.03 },
      { item: 'B2B/B2P', w: 0.02 },
    ],
    gmvMul: 0.45,
    marginDelta: -8,
    uniqueness: [10, 45],
    newCpf: [30, 55],
    frequency: [25, 50],
    giftability: [20, 45],
    channelPref: { B2C: 0.45, BLZ: 0.35, B2B: 0.12, B2P: 0.08 },
  },
  Perfumaria: {
    healthWeights: [0.38, 0.32, 0.16, 0.1, 0.04],
    lifecycleWeights: [
      { stage: 'Rampeamento', w: 0.12 },
      { stage: 'Estável', w: 0.38 },
      { stage: 'Amadurecimento', w: 0.28 },
      { stage: 'Declínio previsto', w: 0.12 },
      { stage: 'Declínio', w: 0.07 },
      { stage: 'Post Mortem', w: 0.03 },
    ],
    roleWeights: [
      { item: 'Top receita', w: 0.4 },
      { item: 'Atratividade', w: 0.25 },
      { item: 'Frequência', w: 0.12 },
      { item: 'Complemento', w: 0.1 },
      { item: 'B2B/B2P', w: 0.1 },
      { item: 'Régua de cores', w: 0.03 },
    ],
    gmvMul: 1.55,
    marginDelta: 8,
    uniqueness: [55, 92],
    newCpf: [45, 75],
    frequency: [35, 60],
    giftability: [65, 95],
    channelPref: { B2C: 0.4, B2P: 0.28, B2B: 0.22, BLZ: 0.1 },
  },
  Cabelos: {
    healthWeights: [0.1, 0.22, 0.3, 0.26, 0.12],
    lifecycleWeights: [
      { stage: 'Rampeamento', w: 0.1 },
      { stage: 'Estável', w: 0.22 },
      { stage: 'Amadurecimento', w: 0.28 },
      { stage: 'Declínio previsto', w: 0.22 },
      { stage: 'Declínio', w: 0.12 },
      { stage: 'Post Mortem', w: 0.06 },
    ],
    roleWeights: [
      { item: 'B2B/B2P', w: 0.35 },
      { item: 'Frequência', w: 0.3 },
      { item: 'Complemento', w: 0.15 },
      { item: 'Top receita', w: 0.1 },
      { item: 'Atratividade', w: 0.08 },
      { item: 'Régua de cores', w: 0.02 },
    ],
    gmvMul: 0.85,
    marginDelta: -2,
    uniqueness: [25, 70],
    newCpf: [25, 50],
    frequency: [55, 88],
    giftability: [15, 40],
    channelPref: { B2P: 0.35, B2B: 0.3, B2C: 0.25, BLZ: 0.1 },
  },
  'Cuidados Faciais': {
    healthWeights: [0.18, 0.34, 0.28, 0.14, 0.06],
    lifecycleWeights: [
      { stage: 'Rampeamento', w: 0.28 },
      { stage: 'Estável', w: 0.3 },
      { stage: 'Amadurecimento', w: 0.22 },
      { stage: 'Declínio previsto', w: 0.12 },
      { stage: 'Declínio', w: 0.06 },
      { stage: 'Post Mortem', w: 0.02 },
    ],
    roleWeights: [
      { item: 'Atratividade', w: 0.35 },
      { item: 'Frequência', w: 0.25 },
      { item: 'Top receita', w: 0.15 },
      { item: 'Complemento', w: 0.15 },
      { item: 'B2B/B2P', w: 0.08 },
      { item: 'Régua de cores', w: 0.02 },
    ],
    gmvMul: 0.95,
    marginDelta: 3,
    uniqueness: [40, 85],
    newCpf: [55, 90],
    frequency: [40, 70],
    giftability: [25, 55],
    channelPref: { B2C: 0.5, BLZ: 0.25, B2B: 0.15, B2P: 0.1 },
  },
  'Corpo & Banho': {
    healthWeights: [0.14, 0.28, 0.3, 0.2, 0.08],
    lifecycleWeights: [
      { stage: 'Rampeamento', w: 0.1 },
      { stage: 'Estável', w: 0.32 },
      { stage: 'Amadurecimento', w: 0.3 },
      { stage: 'Declínio previsto', w: 0.16 },
      { stage: 'Declínio', w: 0.08 },
      { stage: 'Post Mortem', w: 0.04 },
    ],
    roleWeights: [
      { item: 'Frequência', w: 0.4 },
      { item: 'Complemento', w: 0.2 },
      { item: 'Top receita', w: 0.15 },
      { item: 'Atratividade', w: 0.12 },
      { item: 'B2B/B2P', w: 0.1 },
      { item: 'Régua de cores', w: 0.03 },
    ],
    gmvMul: 1,
    marginDelta: 0,
    uniqueness: [30, 70],
    newCpf: [35, 65],
    frequency: [60, 92],
    giftability: [30, 60],
    channelPref: { B2C: 0.42, B2B: 0.25, B2P: 0.2, BLZ: 0.13 },
  },
}

/** Ajustes finos por marca — reforçam contraste dentro da mesma categoria */
const brandBias: Record<string, Partial<PersonaBias>> = {
  Vult: {
    healthWeights: [0.02, 0.06, 0.14, 0.28, 0.5],
    uniqueness: [8, 35],
    gmvMul: 0.35,
  },
  Rouge: {
    healthWeights: [0.08, 0.18, 0.28, 0.28, 0.18],
    uniqueness: [25, 60],
    gmvMul: 0.7,
    marginDelta: -2,
  },
  Malbec: {
    healthWeights: [0.5, 0.32, 0.12, 0.05, 0.01],
    gmvMul: 2.1,
    marginDelta: 12,
    uniqueness: [70, 96],
    giftability: [75, 98],
  },
  Lily: {
    healthWeights: [0.42, 0.35, 0.15, 0.06, 0.02],
    gmvMul: 1.7,
    marginDelta: 10,
    uniqueness: [65, 92],
  },
  Coffee: {
    healthWeights: [0.28, 0.38, 0.2, 0.1, 0.04],
    gmvMul: 1.2,
  },
  Quasar: {
    healthWeights: [0.3, 0.36, 0.2, 0.1, 0.04],
    gmvMul: 1.25,
  },
  Floratta: {
    healthWeights: [0.22, 0.34, 0.26, 0.14, 0.04],
    gmvMul: 1.05,
    newCpf: [55, 85],
  },
  Siàge: {
    healthWeights: [0.16, 0.34, 0.28, 0.16, 0.06],
    gmvMul: 1.1,
    roleWeights: [
      { item: 'B2B/B2P', w: 0.45 },
      { item: 'Frequência', w: 0.3 },
      { item: 'Top receita', w: 0.12 },
      { item: 'Complemento', w: 0.08 },
      { item: 'Atratividade', w: 0.04 },
      { item: 'Régua de cores', w: 0.01 },
    ],
  },
  'Match.': {
    healthWeights: [0.06, 0.14, 0.28, 0.34, 0.18],
    gmvMul: 0.7,
    lifecycleWeights: [
      { stage: 'Rampeamento', w: 0.08 },
      { stage: 'Estável', w: 0.14 },
      { stage: 'Amadurecimento', w: 0.22 },
      { stage: 'Declínio previsto', w: 0.28 },
      { stage: 'Declínio', w: 0.18 },
      { stage: 'Post Mortem', w: 0.1 },
    ],
  },
  Botik: {
    healthWeights: [0.28, 0.4, 0.22, 0.08, 0.02],
    gmvMul: 1.25,
    newCpf: [65, 95],
  },
  'Neo Dermo': {
    healthWeights: [0.08, 0.22, 0.38, 0.24, 0.08],
    gmvMul: 0.65,
  },
  'Nativa SPA': {
    healthWeights: [0.22, 0.36, 0.26, 0.12, 0.04],
    gmvMul: 1.2,
    frequency: [70, 95],
  },
  Intense: {
    healthWeights: [0.06, 0.16, 0.3, 0.32, 0.16],
    gmvMul: 0.55,
  },
  'Dr. Botica': {
    healthWeights: [0.1, 0.22, 0.28, 0.28, 0.12],
    gmvMul: 0.6,
    newCpf: [50, 80],
  },
  'Cuide-se Bem': {
    healthWeights: [0.12, 0.3, 0.32, 0.18, 0.08],
    frequency: [65, 90],
  },
  Instance: {
    healthWeights: [0.1, 0.26, 0.34, 0.22, 0.08],
  },
}

function mergeBias(category: string, brand: string): PersonaBias {
  const base = categoryBias[category] ?? categoryBias['Corpo & Banho']!
  const over = brandBias[brand]
  if (!over) return base
  return {
    ...base,
    ...over,
    healthWeights: over.healthWeights ?? base.healthWeights,
    lifecycleWeights: over.lifecycleWeights ?? base.lifecycleWeights,
    roleWeights: over.roleWeights ?? base.roleWeights,
    uniqueness: over.uniqueness ?? base.uniqueness,
    newCpf: over.newCpf ?? base.newCpf,
    frequency: over.frequency ?? base.frequency,
    giftability: over.giftability ?? base.giftability,
    channelPref: over.channelPref ?? base.channelPref,
  }
}

function lerp(rand: () => number, range: [number, number], digits = 1) {
  const v = range[0] + rand() * (range[1] - range[0])
  const f = 10 ** digits
  return Math.round(v * f) / f
}

function buildChannels(
  rand: () => number,
  totalGmv: number,
  healthScore: number,
  pref?: PersonaBias['channelPref'],
) {
  const all = ['B2C', 'B2B', 'B2P', 'BLZ'] as const
  const used = all.filter((m) => (pref?.[m] ?? 0.25) > 0.05 && rand() < 0.55 + (pref?.[m] ?? 0.2))
  const models = used.length ? used : (['B2C'] as const)
  const weights = models.map((m) => (pref?.[m] ?? 0.25) * (0.7 + rand()))
  const sum = weights.reduce((a, b) => a + b, 0)
  return models.map((model, i) => ({
    model,
    score: Math.round(clamp(healthScore + (rand() - 0.5) * 22, 8, 95)),
    gmv: Math.round((totalGmv * (weights[i]! / sum)) * 10) / 10,
  }))
}

function generateExtraSkus(count: number, startAt: number): SkuSeed[] {
  const rand = mulberry32(20261008 + 17)
  const out: SkuSeed[] = []

  // Amostra balanceada por categoria (não deixa Make/Perfumaria sumirem no ruído)
  const categoryQuota = [
    ...Array(32).fill('Make'),
    ...Array(30).fill('Perfumaria'),
    ...Array(28).fill('Cabelos'),
    ...Array(26).fill('Cuidados Faciais'),
    ...Array(26).fill('Corpo & Banho'),
  ] as string[]

  for (let i = 0; i < count; i++) {
    const n = startAt + i
    const forcedCategory = categoryQuota[i % categoryQuota.length]!
    const catalogPool = catalogSeed.filter((c) => c.category === forcedCategory)
    const catalog = pick(rand, catalogPool.length ? catalogPool : catalogSeed)
    const bias = mergeBias(catalog.category, catalog.brand)

    const profile = weightedPick(
      rand,
      healthProfiles.map((item, idx) => ({ item, w: bias.healthWeights[idx]! })),
    )

    const form = pick(rand, catalog.forms)
    const scent = pick(rand, scentPool)
    const healthScore = Math.round(lerp(rand, profile.score, 0))
    const healthClass = healthClassFromScore(healthScore)
    const gmv = Math.max(0.12, lerp(rand, profile.gmv, 2) * bias.gmvMul)
    const margin = Math.round(clamp(lerp(rand, profile.margin, 0) + bias.marginDelta, 8, 58))
    const uniqueness = Math.round(lerp(rand, bias.uniqueness, 0))
    const role = weightedPick(rand, bias.roleWeights)

    // Ações seguem a classe efetiva do score (não só o perfil sorteado)
    const actionProfile =
      healthProfiles.find((p) => p.healthClass === healthClass) ?? profile
    const action = pick(rand, actionProfile.actions)
    const alts = actionProfile.alts.filter((a) => a !== action).slice(0, 2)
    if (alts.length < 2) {
      const filler = pick(rand, actionProfile.actions)
      if (filler !== action && !alts.includes(filler)) alts.push(filler)
    }

    // Ciclo: preferência da persona, mas coerente com saúde fraca → mais declínio
    let lifecycle = weightedPick(
      rand,
      bias.lifecycleWeights.map((row) => ({ item: row.stage, w: row.w })),
    )
    if (
      (healthClass === 'Crítico' || healthClass === 'Subperformante') &&
      (lifecycle === 'Rampeamento' || lifecycle === 'Estável') &&
      rand() > 0.25
    ) {
      lifecycle = weightedPick(rand, [
        { item: 'Declínio previsto' as const, w: 0.35 },
        { item: 'Declínio' as const, w: 0.35 },
        { item: 'Post Mortem' as const, w: 0.3 },
      ])
    }
    if (
      (healthClass === 'Exponencial' || healthClass === 'Consolidada') &&
      (lifecycle === 'Post Mortem' || lifecycle === 'Declínio') &&
      rand() > 0.2
    ) {
      lifecycle = weightedPick(rand, [
        { item: 'Estável' as const, w: 0.45 },
        { item: 'Amadurecimento' as const, w: 0.35 },
        { item: 'Rampeamento' as const, w: 0.2 },
      ])
    }

    const discount = Math.round(clamp(6 + (100 - healthScore) * 0.18 + rand() * 8, 4, 32))
    const trendYoY = Math.round(clamp((healthScore - 50) * 0.55 + (rand() - 0.5) * 18, -42, 35))
    const stockIndustry = Math.round(clamp(30 + (100 - healthScore) * 1.6 + rand() * 40, 20, 260))
    const stockRetail = Math.round(stockIndustry * (0.9 + rand() * 0.45))

    const name =
      catalog.category === 'Make'
        ? `${catalog.brand} ${form} ${scent}`
        : `${catalog.brand} ${scent} ${form}`

    const skuCode = String(789100000000 + n * 137 + Math.floor(rand() * 90))

    out.push({
      id: `sku-${n}`,
      strategicRole: role,
      sku: skuCode,
      name,
      parentBrand: catalog.parentBrand,
      brand: catalog.brand,
      category: catalog.category,
      un: catalog.un,
      healthScore,
      healthClass,
      abc: healthClass === 'Exponencial' || healthClass === 'Consolidada' ? 'A' : healthClass === 'Sensível' ? 'B' : 'C',
      label: labelFromScore(healthScore, rand),
      gmv: Math.round(gmv * 100) / 100,
      margin,
      discount,
      trendYoY,
      scoreBase: Math.round(clamp(healthScore + (rand() - 0.5) * 6, 5, 98)),
      uniqueness,
      uniquenessLevel: uniquenessLevelFromScore(uniqueness),
      uniquenessRole: `${catalog.line} · papel de ${role.toLowerCase()} em ${catalog.category.toLowerCase()}.`,
      substituteCount: Math.round(clamp((100 - uniqueness) / 18 + rand() * 2, 0, 7)),
      recommendedAction: action,
      alternativeActions: alts,
      actionRationale: `${catalog.category}/${catalog.brand}: score ${healthScore} → ${healthClass} em ${lifecycle}. Narrativa prototipada — ${action.toLowerCase()}.`,
      channels: buildChannels(rand, gmv, healthScore, bias.channelPref),
      stockIndustryDays: stockIndustry,
      stockRetailDays: stockRetail,
      hasBriefing: healthClass === 'Crítico' || rand() > 0.78,
      criticalOps: stockIndustry >= 160 || healthClass === 'Crítico',
      peerGroup: `2025 · mix · ${catalog.un} · ${catalog.line}`,
      peerPriceIndex: Math.round(85 + margin * 0.7 + rand() * 20),
      lifecycleStage: lifecycle,
      declineInCycles:
        lifecycle === 'Declínio previsto' ? 1 + Math.floor(rand() * 4) : undefined,
      consumer: {
        newCpfIndex: Math.round(lerp(rand, bias.newCpf, 0)),
        frequencyIndex: Math.round(lerp(rand, bias.frequency, 0)),
        giftabilityIndex: Math.round(lerp(rand, bias.giftability, 0)),
      },
    })
  }

  return out
}

export const skus: Sku[] = [...seedSkus, ...generateExtraSkus(142, seedSkus.length + 1)].map(
  attachEconomicFunction,
)

export function getSku(id: string) {
  return skus.find((s) => s.id === id)
}

export function consumerOf(sku: Sku) {
  if (sku.consumer) return sku.consumer
  const byRole: Record<StrategicRole, { newCpfIndex: number; frequencyIndex: number; giftabilityIndex: number }> = {
    'Top receita': { newCpfIndex: 55, frequencyIndex: 60, giftabilityIndex: 70 },
    'B2B/B2P': { newCpfIndex: 30, frequencyIndex: 65, giftabilityIndex: 35 },
    Frequência: { newCpfIndex: 40, frequencyIndex: 78, giftabilityIndex: 25 },
    Complemento: { newCpfIndex: 35, frequencyIndex: 45, giftabilityIndex: 40 },
    Atratividade: { newCpfIndex: 72, frequencyIndex: 38, giftabilityIndex: 58 },
    'Régua de cores': { newCpfIndex: 48, frequencyIndex: 42, giftabilityIndex: 30 },
  }
  return byRole[sku.strategicRole]
}

export function peerPriceOf(sku: Sku) {
  return sku.peerPriceIndex ?? Math.round(90 + sku.margin / 2)
}

export type SubstituteRef = {
  id?: string
  name: string
  brand: string
  overlap: string
}

const substitutesBySkuId: Record<string, SubstituteRef[]> = {
  'sku-1': [
    { id: 'sku-12', name: 'Nativa SPA Ameixa Loção 200ml', brand: 'Nativa SPA', overlap: 'Mesma fragrância, gramatura menor' },
    { id: 'sku-17', name: 'Cuide-se Bem Deleite Loção 200ml', brand: 'Cuide-se Bem', overlap: 'Loção hidratante de corpo no mesmo peer' },
  ],
  'sku-3': [
    { name: 'Intense Café Spray 100ml', brand: 'Intense', overlap: 'Mesma família olfativa café' },
    { name: 'Eudora Instance Desodorante', brand: 'Eudora', overlap: 'Desodorante de linha com overlap de ocasião' },
    { name: 'Cuide-se Bem Deo Colônia', brand: 'Cuide-se Bem', overlap: 'Higiene/corpo com fragrância doce' },
    { name: 'Nativa SPA Desodorante', brand: 'Nativa SPA', overlap: 'Peer de desodorantes C&B' },
  ],
  'sku-5': [
    { id: 'sku-10', name: 'Botik Ácido Hialurônico Sérum 30ml', brand: 'Botik', overlap: 'Skincare noturno/hidratante sucessor' },
    { id: 'sku-15', name: 'Botik Vitamina C Sérum 30ml', brand: 'Botik', overlap: 'Mesma rotina facial Botik' },
    { name: 'Cuide-se Bem Hidratante Facial', brand: 'Cuide-se Bem', overlap: 'Creme facial de entrada CSB' },
    { name: 'Botik Retinol Creme 40g', brand: 'Botik', overlap: 'Tratamento noturno na mesma marca' },
    { name: 'Nativa SPA Creme Noturno', brand: 'Nativa SPA', overlap: 'Overnight care em outra marca-mãe GB' },
  ],
  'sku-6': [
    { id: 'sku-14', name: 'Match. Respeito aos Cachos Creme 250g', brand: 'Match.', overlap: 'Leave-in da mesma marca Match.' },
    { id: 'sku-9', name: 'Eudora Siàge Nutri Óleos Shampoo 250ml', brand: 'Siàge', overlap: 'Nutrição com óleos no peer cabelos' },
  ],
  'sku-7': [
    { name: 'Vult Primer Facial HD', brand: 'Vult', overlap: 'Primer HD em marca de make adjacente' },
  ],
  'sku-9': [
    { id: 'sku-6', name: 'Match. Science Resgate Óleo 50ml', brand: 'Match.', overlap: 'Óleo de nutrição/tratamento' },
    { id: 'sku-14', name: 'Match. Respeito aos Cachos Creme 250g', brand: 'Match.', overlap: 'Cuidado capilar hidratação' },
    { name: 'Siàge Nutri Óleos Condicionador', brand: 'Siàge', overlap: 'Par da linha Nutri Óleos' },
  ],
  'sku-10': [
    { id: 'sku-15', name: 'Botik Vitamina C Sérum 30ml', brand: 'Botik', overlap: 'Sérum Botik da mesma rotina' },
  ],
  'sku-12': [
    { id: 'sku-1', name: 'Nativa SPA Ameixa Loção 400ml', brand: 'Nativa SPA', overlap: 'SKU âncora da mesma fragrância' },
  ],
  'sku-13': [
    { id: 'sku-18', name: 'Vult Sombra Unitária Nude 02', brand: 'Vult', overlap: 'Olhos nude em paleta vs unitária' },
    { id: 'sku-4', name: 'Vult Batom Matte #12', brand: 'Vult', overlap: 'Make colorida de ocasião similar' },
  ],
  'sku-15': [
    { id: 'sku-10', name: 'Botik Ácido Hialurônico Sérum 30ml', brand: 'Botik', overlap: 'Sérum hero que herda o GMV' },
    { name: 'Botik Niacinamida Sérum', brand: 'Botik', overlap: 'Ativo facial na mesma linha' },
    { name: 'Cuide-se Bem Vitamina C Gel', brand: 'Cuide-se Bem', overlap: 'Vitamina C de entrada' },
  ],
  'sku-16': [
    { id: 'sku-2', name: 'Malbec Black EDT 100ml', brand: 'Malbec', overlap: 'Flanqueador da mesma franquia olfativa' },
    { name: 'Malbec Clássico EDT 100ml', brand: 'Malbec', overlap: 'EDT masculino da família Malbec' },
  ],
  'sku-17': [
    { id: 'sku-1', name: 'Nativa SPA Ameixa Loção 400ml', brand: 'Nativa SPA', overlap: 'Loção hidratante âncora no peer' },
    { id: 'sku-12', name: 'Nativa SPA Ameixa Loção 200ml', brand: 'Nativa SPA', overlap: 'Mesmo benefício, outra gramatura' },
    { name: 'Cuide-se Bem Deleite Loção 400ml', brand: 'Cuide-se Bem', overlap: 'Sucessor de gramatura na própria linha' },
  ],
  'sku-18': [
    { id: 'sku-13', name: 'Eudora Rouge Paleta 12 cores', brand: 'Rouge', overlap: 'Paleta cobre o papel de olhos nude' },
    { id: 'sku-4', name: 'Vult Batom Matte #12', brand: 'Vult', overlap: 'Make Vult de gôndola colorida' },
    { id: 'sku-11', name: 'Vult Base Líquida Matte Cor 05', brand: 'Vult', overlap: 'Mesma marca, outro espaço da carta' },
    { name: 'Vult Sombra Unitária Nude 01', brand: 'Vult', overlap: 'Tom nude adjacente na gôndola' },
    { name: 'Vult Sombra Unitária Marrom 04', brand: 'Vult', overlap: 'Unitária de olhos na mesma linha' },
    { name: 'QDB Sombra Compacta Nude', brand: 'Quem Disse, Berenice?', overlap: 'Olhos nude em outra marca make' },
  ],
}

export function getSubstitutes(skuId: string): SubstituteRef[] {
  return substitutesBySkuId[skuId] ?? []
}

/** Família de produto = último trecho do grupo de comparação (ex.: “Séruns”, “EDT masculinos”). */
export function familyOf(sku: { peerGroup: string; strategicRole?: string }): string {
  const parts = (sku.peerGroup || '').split(' · ')
  const last = parts[parts.length - 1]?.replace(/\s*\(.*\)\s*$/, '').trim()
  return last || sku.strategicRole || 'Outras'
}

export function filterSkus(
  list: Sku[],
  filters: {
    parentBrand: string[]
    category: string[]
    brand: string[]
    sku: string
    strategicRole: string[]
    families: string[]
  },
) {
  const q = filters.sku.trim().toLowerCase()
  return list.filter((s) => {
    if (filters.parentBrand.length && !filters.parentBrand.includes(s.parentBrand)) return false
    if (filters.category.length && !filters.category.includes(s.category)) return false
    if (filters.brand.length && !filters.brand.includes(s.brand)) return false
    if (filters.families.length && !filters.families.includes(familyOf(s))) return false
    if (filters.strategicRole.length && !filters.strategicRole.includes(s.strategicRole)) {
      return false
    }
    if (
      q &&
      !s.sku.toLowerCase().includes(q) &&
      !s.name.toLowerCase().includes(q)
    ) {
      return false
    }
    return true
  })
}

export function uniqueValues(list: Sku[], key: 'parentBrand' | 'category' | 'brand') {
  return [...new Set(list.map((s) => s[key]))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

export function uniqueFamilies(list: Sku[]) {
  return [...new Set(list.map(familyOf))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

export const actionQueue = skus.filter(
  (s) =>
    s.healthClass === 'Subperformante' ||
    s.healthClass === 'Crítico' ||
    (s.label.startsWith('Ouro') && s.hasBriefing) ||
    s.criticalOps,
)

export const recentSignals = [
  {
    time: 'Hoje · 15:10',
    text: 'QDB Primer HD: rampeamento + consolidada → expandir distribuição (não relaunch)',
    tone: 'ok' as const,
  },
  {
    time: 'Hoje · 14:20',
    text: 'Make: régua de cores subperformante → substituir tom, não matar a carta',
    tone: 'warn' as const,
  },
  {
    time: 'Hoje · 11:05',
    text: 'Nativa SPA: consolidar gramatura 200ml na 400ml âncora',
    tone: 'info' as const,
  },
  {
    time: 'Ontem',
    text: 'Siàge Nutri: B2P sustenta — score agregado não deve mandar desativar',
    tone: 'warn' as const,
  },
]
