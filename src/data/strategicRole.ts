import type { Sku } from './mock'

export type StrategicRole =
  | 'Motor de Receita'
  | 'Gerador de Recorrência'
  | 'Porta de Entrada'
  | 'Diferenciador Estratégico'
  | 'Complemento de Portfólio'

export const STRATEGIC_ROLE_ORDER: StrategicRole[] = [
  'Motor de Receita',
  'Gerador de Recorrência',
  'Porta de Entrada',
  'Diferenciador Estratégico',
  'Complemento de Portfólio',
]

export const strategicRoleMeta: Record<
  StrategicRole,
  {
    tone: 'positive' | 'info' | 'warning' | 'neutral'
    summary: string
    indicator: string
  }
> = {
  'Motor de Receita': {
    tone: 'positive',
    summary: 'Sustenta o faturamento principal da categoria.',
    indicator: 'Receita líquida',
  },
  'Gerador de Recorrência': {
    tone: 'info',
    summary: 'Clientes voltam a comprar com mais frequência.',
    indicator: 'Frequência de compra',
  },
  'Porta de Entrada': {
    tone: 'info',
    summary: 'Atrai novos clientes na primeira compra no Grupo.',
    indicator: '% de novos clientes',
  },
  'Diferenciador Estratégico': {
    tone: 'warning',
    summary: 'Difícil de substituir dentro da categoria.',
    indicator: 'Grau de diferenciação',
  },
  'Complemento de Portfólio': {
    tone: 'neutral',
    summary: 'Amplia a linha sem liderar o faturamento.',
    indicator: 'Margem de contribuição',
  },
}

/** Classificação determinística do papel estratégico do SKU (quatro pilares). */
export function strategicRoleOf(sku: Sku): StrategicRole {
  // 1. Motor de Receita: alto GMV / saúde forte
  if (sku.gmv >= 6.5 || (sku.healthClass === 'Exponencial' && sku.gmv >= 4.0)) {
    return 'Motor de Receita'
  }
  // 2. Porta de Entrada: rampeamento ou entrada com potencial de recrutamento
  if (sku.lifecycleStage === 'Rampeamento') {
    return 'Porta de Entrada'
  }
  // 3. Gerador de Recorrência: estável/consolidada com boa margem
  if (sku.healthClass === 'Consolidada' && sku.margin >= 26) {
    return 'Gerador de Recorrência'
  }
  // 4. Diferenciador Estratégico: alta margem ou sensível de nicho
  if (sku.margin >= 30 || (sku.healthClass === 'Sensível' && sku.gmv >= 3.2)) {
    return 'Diferenciador Estratégico'
  }
  // Hash determinístico para distribuir o restante de forma realista
  let hash = 0
  for (let i = 0; i < sku.id.length; i++) {
    hash = (hash * 31 + sku.id.charCodeAt(i)) % 100
  }
  if (hash < 20) return 'Porta de Entrada'
  if (hash < 38) return 'Gerador de Recorrência'
  if (hash < 54) return 'Diferenciador Estratégico'
  return 'Complemento de Portfólio'
}
