/**
 * Jornada MPF — mínimos viáveis + simplificação do Comitê 02/12/2026.
 * A/B (Mercado e Simulação) despriorizados no H1; C/D são o fluxo transacional.
 */

export type MpfStepId = 'contexto' | 'consenso' | 'projecao'

export const mpfJourney = [
  {
    id: 'contexto' as const,
    step: 0,
    title: 'Contexto de mercado & cenários',
    short: 'Contexto A/B',
    user: 'Categorias & SdP',
    question: 'Como o portfólio se posiciona e quais cenários existem?',
    decision:
      'Leitura leve de mercado×nicho e de targets — prioridade H2 / próximo ciclo (despriorizado no 1º semestre).',
    mvp: 'Resumo de market share por nicho e cenários ilustrativos — não bloqueia o aceite.',
    to: '/mpf/contexto',
    priority: 'secondary' as const,
  },
  {
    id: 'consenso' as const,
    step: 1,
    title: 'Consenso & validação final',
    short: 'Consenso',
    user: 'Categorias & SdP',
    question: 'Qual cenário iremos perseguir? Quais SKUs serão, de fato, desativados?',
    decision:
      'Priorizar cenário, targets por categoria e aceite final de desativação a nível SKU (regras de ouro).',
    mvp: 'Interface transacional de aceite das recomendações vindas do PPA.',
    to: '/mpf/consenso',
    priority: 'primary' as const,
  },
  {
    id: 'projecao' as const,
    step: 2,
    title: 'Projeção consolidada total GB',
    short: 'Projeção',
    user: 'Estratégia de Marketing',
    question: 'Qual a projeção do portfólio total do GB?',
    decision: 'Monitorar o atingimento dos targets corporativos.',
    mvp: 'MVP de consolidação · integração mock com calculadora PEC.',
    to: '/mpf/projecao',
    priority: 'primary' as const,
  },
] as const

export const mpfPrimaryJourney = mpfJourney.filter((s) => s.priority === 'primary')

export type NicheMarketRow = {
  niche: string
  category: string
  brandShare: number
  categoryShare: number
  gmvMm: number
  trend: 'up' | 'flat' | 'down'
  note: string
}

export const nicheMarketRows: NicheMarketRow[] = [
  {
    niche: 'Base · cobertura média',
    category: 'Make',
    brandShare: 18.4,
    categoryShare: 22.1,
    gmvMm: 42.3,
    trend: 'up',
    note: 'Share estável; risco se desativar tons âncora sem substituto.',
  },
  {
    niche: 'Skincare · anti-idade entry',
    category: 'Facial',
    brandShare: 9.2,
    categoryShare: 14.8,
    gmvMm: 28.6,
    trend: 'flat',
    note: 'Lançamentos 2027 no pipeline — evitar corte que comprometa a narrativa.',
  },
  {
    niche: 'Corpo · hidratação massiva',
    category: 'Corpo',
    brandShare: 11.0,
    categoryShare: 16.4,
    gmvMm: 19.1,
    trend: 'down',
    note: 'Pressão de preço; oportunidade de racionalizar cauda longa.',
  },
  {
    niche: 'Cabelos · coloração tom sobre tom',
    category: 'Cabelos',
    brandShare: 7.5,
    categoryShare: 12.0,
    gmvMm: 15.4,
    trend: 'up',
    note: 'Nicho com uniqueness; score isolado distorce recomendação.',
  },
]

export type ScenarioCard = {
  id: string
  name: string
  tone: 'conservador' | 'moderado' | 'otimista'
  gmvDeltaMm: number
  skusOut: number
  riskNote: string
}

export const scenarioCards: ScenarioCard[] = [
  {
    id: 'cons',
    name: 'Conservador',
    tone: 'conservador',
    gmvDeltaMm: -4.2,
    skusOut: 38,
    riskNote: 'Corta só críticos sem exceção; targets triênio mais brandos.',
  },
  {
    id: 'mod',
    name: 'Moderado',
    tone: 'moderado',
    gmvDeltaMm: -9.8,
    skusOut: 72,
    riskNote: 'Equilíbrio entre complexidade e GMV — cenário de partida do comitê.',
  },
  {
    id: 'opt',
    name: 'Otimista',
    tone: 'otimista',
    gmvDeltaMm: -14.5,
    skusOut: 110,
    riskNote: 'Máxima limpeza de cauda; exige validação forte de regras de ouro.',
  },
]

export type GoldenRule = {
  id: string
  category: string
  rule: string
  blocksDeactivation: boolean
}

export const goldenRules: GoldenRule[] = [
  {
    id: 'g1',
    category: 'Make',
    rule: 'Manter cobertura mínima de tons escuros (≥ régua CDC) mesmo com giro baixo.',
    blocksDeactivation: true,
  },
  {
    id: 'g2',
    category: 'Make',
    rule: 'SKUs de complementaridade de família herói não saem sem substituto.',
    blocksDeactivation: true,
  },
  {
    id: 'g3',
    category: 'Facial',
    rule: 'Refil âncora Botik permanece até lote/indústria alinhados.',
    blocksDeactivation: true,
  },
  {
    id: 'g4',
    category: 'Transversal',
    rule: 'Edição limitada classificada como regular sai da fila de desativação.',
    blocksDeactivation: true,
  },
]
