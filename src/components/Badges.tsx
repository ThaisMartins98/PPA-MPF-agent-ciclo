import type {
  ActionFamily,
  HealthClass,
  LifecycleStage,
  PortfolioLabel,
  RecommendedAction,
  StrategicRole,
  UniquenessLevel,
} from '../data/mock'
import { actionFamilyOf, lifecycleLabel, paperOf, type Sku } from '../data/mock'

const healthTone: Record<HealthClass, string> = {
  Exponencial: 'tone-exp',
  Consolidada: 'tone-cons',
  Sensível: 'tone-sens',
  Subperformante: 'tone-sub',
  Crítico: 'tone-crit',
  'Sem Dados': 'tone-na',
}

const uniquenessTone: Record<UniquenessLevel, string> = {
  'Muito único': 'tone-uniq-high',
  Único: 'tone-uniq-mid',
  Moderado: 'tone-uniq-mod',
  Comum: 'tone-uniq-low',
  Redundante: 'tone-uniq-red',
}

const familyTone: Record<ActionFamily, string> = {
  Acelerar: 'tone-action',
  Recuperar: 'tone-sens',
  'Configurar assortment': 'tone-uniq-mid',
  'Sair com controle': 'tone-crit',
}

export function HealthBadge({ value }: { value: HealthClass }) {
  return <span className={`badge ${healthTone[value]}`}>{value}</span>
}

export function LabelBadge({ value }: { value: PortfolioLabel }) {
  const tone = value.startsWith('Ouro')
    ? 'tone-exp'
    : value.startsWith('Prata')
      ? 'tone-sens'
      : value.startsWith('Sub')
        ? 'tone-sub'
        : 'tone-na'
  return <span className={`badge ${tone}`}>{value}</span>
}

export function ActionBadge({ value }: { value: RecommendedAction }) {
  return <span className={`badge ${familyTone[actionFamilyOf[value]]}`}>{value}</span>
}

export function FamilyBadge({ value }: { value: ActionFamily }) {
  return <span className={`badge ${familyTone[value]}`}>{value}</span>
}

export function UniquenessBadge({
  level,
  score,
}: {
  level: UniquenessLevel
  score?: number
}) {
  return (
    <span className={`badge ${uniquenessTone[level]}`} title="Indicador de uniqueness">
      Uniqueness {score != null ? `${score} · ` : ''}
      {level}
    </span>
  )
}

export function StrategicRoleBadge({ value }: { value: StrategicRole }) {
  return <span className={`badge ${paperOf(value).tone}`}>{value}</span>
}

const lifecycleTone: Record<LifecycleStage, string> = {
  Rampeamento: 'tone-action',
  Estável: 'tone-cons',
  Amadurecimento: 'tone-exp',
  'Declínio previsto': 'tone-sens',
  Declínio: 'tone-sub',
  'Post Mortem': 'tone-crit',
}

export function LifecycleBadge({ sku }: { sku: Pick<Sku, 'lifecycleStage' | 'declineInCycles'> }) {
  return (
    <span className={`badge ${lifecycleTone[sku.lifecycleStage]}`}>
      {lifecycleLabel(sku)}
    </span>
  )
}
