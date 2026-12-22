import { useMemo } from 'react'
import { FloraCard } from '../../components/dsgb/FloraCard'
import { FloraSectionHead } from '../../components/dsgb/FloraSectionHead'
import { FloraTag } from '../../components/dsgb/FloraTag'
import { FloraTypography } from '../../components/dsgb/FloraTypography'
import { PortfolioProjectionCharts } from '../../components/PortfolioProjectionCharts'
import { HealthBadge } from '../../components/Badges'
import { FilterBar } from '../../components/FilterBar'
import { SkuThumb } from '../../components/SkuThumb'
import { RecorteEmpty } from '../../components/RecorteEmpty'
import { useCycle } from '../../context/CycleContext'
import { usePortfolioFilters } from '../../context/FilterContext'
import { skus } from '../../data/mock'

const nf = (n: number) => n.toLocaleString('pt-BR')
const formatMm = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MM`
const formatMm2 = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MM`

export function MpfProjectionPage() {
  const {
    validationEffectiveAction,
    getCategoryState,
    getDecision,
    briefingOpenedAt,
    isInBriefingOpening,
  } = useCycle()
  const { filteredSkus, filters, hasActiveFilters } = usePortfolioFilters()
  const scale = skus.length > 0 ? filteredSkus.length / skus.length : 1
  const scopeLabel = !hasActiveFilters
    ? '19 categorias'
    : filters.category.length > 0
      ? filters.category.join(', ')
      : 'Recorte filtrado'

  const stats = useMemo(() => {
    const totalGmv = filteredSkus.reduce((a, s) => a + s.gmv, 0)
    const outSkus = filteredSkus
      .filter((s) => validationEffectiveAction(s) === 'Desativar')
      .sort((a, b) => b.gmv - a.gmv)
    const outGmv = outSkus.reduce((a, s) => a + s.gmv, 0)
    const outMargin =
      outGmv > 0 ? outSkus.reduce((a, s) => a + s.gmv * s.margin, 0) / outGmv : 0
    const keepGmv = totalGmv - outGmv
    const launchesMm = 18.4 * scale
    const projected = keepGmv + launchesMm

    const skus2025 = Math.round(2621 * scale)
    const skus2029 = Math.round(2044 * scale)
    const deltaSkusPct =
      skus2025 > 0 ? Math.round(((skus2029 - skus2025) / skus2025) * 100) : 0

    return {
      totalGmv,
      outCount: outSkus.length,
      remainingSkus: filteredSkus.length - outSkus.length,
      outGmv,
      outMargin,
      outSkus,
      keepGmv,
      launchesMm,
      projected,
      deltaGmv: projected - totalGmv,
      skus2025,
      skus2029,
      deltaSkusPct,
    }
  }, [validationEffectiveAction, filteredSkus, scale])

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page">
        <RecorteEmpty />
      </div>
    )
  }

  function stageOf(skuId: string, category: string) {
    const state = getCategoryState(category)
    const sku = stats.outSkus.find((s) => s.id === skuId)
    const d = sku ? getDecision(sku) : null
    if (briefingOpenedAt[skuId]) return { label: 'Briefing aberto', tone: 'positive' as const }
    if (sku && isInBriefingOpening(sku)) {
      return { label: 'Em abertura de briefing', tone: 'info' as const }
    }
    if (state.reviewStatus === 'sent') return { label: 'Em validação', tone: 'warning' as const }
    if (d && d.portfolioStatus !== 'pending') return { label: 'Em revisão', tone: 'info' as const }
    return { label: 'Recomendação do modelo', tone: 'neutral' as const }
  }

  return (
    <div className="page dx-page">
      <div>
        <FloraTypography variant="heading" as="h2">
          Projeção do portfólio futuro
        </FloraTypography>
        <FloraTypography variant="caption" as="p">
          Leitura consolidada de SKUs e GMV para apoiar Portfólio e Categorias antes da decisão.
        </FloraTypography>
      </div>

      <div className="proj-filter-bar">
        <FilterBar />
      </div>

      <section className="gport-kpi-grid gport-kpi-grid--4" aria-label="Resumo da projeção">
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">SKUs ativos hoje → Meta 2029</p>
          <p className="gport-kpi-value">
            {nf(stats.skus2025)} → {nf(stats.skus2029)}
          </p>
          <p className="gport-kpi-hint">
            {stats.deltaSkusPct}% no recorte · {nf(stats.remainingSkus)} SKUs permanecem após as
            saídas planejadas
          </p>
        </article>

        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">Desativações planejadas no ciclo</p>
          <p className="gport-kpi-value">{nf(stats.outCount)} SKUs</p>
          <p className="gport-kpi-hint">
            Margem média das saídas: {stats.outMargin.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
          </p>
        </article>

        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">GMV em risco (saídas)</p>
          <p className="gport-kpi-value">−{formatMm(stats.outGmv)}</p>
          <p className="gport-kpi-hint">GMV ativo hoje: {formatMm(stats.totalGmv)}</p>
        </article>

        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">GMV projetado</p>
          <p className="gport-kpi-value">{formatMm(stats.projected)}</p>
          <p className="gport-kpi-hint">
            {stats.deltaGmv >= 0 ? '+' : '−'}
            {formatMm(Math.abs(stats.deltaGmv))} vs. hoje (−{formatMm(stats.outGmv)} de saídas +{' '}
            {formatMm(stats.launchesMm)} de lançamentos estimados)
          </p>
        </article>
      </section>

      <PortfolioProjectionCharts scale={scale} scopeLabel={scopeLabel} />

      <FloraCard className="stack-sm">
        <FloraSectionHead
          as="h3"
          title="SKUs sinalizados para desativação"
          description="Ação final Desativar no recorte atual, com a etapa em que cada categoria está."
        />

        <p className="flora-table-meta" style={{ margin: 0 }}>
          <strong>
            Total de {String(stats.outSkus.length).padStart(2, '0')}{' '}
            {stats.outSkus.length === 1 ? 'linha' : 'linhas'}
          </strong>
        </p>

        {stats.outSkus.length === 0 ? (
          <p className="muted">
            Nenhum SKU marcado como Desativar neste recorte. Defina as ações em Revisão ou Validação.
          </p>
        ) : (
          <div className="flora-table-wrap flora-table-wrap--sticky">
            <table className="flora-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Categoria</th>
                  <th>Saúde</th>
                  <th className="col-num">GMV</th>
                  <th className="col-num">Margem</th>
                  <th>Etapa</th>
                </tr>
              </thead>
              <tbody>
                {stats.outSkus.map((sku) => {
                  const stage = stageOf(sku.id, sku.category)
                  return (
                    <tr key={sku.id}>
                      <td>
                        <div className="sim-sku-cell">
                          <SkuThumb sku={sku} size={34} />
                          <div className="sim-sku-main">
                            <strong>{sku.name}</strong>
                            <span className="muted tiny">
                              {sku.sku} · {sku.brand}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>{sku.category}</td>
                      <td>
                        <HealthBadge value={sku.healthClass} />
                      </td>
                      <td className="col-num">{formatMm2(sku.gmv)}</td>
                      <td className="col-num">
                        {sku.margin.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
                      </td>
                      <td>
                        <FloraTag tone={stage.tone}>{stage.label}</FloraTag>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </FloraCard>
    </div>
  )
}
