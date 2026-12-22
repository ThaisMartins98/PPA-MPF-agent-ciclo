import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import { FloraCard } from '../components/dsgb/FloraCard'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { RecorteEmpty } from '../components/RecorteEmpty'
import { type AbcCurve, type PortfolioLabel } from '../data/mock'
import { usePortfolioFilters } from '../context/FilterContext'
import { ActionBadge, HealthBadge, LabelBadge, LifecycleBadge, StrategicRoleBadge, UniquenessBadge } from '../components/Badges'

const healthBands = [
  { key: 'Alto', classes: ['Exponencial', 'Consolidada'] as const, labelPrefix: 'Ouro' as const },
  { key: 'Médio', classes: ['Sensível'] as const, labelPrefix: 'Prata' as const },
  {
    key: 'Baixo',
    classes: ['Subperformante', 'Crítico'] as const,
    labelPrefix: 'Subperformante' as const,
  },
]

const abcCols: AbcCurve[] = ['C', 'B', 'A']

function toLabel(prefix: (typeof healthBands)[number]['labelPrefix'], abc: AbcCurve): PortfolioLabel {
  return `${prefix} ${abc}` as PortfolioLabel
}

function cellClass(label: PortfolioLabel) {
  return `matrix-cell matrix-fill-${label.replace(' ', '-')}`
}

function formatGmv(value: number) {
  if (value >= 1) return `R$ ${value.toFixed(1)} MM`
  if (value <= 0) return 'R$ 0'
  return `R$ ${(value * 1000).toFixed(0)} mil`
}

export function MapPage() {
  const { filteredSkus } = usePortfolioFilters()
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const total = filteredSkus.length || 1
  const totalGmv = filteredSkus.reduce((acc, s) => acc + s.gmv, 0)

  function cellSkus(band: (typeof healthBands)[number], abc: AbcCurve) {
    return filteredSkus.filter(
      (s) => band.classes.includes(s.healthClass as never) && s.abc === abc,
    )
  }

  const selected = useMemo(() => {
    if (!selectedKey) return null
    for (const band of healthBands) {
      for (const abc of abcCols) {
        const key = `${band.key}-${abc}`
        if (key === selectedKey) {
          return {
            key,
            band,
            abc,
            label: toLabel(band.labelPrefix, abc),
            items: cellSkus(band, abc),
          }
        }
      }
    }
    return null
  }, [selectedKey, filteredSkus])

  const tableSkus = selected ? selected.items : filteredSkus
  const tableTitle = selected
    ? `SKUs em ${selected.label}`
    : 'Leitura assistida da seleção'

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page">
        <RecorteEmpty />
      </div>
    )
  }

  return (
    <div className="page dx-page">
      <FloraCard className="concordance-panel">
        <FloraSectionHead
          as="h3"
          title="Matriz de Concordância · Portfólio Ativo"
          actions={
            <div className="panel-head-actions">
              <span className="muted">{filteredSkus.length} SKUs na seleção</span>
              <FloraButtonLink
                variant="primary"
                size="sm"
                to="/riscos"
                state={{ skuIds: tableSkus.map((s) => s.id) }}
              >
                Levar à Decisão
              </FloraButtonLink>
              <FloraButtonLink variant="ghost" size="sm" to="/">
                Voltar ao diagnóstico
              </FloraButtonLink>
            </div>
          }
        />

        <div className="concordance">
          <div className="concordance-y">
            <span>Score de saudabilidade</span>
          </div>

          <div className="matrix matrix-concordance">
            <div className="matrix-corner" />
            {abcCols.map((col) => (
              <div key={col} className="matrix-col-head">
                {col}
              </div>
            ))}
            <div className="matrix-col-head">Total</div>

            {healthBands.map((band) => {
              const rowItems = filteredSkus.filter((s) =>
                band.classes.includes(s.healthClass as never),
              )
              const rowGmv = rowItems.reduce((acc, s) => acc + s.gmv, 0)
              const rowShare = Math.round((rowItems.length / total) * 100)
              const gmvShare = totalGmv ? Math.round((rowGmv / totalGmv) * 100) : 0

              return (
                <Fragment key={band.key}>
                  <div className="matrix-row-head">
                    <strong>{band.key}</strong>
                    <span className="muted tiny">{band.labelPrefix}</span>
                  </div>
                  {abcCols.map((abc) => {
                    const items = cellSkus(band, abc)
                    const label = toLabel(band.labelPrefix, abc)
                    const gmv = items.reduce((acc, s) => acc + s.gmv, 0)
                    const share = Math.round((items.length / total) * 100)
                    const gmvPct = totalGmv ? Math.round((gmv / totalGmv) * 100) : 0
                    return (
                      <button
                        key={`${band.key}-${abc}`}
                        type="button"
                        className={`${cellClass(label)}${selectedKey === `${band.key}-${abc}` ? ' is-selected' : ''}`}
                        onClick={() =>
                          setSelectedKey((prev) =>
                            prev === `${band.key}-${abc}` ? null : `${band.key}-${abc}`,
                          )
                        }
                        aria-pressed={selectedKey === `${band.key}-${abc}`}
                        aria-label={`Ver SKUs de ${label}`}
                      >
                        <div className="matrix-bubble">
                          <strong>{label}</strong>
                          <span>
                            {items.length} SKUs · {share}%
                          </span>
                          <span>
                            {formatGmv(gmv)} · {gmvPct}%
                          </span>
                        </div>
                      </button>
                    )
                  })}
                  <div className="matrix-row-total">
                    <strong>{rowItems.length} SKUs</strong>
                    <span>{rowShare}%</span>
                    <span>
                      {formatGmv(rowGmv)} ({gmvShare}%)
                    </span>
                  </div>
                </Fragment>
              )
            })}
          </div>
        </div>

        <div className="concordance-x">
          <span>Curva ABC · GMV</span>
        </div>
        <p className="muted tiny concordance-note">
          Eixo horizontal: C → B → A. Clique no quadrante para listar os SKUs.
        </p>
      </FloraCard>

      <FloraCard>
        <FloraSectionHead
          as="h3"
          title={tableTitle}
          actions={
            <div className="panel-head-actions">
              {selected && <LabelBadge value={selected.label} />}
              <span className="muted">{tableSkus.length} SKUs</span>
              {selected && (
                <FloraButton type="button" variant="ghost" size="sm" onClick={() => setSelectedKey(null)}>
                  Ver todos
                </FloraButton>
              )}
            </div>
          }
        />
        {tableSkus.length === 0 ? (
          <p className="muted">
            {selected
              ? `Nenhum SKU em ${selected.label} para os filtros atuais.`
              : 'Ajuste os filtros para ver SKUs no mapa.'}
          </p>
        ) : (
          <div className="table-wrap dx-table-wrap">
            <table className="data-table dx-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Papel</th>
                  <th>Saúde</th>
                  <th>Ciclo de vida</th>
                  <th>Uniqueness</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                {tableSkus.map((sku) => (
                  <tr key={sku.id}>
                    <td>
                      <Link to={`/sku/${sku.id}`} className="sku-link">
                        {sku.name}
                      </Link>
                      <div className="muted tiny">
                        {sku.parentBrand} · {sku.brand} · {sku.category}
                      </div>
                    </td>
                    <td>
                      <StrategicRoleBadge value={sku.strategicRole} />
                    </td>
                    <td>
                      <HealthBadge value={sku.healthClass} />
                      <div className="muted tiny">{sku.healthScore} pts</div>
                    </td>
                    <td>
                      <LifecycleBadge sku={sku} />
                    </td>
                    <td>
                      <UniquenessBadge level={sku.uniquenessLevel} score={sku.uniqueness} />
                    </td>
                    <td>
                      <ActionBadge value={sku.recommendedAction} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </FloraCard>
    </div>
  )
}
