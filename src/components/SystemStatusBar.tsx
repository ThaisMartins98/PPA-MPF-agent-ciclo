import { FloraTag } from './dsgb/FloraTag'
import { usePortfolioFilters } from '../context/FilterContext'
import { skus } from '../data/mock'
import { useConfirmedActions } from '../context/ConfirmedActionsContext'

type Props = {
  moduleLabel: string
  stepLabel: string
}

/** Visibilidade do estado do sistema (Heurística Nielsen #1). */
export function SystemStatusBar({ moduleLabel, stepLabel }: Props) {
  const { filteredSkus, hasActiveFilters } = usePortfolioFilters()
  const { confirmed } = useConfirmedActions()

  return (
    <div className="system-status" aria-live="polite" aria-atomic="true">
      <FloraTag tone="info">{moduleLabel}</FloraTag>
      <span className="system-status-text">
        <strong>{stepLabel}</strong>
        <span className="system-status-sep" aria-hidden>
          ·
        </span>
        {filteredSkus.length} de {skus.length} SKUs na amostra
        {hasActiveFilters ? (
          <>
            <span className="system-status-sep" aria-hidden>
              ·
            </span>
            <FloraTag tone="warning">Filtros ativos</FloraTag>
          </>
        ) : null}
        {confirmed.length > 0 ? (
          <>
            <span className="system-status-sep" aria-hidden>
              ·
            </span>
            {confirmed.length} ação{confirmed.length === 1 ? '' : 'ões'} confirmada
            {confirmed.length === 1 ? '' : 's'}
          </>
        ) : null}
      </span>
    </div>
  )
}