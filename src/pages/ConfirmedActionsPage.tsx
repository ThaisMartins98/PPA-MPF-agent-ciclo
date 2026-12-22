import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SkuDetailModal } from '../components/SkuDetailModal'
import { FloraAlert } from '../components/dsgb/FloraAlert'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { FloraTag } from '../components/dsgb/FloraTag'
import {
  actionFamilyOf,
  type ActionFamily,
} from '../data/mock'
import {
  resolveConfirmedSku,
  useConfirmedActions,
} from '../context/ConfirmedActionsContext'
import {
  ActionBadge,
  FamilyBadge,
  HealthBadge,
} from '../components/Badges'
import { SkuThumb } from '../components/SkuThumb'

const families: ActionFamily[] = [
  'Acelerar',
  'Recuperar',
  'Configurar assortment',
  'Sair com controle',
]

function formatWhen(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function ConfirmedActionsPage() {
  const { confirmed, revokeAction, clearConfirmed } = useConfirmedActions()
  const [detailSkuId, setDetailSkuId] = useState<string | null>(null)

  const byFamily = Object.fromEntries(
    families.map((f) => [
      f,
      confirmed.filter((c) => actionFamilyOf[c.action] === f),
    ]),
  ) as Record<ActionFamily, typeof confirmed>

  const diverged = confirmed.filter((c) => c.action !== c.recommendedAction)

  return (
    <div className="page dx-page">
      <section className="gport-kpi-grid gport-kpi-grid--4" aria-label="Confirmadas por família">
        {families.map((family) => (
          <article key={family} className="gport-kpi">
            <span className="gport-kpi-accent" aria-hidden />
            <p className="gport-kpi-label">
              {family}
              <span
                className="gport-kpi-tip"
                tabIndex={0}
                aria-label="Confirmadas nesta família"
              >
                ?
                <span className="gport-kpi-tip-pop" role="tooltip">
                  Confirmadas nesta família
                </span>
              </span>
            </p>
            <p className="gport-kpi-value">{byFamily[family].length}</p>
          </article>
        ))}
      </section>

      <section className="gport-kpi-grid" aria-label="Resumo das confirmadas">
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">
            Total confirmado
            <span
              className="gport-kpi-tip"
              tabIndex={0}
              aria-label="Decisões no protótipo (sessão)"
            >
              ?
              <span className="gport-kpi-tip-pop" role="tooltip">
                Decisões no protótipo (sessão)
              </span>
            </span>
          </p>
          <p className="gport-kpi-value">{confirmed.length}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">
            Diferente da recomendação
            <span
              className="gport-kpi-tip"
              tabIndex={0}
              aria-label="Troca de alavanca antes de confirmar"
            >
              ?
              <span className="gport-kpi-tip-pop" role="tooltip">
                Troca de alavanca antes de confirmar
              </span>
            </span>
          </p>
          <p className="gport-kpi-value">{diverged.length}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">Próximo passo</p>
          <p className="gport-kpi-value">Decisão</p>
          <Link className="text-link" to="/riscos">
            Abrir Decisão →
          </Link>
        </article>
      </section>

      {confirmed.length === 0 ? (
        <article className="gport-card confirmed-empty">
          <FloraAlert tone="info" title="Nenhuma ação confirmada ainda">
            Confirme na <Link to="/riscos">Sinalização do SKU</Link> da etapa Decisão.
          </FloraAlert>
          <FloraButtonLink variant="primary" size="sm" to="/riscos" style={{ marginTop: '0.75rem' }}>
            Ir à Decisão
          </FloraButtonLink>
        </article>
      ) : (
        <section className="gport-card">
          <FloraSectionHead
            as="h3"
            title="Histórico da sessão"
            actions={
              <FloraButton type="button" variant="secondary" size="sm" onClick={clearConfirmed}>
                Limpar todas
              </FloraButton>
            }
          />
          <p className="flora-table-meta">
            <span>Total de {confirmed.length} linhas</span>
          </p>
          <div className="flora-table-wrap">
            <table className="flora-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Ação confirmada</th>
                  <th>Saúde</th>
                  <th>Confirmado em</th>
                  <th>Justificativa</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {confirmed.map((entry) => {
                  const sku = resolveConfirmedSku(entry)
                  if (!sku) return null
                  const changed = entry.action !== entry.recommendedAction
                  return (
                    <tr key={entry.skuId}>
                      <td>
                        <span className="sim-sku-cell">
                          <SkuThumb sku={sku} size={40} />
                          <span className="sim-sku-main">
                            <button
                              type="button"
                              className="sku-link"
                              onClick={() => setDetailSkuId(sku.id)}
                            >
                              {sku.name}
                            </button>
                            <span className="muted tiny">
                              {sku.parentBrand} · {sku.brand} · {sku.category}
                            </span>
                          </span>
                        </span>
                      </td>
                      <td>
                        <span className="badge-row">
                          <ActionBadge value={entry.action} />
                          <FamilyBadge value={actionFamilyOf[entry.action]} />
                        </span>
                        {changed ? (
                          <span className="muted tiny" style={{ display: 'block', marginTop: 4 }}>
                            Recomendação era <ActionBadge value={entry.recommendedAction} />
                          </span>
                        ) : null}
                      </td>
                      <td>
                        <HealthBadge value={sku.healthClass} />
                      </td>
                      <td>
                        {formatWhen(entry.confirmedAt)}
                        <span style={{ display: 'block', marginTop: 4 }}>
                          <FloraTag tone="positive">Confirmada</FloraTag>
                        </span>
                      </td>
                      <td>{entry.justification ?? '—'}</td>
                      <td>
                        <span className="btn-row">
                          <FloraButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setDetailSkuId(sku.id)}
                          >
                            Ver SKU
                          </FloraButton>
                          <FloraButton
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => revokeAction(entry.skuId)}
                          >
                            Desfazer
                          </FloraButton>
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <SkuDetailModal
        skuId={detailSkuId}
        onClose={() => setDetailSkuId(null)}
        onOpenSku={setDetailSkuId}
      />
    </div>
  )
}
