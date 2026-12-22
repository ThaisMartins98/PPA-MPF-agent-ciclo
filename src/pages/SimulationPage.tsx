import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FloraAlert } from '../components/dsgb/FloraAlert'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraCheckbox } from '../components/dsgb/FloraCheckbox'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { FloraTag } from '../components/dsgb/FloraTag'
import { getSku, type Sku } from '../data/mock'
import { usePortfolioFilters } from '../context/FilterContext'
import { useConfirmedActions } from '../context/ConfirmedActionsContext'
import {
  aggregateImpacts,
  aggregatePromo,
  simulateExitScenarios,
  type ExitScenarioId,
  type PromoDiscount,
} from '../data/deactivationImpact'
import { SkuThumb } from '../components/SkuThumb'
import {
  HealthBadge,
  LifecycleBadge,
  StrategicRoleBadge,
  ActionBadge,
} from '../components/Badges'
import { RecorteEmpty } from '../components/RecorteEmpty'

type LocState = { skuIds?: string[] }

function formatMm(n: number) {
  return `R$ ${n.toFixed(2)} MM`
}

export function SimulationPage() {
  const location = useLocation()
  const state = (location.state ?? {}) as LocState
  const { filteredSkus } = usePortfolioFilters()
  const { confirmed } = useConfirmedActions()

  const seedIds = useMemo(() => {
    if (state.skuIds?.length) return state.skuIds
    if (confirmed.length) return confirmed.map((c) => c.skuId)
    return filteredSkus
      .filter((s) =>
        ['Sinalizar desativação', 'Pausar produção', 'Revisar timing de estoque'].includes(
          s.recommendedAction,
        ),
      )
      .slice(0, 8)
      .map((s) => s.id)
  }, [state.skuIds, confirmed, filteredSkus])

  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(seedIds))
  const [scenarioId, setScenarioId] = useState<ExitScenarioId | null>(null)
  /** MVP: promo/desconto é nice-to-have — impacto só sem promoção. */
  const promoPct: PromoDiscount = 0

  useEffect(() => {
    if (state.skuIds?.length) setSelectedIds(new Set(state.skuIds))
  }, [state.skuIds])

  const pool = useMemo(() => {
    const map = new Map<string, Sku>()
    for (const s of filteredSkus) map.set(s.id, s)
    for (const id of seedIds) {
      const s = getSku(id)
      if (s) map.set(s.id, s)
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [filteredSkus, seedIds])

  const selectedSkus = pool.filter((s) => selectedIds.has(s.id))
  const { rows, totals } = useMemo(() => aggregateImpacts(selectedSkus), [selectedSkus])
  const active = useMemo(() => aggregatePromo(selectedSkus, promoPct), [selectedSkus, promoPct])
  const promoBySku = useMemo(
    () => new Map(active.rows.map((r) => [r.skuId, r])),
    [active],
  )
  const poolPromo = useMemo(
    () => new Map(aggregatePromo(pool.slice(0, 40), promoPct).rows.map((r) => [r.skuId, r])),
    [pool, promoPct],
  )

  function toggle(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectExitRecos() {
    setSelectedIds(
      new Set(
        pool
          .filter((s) =>
            ['Sinalizar desativação', 'Pausar produção', 'Revisar timing de estoque'].includes(
              s.recommendedAction,
            ),
          )
          .map((s) => s.id),
      ),
    )
  }

  const scenarioSim = useMemo(() => simulateExitScenarios(selectedSkus), [selectedSkus])
  const activeScenario =
    scenarioSim.rows.find((r) => r.id === scenarioId) ?? scenarioSim.best

  const basketRows = pool.slice(0, 40)
  const allShownOn = basketRows.length > 0 && basketRows.every((s) => selectedIds.has(s.id))

  function toggleAllShown() {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allShownOn) basketRows.forEach((s) => next.delete(s.id))
      else basketRows.forEach((s) => next.add(s.id))
      return next
    })
  }

  const earliestExit = active.totals.earliestExit
  const t = active.totals

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page page-wide">
        <RecorteEmpty />
      </div>
    )
  }

  return (
    <div className="page dx-page page-wide">
      <section className="gport-kpi-grid gport-kpi-grid--4" aria-label="Totais da simulação">
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">SKUs na simulação</p>
          <p className="gport-kpi-value">{totals.count}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">GMV em risco</p>
          <p className="gport-kpi-value">{formatMm(totals.gmvAtRiskMm)}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">
            Perdas · descarte PA + insumo
            <span
              className="gport-kpi-tip"
              tabIndex={0}
              aria-label={`PA ${formatMm(t.discardPaMm)} · insumo ${formatMm(t.discardInputMm)}`}
            >
              ?
              <span className="gport-kpi-tip-pop" role="tooltip">
                PA {formatMm(t.discardPaMm)} · insumo {formatMm(t.discardInputMm)}
              </span>
            </span>
          </p>
          <p className="gport-kpi-value">{formatMm(t.discardTotalMm)}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">
            Margem queimada (run-out)
            <span
              className="gport-kpi-tip"
              tabIndex={0}
              aria-label="Estimativa sem promoção (MVP)"
            >
              ?
              <span className="gport-kpi-tip-pop" role="tooltip">
                Estimativa sem promoção — cenários de desconto ficam fora do MVP H1’27.
              </span>
            </span>
          </p>
          <p className="gport-kpi-value">{formatMm(t.marginBurnMm)}</p>
        </article>
      </section>

      <section className="gport-card sim-summary">
        <FloraSectionHead
          as="h3"
          title="Leitura do impacto"
          description={`Alcance médio de estoque ${t.avgStockReachDays}d${
            earliestExit ? ` · primeira saída sugerida ${earliestExit}` : ''
          } · sem promoção (MVP)`}
        />
        {totals.count === 0 ? (
          <FloraAlert tone="info" title="Nenhum SKU selecionado">
            Escolha no basket abaixo ou volte à <Link to="/riscos">Sinalização do SKU</Link>.
          </FloraAlert>
        ) : (
          <p>
            Ao confirmar a saída destes {totals.count} SKUs sem promoção no run-out, o protótipo
            estima <strong>{formatMm(totals.gmvAtRiskMm)}</strong> de GMV em risco,{' '}
            <strong>{formatMm(t.discardTotalMm)}</strong> em perdas (PA + insumos) e{' '}
            <strong>{formatMm(t.marginBurnMm)}</strong> de margem no esgotamento. Harmonize o
            phase-out a partir da data mais cedo sugerida
            {earliestExit ? ` (${earliestExit})` : ''}.
          </p>
        )}
      </section>

      <section className="gport-card" aria-label="Simulador de cenários fixos">
        <FloraSectionHead
          as="h3"
          title="Simulador de cenários fixos (na jornada)"
          description={`Pergunta-guia: o que produzir ou comprar no phase-out?${
            scenarioSim.firstExit ? ` · 1ª saída sugerida ${scenarioSim.firstExit}` : ''
          }`}
        />
        {totals.count === 0 || !activeScenario ? (
          <FloraAlert tone="info" title="Nenhum SKU selecionado">
            Inclua SKUs no basket abaixo para comparar os cenários C0 a C4.
          </FloraAlert>
        ) : (
          <>
            <div className="sim-scenario-cards" role="group" aria-label="Cenário de phase-out">
              {scenarioSim.rows.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`sim-scenario-card${r.id === activeScenario.id ? ' is-active' : ''}`}
                  aria-pressed={r.id === activeScenario.id}
                  onClick={() => setScenarioId(r.id)}
                >
                  <span className="sim-scenario-id">{r.id}</span>
                  <strong>{r.name}</strong>
                  <span className="muted tiny">{r.hint}</span>
                </button>
              ))}
            </div>

            <FloraAlert
              tone="info"
              title={`Cenário ${activeScenario.id} · ${activeScenario.name}`}
            >
              Para {totals.count} SKU(s), o protótipo estima{' '}
              <strong>{activeScenario.volume.toLocaleString('pt-BR')}</strong> de volume a produzir,{' '}
              <strong>{formatMm(activeScenario.sobraPaMm)}</strong> de sobra de PA,{' '}
              <strong>{formatMm(activeScenario.rupturaMm)}</strong> de ruptura e{' '}
              <strong>{formatMm(activeScenario.compraInsumosMm)}</strong> de compra de insumos —
              perda operacional aproximada{' '}
              <strong>{formatMm(activeScenario.perdaOperacionalMm)}</strong>. Use a comparação
              abaixo antes de confirmar a desativação.
            </FloraAlert>

            <div className="flora-table-wrap">
              <table className="flora-table sim-scenario-table">
                <thead>
                  <tr>
                    <th>Cenário</th>
                    <th className="col-num">Volume a produzir</th>
                    <th className="col-num">Sobra PA</th>
                    <th className="col-num">Ruptura</th>
                    <th className="col-num">Compra insumos</th>
                    <th className="col-num">Perda operacional</th>
                    <th>1ª saída</th>
                  </tr>
                </thead>
                <tbody>
                  {scenarioSim.rows.map((r) => (
                    <tr
                      key={r.id}
                      className={r.id === activeScenario.id ? 'is-selected' : undefined}
                      onClick={() => setScenarioId(r.id)}
                    >
                      <td>
                        <strong>
                          {r.id} · {r.name}
                        </strong>
                        <span className="muted tiny" style={{ display: 'block' }}>
                          {r.hint}
                        </span>
                      </td>
                      <td className="col-num">{r.volume.toLocaleString('pt-BR')}</td>
                      <td className="col-num">{formatMm(r.sobraPaMm)}</td>
                      <td className="col-num">{formatMm(r.rupturaMm)}</td>
                      <td className="col-num">{formatMm(r.compraInsumosMm)}</td>
                      <td className="col-num">
                        <strong>{formatMm(r.perdaOperacionalMm)}</strong>
                        {r.id === scenarioSim.best?.id ? (
                          <span style={{ display: 'block', marginTop: 4 }}>
                            <FloraTag tone="positive">Menor perda</FloraTag>
                          </span>
                        ) : null}
                      </td>
                      <td>{r.firstExit ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted tiny" style={{ marginTop: '0.65rem' }}>
              Estimativa do protótipo (mock), calculada sobre os SKUs do basket — não vem do MPP.
            </p>
          </>
        )}
      </section>

      <section className="grid-2 sim-layout">
        <article className="gport-card">
          <FloraSectionHead as="h3" title="Basket de simulação" />
          <div className="flora-toolbar">
            <span className="flora-toolbar-count">
              Exibindo <strong>{basketRows.length}</strong> de {pool.length} SKUs ·{' '}
              <strong>{selectedIds.size}</strong> selecionados
            </span>
            <FloraButton type="button" variant="secondary" size="sm" onClick={selectExitRecos}>
              Candidatos a sair
            </FloraButton>
            <FloraButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setSelectedIds(new Set())}
            >
              Limpar
            </FloraButton>
          </div>
          <div className="flora-table-wrap">
            <table className="flora-table">
              <thead>
                <tr>
                  <th className="col-check">
                    <FloraCheckbox
                      aria-label="Selecionar todos os SKUs exibidos"
                      checked={allShownOn}
                      onChange={toggleAllShown}
                    />
                  </th>
                  <th>SKU</th>
                  <th>Ação sugerida</th>
                  <th>Saída</th>
                  <th className="col-num">Perdas</th>
                </tr>
              </thead>
              <tbody>
                {basketRows.map((sku) => {
                  const on = selectedIds.has(sku.id)
                  const impact = poolPromo.get(sku.id)
                  return (
                    <tr key={sku.id} className={on ? 'is-selected' : undefined}>
                      <td className="col-check">
                        <FloraCheckbox
                          aria-label={`Incluir ${sku.name} na simulação`}
                          checked={on}
                          onChange={() => toggle(sku.id)}
                        />
                      </td>
                      <td>
                        <span className="sim-sku-cell">
                          <SkuThumb sku={sku} size={40} />
                          <span className="sim-sku-main">
                            <strong>{sku.name}</strong>
                            <span className="muted tiny">
                              {sku.category} · {sku.strategicRole} · estoque {sku.stockIndustryDays}d
                            </span>
                          </span>
                        </span>
                      </td>
                      <td>
                        <span className="badge-row">
                          <ActionBadge value={sku.recommendedAction} />
                          <LifecycleBadge sku={sku} />
                        </span>
                      </td>
                      <td>{impact?.exitDate ?? '—'}</td>
                      <td className="col-num">
                        {impact ? formatMm(impact.discardTotalMm) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {pool.length > 40 && (
            <p className="muted tiny">Mostrando 40 de {pool.length} no recorte — use filtros globais.</p>
          )}
        </article>

        <article className="gport-card">
          <FloraSectionHead as="h3" title="Detalhe por SKU · sem promoção" />
          {selectedSkus.length === 0 ? (
            <FloraAlert tone="info" title="Nenhum SKU selecionado">
              Selecione SKUs no basket para ver trade-offs linha a linha.
            </FloraAlert>
          ) : (
            <div className="flora-table-wrap">
              <table className="flora-table sim-impact-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Papel</th>
                    <th className="col-num">GMV risco</th>
                    <th className="col-num">Perdas</th>
                    <th className="col-num">Margem</th>
                    <th className="col-num">Alcance</th>
                    <th>Saída sugerida</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const sku = selectedSkus.find((s) => s.id === r.skuId)!
                    const p = promoBySku.get(r.skuId)!
                    return (
                      <tr key={r.skuId}>
                        <td>
                          <Link to={`/sku/${sku.id}`} className="sku-link">
                            {sku.name}
                          </Link>
                          <div className="badge-row" style={{ marginTop: '0.25rem' }}>
                            <HealthBadge value={sku.healthClass} />
                          </div>
                        </td>
                        <td>
                          <StrategicRoleBadge value={sku.strategicRole} />
                        </td>
                        <td className="col-num">{formatMm(r.gmvAtRiskMm)}</td>
                        <td className="col-num">
                          {formatMm(p.discardTotalMm)}
                          <span className="muted tiny" style={{ display: 'block' }}>
                            PA {p.discardPaMm.toFixed(2)} · ins. {p.discardInputMm.toFixed(2)}
                          </span>
                        </td>
                        <td className="col-num">{formatMm(p.marginBurnMm)}</td>
                        <td className="col-num">{p.stockReachDays}d</td>
                        <td>
                          <strong>{p.exitDate}</strong>
                          <span className="muted tiny" style={{ display: 'block' }}>
                            ~{r.cyclesToExit} ciclos
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="muted tiny" style={{ marginTop: '0.65rem' }}>
            MVP: impacto sem cenários de desconto. Escopo da agenda — GMV, perdas, margem e
            alcance. Integração MPP fora do protótipo (decisão Lila/Ka).
          </p>
        </article>
      </section>
    </div>
  )
}
