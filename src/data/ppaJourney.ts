/** Jornada PPA v2 — unificação etapas 2+3 (Comitê 02/12/2026 + mínimos viáveis). */

export type PpaStepId = 'diagnostico' | 'decisao' | 'governanca'

export const ppaJourney = [
  {
    id: 'diagnostico' as const,
    step: 1,
    title: 'Diagnóstico consolidado',
    short: 'Diagnóstico',
    user: 'Saúde de Portfólio',
    question: 'Qual a saudabilidade atual do portfólio ativo?',
    decision:
      'Responder sobre a performance atual e as dimensões que impactam o diagnóstico (Saúde, Operações, Canais e Ciclo de Vida).',
    mvp: 'Visão consolidada da performance do portfólio total e por categoria.',
    to: '/',
  },
  {
    id: 'decisao' as const,
    step: 2,
    title: 'Riscos, explicabilidade & decisão',
    short: 'Riscos & decisão',
    user: 'Categorias & SdP',
    question: 'Onde estão os riscos/oportunidades — e por que agir assim?',
    decision:
      'Ver distribuição na pirâmide, abrir explicabilidade e confirmar/override da recomendação na mesma tela.',
    mvp: 'Pirâmide + riscos/oportunidades + explicabilidade e aceite (individual/massa) · exceções visíveis.',
    to: '/riscos',
  },
  {
    id: 'governanca' as const,
    step: 3,
    title: 'Alinhamento & governança',
    short: 'Governança',
    user: 'Categorias',
    question: 'Como o PPA potencializa a produtividade de cada categoria?',
    decision:
      'Garantir domínio, clareza e confiança no diagnóstico — fórum recorrente de saúde de portfólio.',
    mvp: 'Fórum alimentado pelo consolidado das ações da etapa de riscos & decisão.',
    to: '/governanca',
  },
] as const

/** Quatro pilares do diagnóstico PPA (Working Day + deck PGP). */
export const diagnosisPillars = [
  {
    id: 'saude',
    title: 'Score de saúde',
    subtitle: 'Performance relativa',
    description:
      'Curva ABC, GMV, rentabilidade, crescimento/contribuição e uniqueness — ponto de partida, não ordem.',
    metricKey: 'health' as const,
  },
  {
    id: 'operacoes',
    title: 'Score operações',
    subtitle: 'Função econômica',
    description:
      'Custo de complexidade, perdas, cadeia e visão FP&A (Saudável · Alerta · Detrator).',
    metricKey: 'ops' as const,
  },
  {
    id: 'canais',
    title: 'Score nos canais',
    subtitle: 'Papel por modelo',
    description:
      'Tração e alavanca por canal (frequência, novos consumidores, curva canal) — B2C, B2B, B2P, BLZ.',
    metricKey: 'channels' as const,
  },
  {
    id: 'ciclo',
    title: 'PLTV · ciclo de vida',
    subtitle: 'Maturidade atual e prevista',
    description:
      'Curva de maturidade do SKU com visão atual e futura — rampeamento até post mortem.',
    metricKey: 'lifecycle' as const,
  },
] as const

/**
 * Exceções que justificam manter um SKU mesmo com score fraco
 * (descobertas PEC 2027 · Carla, Fernanda, Thais).
 */
export type ExceptionRule =
  | 'Régua de tom'
  | 'Complementaridade'
  | 'Edição limitada'
  | 'Família herói'
  | 'Repack em curso'
  | 'Marca estratégica'
  | 'Cobertura de nicho'

export const exceptionRuleHints: Record<ExceptionRule, string> = {
  'Régua de tom':
    'Tom escuro ou cobertura mínima da carta (ex.: ≥70% população em rosto) — giro baixo é estrutural, não corte.',
  Complementaridade:
    'SKU fraco sozinho, mas necessário para ofertar o benefício da família (ex.: sobrancelha).',
  'Edição limitada':
    'Item classificado como regular por engano — não deve entrar na fila de descontinuar.',
  'Família herói':
    'Refil ou SKU âncora da família principal — manter mesmo com perda pontual.',
  'Repack em curso':
    'Contagem e grade já mudam no horizonte 2029; data de indústria acompanha o lote novo.',
  'Marca estratégica':
    'Marca absorve mais perda (ex.: Botik) vs. marca de combate que posterga (ex.: Vult).',
  'Cobertura de nicho':
    'Uniqueness alta no nicho — score isolado sem peer group distorce a recomendação.',
}

export type ForumTopic = {
  id: string
  category: string
  title: string
  status: 'Aberto' | 'Em alinhamento' | 'Fechado'
  owner: string
  updatedAt: string
  summary: string
  decisions: string[]
  openQuestions: string[]
  linkedActions: number
}

export const forumTopics: ForumTopic[] = [
  {
    id: 'f1',
    category: 'Make',
    title: 'Régua de tom em bases Vult B2B — o que não pode cair',
    status: 'Em alinhamento',
    owner: 'Fernanda Pasqualotto',
    updatedAt: '2026-11-30',
    summary:
      'Tom escuro aparece subperformante por giro. Time alinhou checar com Inovação/CDC a régua de cobertura de rosto antes de virar corte.',
    decisions: [
      'Manter cobertura mínima de tons escuros até validação CDC',
      'Cortar primeiro subperformantes sem obrigação de diversidade',
    ],
    openQuestions: [
      'Confirmar se 70% população brasileira é a régua oficial de rosto',
      'Como o MPP deve sinalizar “exceção de tom” ao lado do score',
    ],
    linkedActions: 12,
  },
  {
    id: 'f2',
    category: 'Facial',
    title: 'Botik 15 ml — data de indústria vs. menor perda',
    status: 'Aberto',
    owner: 'Carla Teixeira',
    updatedAt: '2026-11-27',
    summary:
      'SKU sinalizado desde PEC 2023 ainda ativo: giro alto empurra a data. Cenário de menor perda lido como risco, não como ordem.',
    decisions: ['Usar data alternativa por estoque/pedido/lote como default de discussão'],
    openQuestions: [
      'Como exibir perda assumida ao postergar a desativação',
      'Quando o lote novo alonga a vida do SKU na ficha',
    ],
    linkedActions: 3,
  },
  {
    id: 'f3',
    category: 'Make',
    title: 'Quem Disse, Berenice — complementaridade vs. desativação',
    status: 'Fechado',
    owner: 'Thais de Moura',
    updatedAt: '2026-11-30',
    summary:
      'Pré-trabalho decide: margem ruim + GMV alto → reformulação; margem ruim + baixa representatividade → desativação, salvo complementaridade.',
    decisions: [
      'Dois/três SKUs de sobrancelha ficam por complementaridade',
      'Edição limitada classificada como regular sai da fila',
    ],
    openQuestions: [],
    linkedActions: 8,
  },
  {
    id: 'f4',
    category: 'Transversal',
    title: 'Cadência do fórum PPA nas rodadas de PI (45 dias)',
    status: 'Em alinhamento',
    owner: 'Thais Vitória · SdP',
    updatedAt: '2026-11-18',
    summary:
      'Working Day alinhou conectar saúde de portfólio às rodadas de PI para discutir mudanças, acelerações e desativações fora do pico anual da PEC.',
    decisions: ['PPA como jornada contínua, não só fechamento de PEC'],
    openQuestions: [
      'Frequência exata e rituais por categoria (12–18 divisões)',
      'Quem é persona master vs. usuário interativo em cada etapa',
    ],
    linkedActions: 0,
  },
]

export const workingDayInsights = [
  {
    title: 'A decisão nasce antes do fechamento',
    detail:
      'Categorias chegam ao MPP com o corte já feito. O PPA precisa antecipar o dado na fase 1 — GMV e curva enquanto a inovação ainda está em conceito.',
  },
  {
    title: 'Recomendação é ponto de partida',
    detail:
      'Subperformante, curva e menor perda são lidos e frequentemente recusados por régua de marca, tom ou estoque. Exceção precisa ficar visível ao lado do score.',
  },
  {
    title: 'Outro relógio no B2B',
    detail:
      'Vult mede mês, não ciclo. Previsão por família + sell-out + estoque em casa e no parceiro — não só a marca no ciclo PEC.',
  },
] as const
