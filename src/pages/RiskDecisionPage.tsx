import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FloraAlert } from '../components/dsgb/FloraAlert'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { FloraSelect } from '../components/dsgb/FloraSelect'
import { FloraTabs } from '../components/dsgb/FloraTabs'
import { FloraTag } from '../components/dsgb/FloraTag'
import { usePortfolioFilters } from '../context/FilterContext'
import { useConfirmedActions } from '../context/ConfirmedActionsContext'
import { ActionExplainability } from '../components/ActionExplainability'
import { RecorteEmpty } from '../components/RecorteEmpty'
import { HealthBadge, ActionBadge } from '../components/Badges'
import { SkuThumb } from '../components/SkuThumb'
import { SkuDetailModal } from '../components/SkuDetailModal'
import { exceptionsForSku, shouldKeepDespiteScore } from '../data/exceptions'
import type { PortfolioLabel, RecommendedAction, Sku } from '../data/mock'

type PyramidBand = 'Ouro' | 'Prata' | 'Subperformante' | 'Sem Dados'
type ListMode = 'trabalho' | 'oportunidades'
type LocState = { skuIds?: string[]; selectedId?: string; listMode?: ListMode | 'riscos' | 'fila' }

function bandOf(label: PortfolioLabel): PyramidBand {
  if (label.startsWith('Ouro')) return 'Ouro'
  if (label.startsWith('Prata')) return 'Prata'
  if (label.startsWith('Subperformante')) return 'Subperformante'
  return 'Sem Dados'
}

function formatMm(v: number) {
  return `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MM`
}

export function RiskDecisionPage() {
  const location = useLocation()
  const locState = (location.state ?? {}) as LocState
  const { filteredSkus } = usePortfolioFilters()
  const { getConfirmed, isConfirmed, confirmed } = useConfirmedActions()
  const [bandFilter, setBandFilter] = useState<PyramidBand | 'Todas'>('Todas')
  const [listMode, setListMode] = useState<ListMode>('trabalho')
  const [selectedId, setSelectedId] = useState<string | null>(locState.selectedId ?? null)
  const [focusIds, setFocusIds] = useState<string[] | null>(locState.skuIds ?? null)
  const [chosenAction, setChosenAction] = useState<RecommendedAction>('Manter e acelerar')
  const [detailSkuId, setDetailSkuId] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState('Todas')
  const [showAll, setShowAll] = useState(false)

  /** Recorte grupo 1 vem só da casca — sem remontar categoria aqui. */
  const pyramidBase = filteredSkus

  useEffect(() => {
    const next = (location.state ?? {}) as LocState
    if (next.skuIds?.length) setFocusIds(next.skuIds)
    if (next.selectedId) setSelectedId(next.selectedId)
    if (next.listMode === 'oportunidades') setListMode('oportunidades')
    else if (next.listMode) setListMode('trabalho')
  }, [location.state])

  const categories = useMemo(
    () => [...new Set(pyramidBase.map((s) => s.category))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [pyramidBase],
  )

  /** Base da pirâmide: recorte da casca + categoria escolhida aqui. */
  const categoryBase = useMemo(
    () =>
      categoryFilter === 'Todas'
        ? pyramidBase
        : pyramidBase.filter((s) => s.category === categoryFilter),
    [pyramidBase, categoryFilter],
  )

  const scoped = useMemo(() => {
    if (bandFilter === 'Todas') return categoryBase
    return categoryBase.filter((s) => bandOf(s.label) === bandFilter)
  }, [categoryBase, bandFilter])

  const pyramid = (['Ouro', 'Prata', 'Subperformante', 'Sem Dados'] as PyramidBand[]).map(
    (band) => {
      const skus = categoryBase.filter((s) => bandOf(s.label) === band)
      return {
        band,
        count: skus.length,
        gmv: skus.reduce((a, s) => a + s.gmv, 0),
        withException: skus.filter(shouldKeepDespiteScore).length,
      }
    },
  )

  const opportunities = useMemo(
    () =>
      scoped
        .filter(
          (s) =>
            (s.healthClass === 'Exponencial' || s.healthClass === 'Consolidada') &&
            (s.recommendedAction === 'Manter e acelerar' ||
              s.recommendedAction === 'Expandir distribuição' ||
              s.hasBriefing),
        )
        .sort((a, b) => b.gmv - a.gmv),
    [scoped],
  )

  const queue = useMemo(
    () =>
      scoped
        .filter(
          (s) =>
            s.healthClass === 'Subperformante' ||
            s.healthClass === 'Crítico' ||
            s.recommendedAction === 'Sinalizar desativação' ||
            shouldKeepDespiteScore(s),
        )
        .sort((a, b) => a.healthScore - b.healthScore),
    [scoped],
  )

  const listSkus: Sku[] = listMode === 'oportunidades' ? opportunities : queue

  const visibleSkus = useMemo(() => {
    let list = listSkus
    if (focusIds?.length) {
      const set = new Set(focusIds)
      list = list.filter((s) => set.has(s.id))
    }
    return [...list].sort((a, b) => a.healthScore - b.healthScore)
  }, [listSkus, focusIds])

  useEffect(() => {
    setShowAll(false)
  }, [listMode, bandFilter, categoryFilter, focusIds])

  useEffect(() => {
    if (categoryFilter !== 'Todas' && !categories.includes(categoryFilter)) {
      setCategoryFilter('Todas')
    }
  }, [categories, categoryFilter])

  const selected = selectedId ? listSkus.find((s) => s.id === selectedId) ?? getSkuFallback(selectedId, filteredSkus) : null

  useEffect(() => {
    if (!selected) return
    setChosenAction(getConfirmed(selected.id)?.action ?? selected.recommendedAction)
  }, [selected?.id, selected?.recommendedAction, getConfirmed])

  useEffect(() => {
    if (selectedId && !listSkus.some((s) => s.id === selectedId)) {
      // keep selection if still in filtered universe
      if (!filteredSkus.some((s) => s.id === selectedId)) setSelectedId(null)
    }
  }, [listSkus, selectedId, filteredSkus])

  const niches = useMemo(() => {
    const map = new Map<string, Sku[]>()
    for (const s of pyramidBase) {
      const key = `${s.brand} · ${s.peerGroup || s.strategicRole}`
      const arr = map.get(key) ?? []
      arr.push(s)
      map.set(key, arr)
    }
    return [...map.entries()]
      .map(([key, skus]) => {
        const gmv = skus.reduce((a, s) => a + s.gmv, 0)
        return {
          key,
          count: skus.length,
          gmv,
          margin: gmv > 0 ? skus.reduce((a, s) => a + s.gmv * s.margin, 0) / gmv : 0,
          weak: skus.filter((s) => s.healthClass === 'Subperformante' || s.healthClass === 'Crítico')
            .length,
        }
      })
      .sort((a, b) => b.gmv - a.gmv)
      .slice(0, 8)
  }, [pyramidBase])

  const exceptions = selected ? exceptionsForSku(selected) : []
  const shownSkus = showAll ? visibleSkus : visibleSkus.slice(0, 12)

  const filtersActive = bandFilter !== 'Todas' || categoryFilter !== 'Todas'

  const confirmedInList = listSkus.filter((s) => isConfirmed(s.id)).length
  const exitsReady = confirmed.filter((c) => c.action === 'Sinalizar desativação').length

  const pyramidVisible = pyramid.filter((p) => p.band !== 'Sem Dados' || p.count > 0)
  const pyramidTotalGmv = pyramidVisible.reduce((a, p) => a + p.gmv, 0)
  const pyramidMaxGmv = Math.max(...pyramidVisible.map((p) => p.gmv), 0)

  /** Faixa mais clara no centro da barra, proporcional ao GMV da faixa. */
  function pyramidFillWidth(gmv: number, count: number) {
    if (count <= 0) return 0
    if (!pyramidMaxGmv) return 40
    return Math.max(40, Math.round((gmv / pyramidMaxGmv) * 100))
  }

  function pyramidShare(gmv: number) {
    if (!pyramidTotalGmv) return '0,0'
    return ((gmv / pyramidTotalGmv) * 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })
  }

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page">
        <RecorteEmpty />
      </div>
    )
  }

  return (
    <div className="page dx-page">
      <section className="gport-card pyramid-section pyramid-section--compact">
        <div className="pyramid-toolbar">
          <div className="pyramid-filters" role="group" aria-label="Filtro da pirâmide">
            {(['Todas', 'Ouro', 'Prata', 'Subperformante'] as const).map((b) => (
              <FloraButton
                key={b}
                size="sm"
                variant={bandFilter === b ? 'primary' : 'secondary'}
                aria-pressed={bandFilter === b}
                onClick={() => setBandFilter(b)}
              >
                {b === 'Todas' ? 'Todos' : b}
              </FloraButton>
            ))}
          </div>
          <FloraSelect
            id="pyramid-category"
            className="pyramid-category"
            label="Categoria"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { value: 'Todas', label: 'Todas as categorias' },
              ...categories.map((category) => ({ value: category, label: category })),
            ]}
          />
          {focusIds?.length ? (
            <FloraButton size="sm" variant="secondary" onClick={() => setFocusIds(null)}>
              Foco: {focusIds.length} SKUs · limpar
            </FloraButton>
          ) : null}
        </div>

        <div className="pyramid pyramid--compact" role="group" aria-label="Distribuição por faixa · GMV">
          {pyramidVisible.map((p) => {
            const selectedBand = bandFilter === p.band
            const dimmed = bandFilter !== 'Todas' && !selectedBand
            return (
              <div
                key={p.band}
                className={`pyramid-row${selectedBand ? ' is-selected' : ''}${dimmed ? ' is-dimmed' : ''}`}
              >
                <button
                  type="button"
                  className={`pyramid-tier tier-${p.band.toLowerCase().replace(/\s/g, '-')}`}
                  aria-pressed={selectedBand}
                  title={`${p.band}: ${formatMm(p.gmv)} · ${p.count} SKUs`}
                  onClick={() => setBandFilter(selectedBand ? 'Todas' : p.band)}
                >
                  <span
                    className="pyramid-fill"
                    style={{ width: `${pyramidFillWidth(p.gmv, p.count)}%` }}
                    aria-hidden
                  />
                  <span className="pyramid-label">
                    <strong>{p.band}</strong> · {p.count} SKUs · {formatMm(p.gmv)} (
                    {pyramidShare(p.gmv)}% GMV)
                    {p.withException > 0 ? ` · ${p.withException} com exceção` : ''}
                  </span>
                </button>
                {selectedBand ? (
                  <>
                    <FloraTag tone="info">✓ Selecionado</FloraTag>
                    <FloraButton size="sm" variant="ghost" onClick={() => setBandFilter('Todas')}>
                      Limpar filtro
                    </FloraButton>
                  </>
                ) : null}
              </div>
            )
          })}
        </div>
      </section>

      <section className="risk-decision-layout">
        <div className="gport-card risk-decision-list stack-md">
          <FloraSectionHead
            as="h3"
            title="Lista de trabalho"
            description={`${confirmedInList} de ${listSkus.length} já confirmados nesta lista`}
            actions={
              exitsReady > 0 ? (
                <FloraButtonLink variant="secondary" size="sm" to="/mpf/consenso">
                  Seguir para o consenso ({exitsReady})
                </FloraButtonLink>
              ) : null
            }
          />

          <FloraTabs
            label="Lista de trabalho"
            value={listMode}
            onChange={(id) => setListMode(id as ListMode)}
            items={[
              {
                id: 'trabalho',
                label: 'A decidir',
                count: queue.length,
                hint: 'Saúde fraca, desativação sugerida ou exceção à vista',
              },
              {
                id: 'oportunidades',
                label: 'Oportunidades',
                count: opportunities.length,
                hint: 'Saúde forte com aceleração, expansão ou briefing',
              },
            ]}
          />

          <p className="flora-table-meta">
            <span>
              Exibindo <strong>{shownSkus.length}</strong> de {visibleSkus.length} SKUs
            </span>
          </p>

          <ul className="sku-mini-list decision-list">
            {shownSkus.map((s) => {
              const active = selectedId === s.id
              const confirmed = isConfirmed(s.id)
              const hasException = shouldKeepDespiteScore(s)
              return (
                <li key={s.id} className={active ? 'is-selected' : undefined}>
                  <div className="decision-row">
                    <button
                      type="button"
                      className="decision-sku-btn"
                      onClick={() => setSelectedId(s.id)}
                    >
                      <SkuThumb sku={s} size={40} />
                      <div className="decision-sku-meta">
                        <strong>
                          {s.name}
                          {confirmed ? ' · ✓' : ''}
                        </strong>
                        <div className="badge-row compact">
                          <HealthBadge value={s.healthClass} />
                          {hasException ? (
                            <FloraTag tone="warning">Exceção</FloraTag>
                          ) : (
                            <ActionBadge
                              value={getConfirmed(s.id)?.action ?? s.recommendedAction}
                            />
                          )}
                        </div>
                      </div>
                    </button>
                  </div>
                </li>
              )
            })}
            {visibleSkus.length === 0 && (
              <li className="muted decision-list-empty">
                Nada a decidir nesta lista.
                {filtersActive || focusIds?.length
                  ? ' Ajuste ou limpe os filtros da pirâmide.'
                  : ' Volte ao diagnóstico ou ajuste o recorte na barra acima.'}
              </li>
            )}
          </ul>
          {visibleSkus.length > shownSkus.length && (
            <FloraButton size="sm" variant="secondary" onClick={() => setShowAll(true)}>
              Mostrar os {visibleSkus.length - shownSkus.length} restantes
            </FloraButton>
          )}
        </div>

        <aside className="gport-card risk-decision-detail">
          {!selected && (
            <div className="empty-decision">
              <h3>Por que esta ação</h3>
              <p className="muted">
                Escolha um SKU à esquerda para ver o porquê e confirmar.
              </p>
            </div>
          )}

          {selected && (
            <div className="stack-md sticky-decision">
              <header className="sku-inline-head">
                <SkuThumb sku={selected} size={64} />
                <div>
                  <p className="sku-inline-code">SKU {selected.sku}</p>
                  <h3>{selected.name}</h3>
                  <p className="muted tiny">
                    {selected.parentBrand} · {selected.brand}
                  </p>
                  <FloraButton
                    size="sm"
                    variant="secondary"
                    className="sku-inline-open"
                    onClick={() => setDetailSkuId(selected.id)}
                  >
                    Abrir ficha completa
                  </FloraButton>
                </div>
                <div className="score-orb compact">
                  <span className="muted tiny">Score</span>
                  <strong>{selected.healthScore}</strong>
                </div>
              </header>

              {getConfirmed(selected.id) ? (
                <FloraAlert tone="positive" title={`Ação confirmada: ${getConfirmed(selected.id)?.action}`}>
                  Você pode revisar em Ações confirmadas.
                </FloraAlert>
              ) : (
                <FloraAlert tone="info" title={`Recomendação do modelo: ${selected.recommendedAction}`}>
                  Ponto de partida — confirme ou ajuste abaixo.
                </FloraAlert>
              )}

              <ActionExplainability
                sku={selected}
                chosenAction={chosenAction}
                onChangeAction={setChosenAction}
              />

              {exceptions.length > 0 && (
                <section className="panel exception-panel">
                  <div className="panel-head">
                    <h3>Exceções ao lado do score</h3>
                    <FloraTag tone="warning">Override possível</FloraTag>
                  </div>
                  <ul className="exception-grid">
                    {exceptions.map((e) => (
                      <li key={e.rule}>
                        <div>
                          <strong>{e.rule}</strong>
                          <span
                            className={`risk ${e.strength === 'Forte' ? 'risk-alto' : 'risk-medio'}`}
                          >
                            {e.strength}
                          </span>
                        </div>
                        <p className="muted tiny">{e.hint}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </aside>
      </section>

      <section className="gport-card" aria-labelledby="niches-title">
        <FloraSectionHead as="h3" title="Marcas e nichos deste recorte" />
        <p className="flora-table-meta">
          <span>Total de {niches.length} linhas</span>
        </p>
        <div className="flora-table-wrap">
          <table className="flora-table">
            <thead>
              <tr>
                <th>Marca · peer / papel</th>
                <th className="col-num">SKUs</th>
                <th className="col-num">GMV</th>
                <th className="col-num">Margem</th>
                <th className="col-num">Fracos</th>
              </tr>
            </thead>
            <tbody>
              {niches.map((n) => (
                <tr key={n.key}>
                  <td>{n.key}</td>
                  <td className="col-num">{n.count}</td>
                  <td className="col-num">{formatMm(n.gmv)}</td>
                  <td className="col-num">{n.margin.toFixed(0)}%</td>
                  <td className="col-num">
                    <FloraTag tone={n.weak > 0 ? 'negative' : 'positive'}>{n.weak}</FloraTag>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <SkuDetailModal
        skuId={detailSkuId}
        onClose={() => setDetailSkuId(null)}
        onOpenSku={setDetailSkuId}
      />
    </div>
  )
}

function getSkuFallback(id: string, list: Sku[]) {
  return list.find((s) => s.id === id) ?? null
}