import { useMemo } from 'react'
import { FloraButton } from '../../components/dsgb/FloraButton'
import { FloraButtonLink } from '../../components/dsgb/FloraButtonLink'
import { FloraCard } from '../../components/dsgb/FloraCard'
import { FloraSectionHead } from '../../components/dsgb/FloraSectionHead'
import { ActionBadge, HealthBadge, LabelBadge } from '../../components/Badges'
import { SkuThumb } from '../../components/SkuThumb'
import {
  resolveConfirmedSku,
  useConfirmedActions,
  type MpfAcceptStatus,
} from '../../context/ConfirmedActionsContext'
import { goldenRules, scenarioCards } from '../../data/mpfJourney'
import { exceptionsForSku, shouldKeepDespiteScore } from '../../data/exceptions'
import { usePortfolioFilters } from '../../context/FilterContext'
import { RecorteEmpty } from '../../components/RecorteEmpty'
import type { Sku } from '../../data/mock'

export function MpfConsensusPage() {
  const { confirmed, mpfStatusBySku, setMpfStatus } = useConfirmedActions()
  const { filteredSkus } = usePortfolioFilters()

  const deactivationCandidates = useMemo(() => {
    const inRecorte = new Set(filteredSkus.map((s) => s.id))
    return confirmed
      .filter((c) => c.action === 'Sinalizar desativação')
      .map((c) => resolveConfirmedSku(c))
      .filter((s): s is Sku => s != null && inRecorte.has(s.id))
  }, [confirmed, filteredSkus])

  function statusOf(sku: Sku): MpfAcceptStatus {
    if (shouldKeepDespiteScore(sku)) return 'bloqueado'
    return mpfStatusBySku[sku.id] ?? 'pendente'
  }

  const accepted = deactivationCandidates.filter((s) => statusOf(s) === 'aceito').length
  const blocked = deactivationCandidates.filter((s) => statusOf(s) === 'bloqueado').length
  const pending = deactivationCandidates.filter((s) => statusOf(s) === 'pendente').length

  const scenario = scenarioCards.find((s) => s.id === 'mod') ?? scenarioCards[1]!

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page">
        <RecorteEmpty />
      </div>
    )
  }

  return (
    <div className="page dx-page">
      <section className="gport-kpi-grid" aria-label="Status do consenso">
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">Pendentes</p>
          <p className="gport-kpi-value">{pending}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">Aceitos</p>
          <p className="gport-kpi-value">{accepted}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">Bloqueados por regra de ouro</p>
          <p className="gport-kpi-value">{blocked}</p>
        </article>
      </section>

      <FloraCard>
        <FloraSectionHead
          as="h3"
          title="Fila de aceite de desativação"
          description="Só SKUs com saída confirmada na Decisão"
          actions={
            <span className="muted">
              {deactivationCandidates.length}{' '}
              {deactivationCandidates.length === 1 ? 'vindo' : 'vindos'} do PPA
            </span>
          }
        />
        {deactivationCandidates.length === 0 ? (
          <div className="stack-md">
            <p className="muted">
              Nenhuma desativação confirmada no PPA. Volte à Decisão e sinalize a saída primeiro.
            </p>
            <FloraButtonLink variant="primary" size="sm" to="/riscos">
              Ir para a decisão
            </FloraButtonLink>
          </div>
        ) : (
          <div className="table-wrap dx-table-wrap">
            <table className="data-table dx-table">
              <thead>
                <tr>
                  <th></th>
                  <th>SKU</th>
                  <th>Saúde</th>
                  <th>Pirâmide</th>
                  <th>Ação PPA</th>
                  <th>Status</th>
                  <th>Aceite</th>
                </tr>
              </thead>
              <tbody>
                {deactivationCandidates.map((s) => {
                  const status = statusOf(s)
                  const ex = exceptionsForSku(s)
                  return (
                    <tr key={s.id}>
                      <td>
                        <SkuThumb sku={s} size={36} />
                      </td>
                      <td>
                        <strong>{s.name}</strong>
                        <div className="muted tiny">
                          {s.brand} · {s.category}
                          {ex.length > 0 ? ` · ${ex[0]!.rule}` : ''}
                        </div>
                      </td>
                      <td>
                        <HealthBadge value={s.healthClass} />
                      </td>
                      <td>
                        <LabelBadge value={s.label} />
                      </td>
                      <td>
                        <ActionBadge value="Sinalizar desativação" />
                      </td>
                      <td>
                        <span
                          className={`risk ${
                            status === 'aceito'
                              ? 'risk-baixo'
                              : status === 'bloqueado'
                                ? 'risk-alto'
                                : 'risk-medio'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td>
                        {status === 'bloqueado' ? (
                          <p className="muted tiny" style={{ margin: 0 }}>
                            Regra de ouro impede o aceite. Recuse ou devolva à categoria.
                          </p>
                        ) : (
                          <div className="chip-row compact-actions">
                            <FloraButton
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => setMpfStatus(s.id, 'aceito')}
                            >
                              Aceitar
                            </FloraButton>
                            <FloraButton
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setMpfStatus(s.id, 'recusado')}
                            >
                              Recusar
                            </FloraButton>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </FloraCard>

      <FloraCard>
        <FloraSectionHead
          as="h3"
          title="Regras de ouro das categorias"
          actions={<span className="muted">{goldenRules.length}</span>}
        />
        <ul className="golden-list">
          {goldenRules.map((g) => (
            <li key={g.id}>
              <strong>{g.category}</strong>
              <span>{g.rule}</span>
            </li>
          ))}
        </ul>
      </FloraCard>

      <details className="dx-more">
        <summary>Leitura de cenário — não altera esta fila</summary>
        <FloraCard>
          <FloraSectionHead
            as="h3"
            title={scenario.name}
            description={`${scenario.gmvDeltaMm} MM GMV · ${scenario.skusOut} SKUs fora (mock)`}
          />
          <p>{scenario.riskNote}</p>
        </FloraCard>
      </details>
    </div>
  )
}
