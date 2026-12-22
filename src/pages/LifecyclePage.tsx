import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import {
  type LifecycleStage,
  type Sku,
} from '../data/mock'
import { RecorteEmpty } from '../components/RecorteEmpty'
import { usePortfolioFilters } from '../context/FilterContext'
import {
  buildDeactivationImpact,
  buildLifecycleTimeline,
  CYCLES_PER_YEAR,
  LIFECYCLE_STAGE_FLOW,
  type LifecycleTimelinePoint,
  lifecycleCurvePosition,
  lifecycleCurveStages,
} from '../data/deactivationImpact'
import { SkuThumb } from '../components/SkuThumb'
import { LifecycleBadge, HealthBadge, StrategicRoleBadge } from '../components/Badges'

const stageOrder: LifecycleStage[] = [
  'Rampeamento',
  'Estável',
  'Amadurecimento',
  'Declínio previsto',
  'Declínio',
  'Post Mortem',
]

/** Curva clássica de adoção → declínio (path SVG viewBox 0 0 100 40). */
const CURVE_PATH =
  'M 2 32 C 12 30, 18 12, 28 10 C 38 8, 48 9, 55 14 C 62 20, 70 28, 78 32 C 86 35, 94 36, 98 37'

function shortStage(stage: LifecycleStage) {
  if (stage === 'Declínio previsto') return 'Decl. prev.'
  if (stage === 'Amadurecimento') return 'Amadurec.'
  if (stage === 'Post Mortem') return 'Post Mort.'
  if (stage === 'Rampeamento') return 'Rampeam.'
  return stage
}

export function LifecyclePage() {
  const { filteredSkus } = usePortfolioFilters()
  const [stageFocus, setStageFocus] = useState<LifecycleStage | 'Todas'>('Todas')
  const [pinId, setPinId] = useState<string | null>(null)

  const byStage = useMemo(() => {
    return stageOrder.map((stage) => {
      const skus = filteredSkus.filter((s) => s.lifecycleStage === stage)
      return {
        stage,
        count: skus.length,
        gmv: skus.reduce((a, s) => a + s.gmv, 0),
        avgCycles:
          skus.length === 0
            ? null
            : Math.round(
                skus.reduce(
                  (a, s) => a + (s.declineInCycles ?? buildDeactivationImpact(s).cyclesToExit),
                  0,
                ) / skus.length,
              ),
      }
    })
  }, [filteredSkus])

  const focused = useMemo(() => {
    const list =
      stageFocus === 'Todas'
        ? filteredSkus
        : filteredSkus.filter((s) => s.lifecycleStage === stageFocus)
    return [...list].sort(
      (a, b) => lifecycleCurvePosition(b) - lifecycleCurvePosition(a) || a.healthScore - b.healthScore,
    )
  }, [filteredSkus, stageFocus])

  const predictive = useMemo(() => {
    return filteredSkus
      .filter(
        (s) =>
          s.lifecycleStage === 'Declínio previsto' ||
          s.lifecycleStage === 'Declínio' ||
          s.lifecycleStage === 'Post Mortem' ||
          (s.declineInCycles != null && s.declineInCycles <= 12),
      )
      .map((s) => ({ sku: s, impact: buildDeactivationImpact(s) }))
      .sort((a, b) => a.impact.cyclesToExit - b.impact.cyclesToExit)
      .slice(0, 12)
  }, [filteredSkus])

  const pinned = focused.find((s) => s.id === pinId) ?? predictive[0]?.sku ?? focused[0] ?? null

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page page-wide">
        <RecorteEmpty />
      </div>
    )
  }

  return (
    <div className="page dx-page page-wide">
      <div className="page-toolbar" style={{ gap: '1rem' }}>
        <Link className="text-link" to="/">
          Voltar ao diagnóstico
        </Link>
        <Link className="text-link" to="/riscos">
          Levar à Decisão
        </Link>
      </div>
      <section className="gport-card">
        <div className="panel-head">
          <div>
            <h3>Curva preditiva de ciclo de vida</h3>
            <p className="muted tiny">
              Pontos = SKUs do recorte · eixo = estágio predito · clique para fixar leitura
            </p>
          </div>
        </div>
        <div className="life-curve-wrap">
          <svg
            className="life-curve-svg"
            viewBox="0 0 100 42"
            role="img"
            aria-label="Curva de ciclo de vida com SKUs plotados"
          >
            <path d={CURVE_PATH} className="life-curve-path" fill="none" />
            {lifecycleCurveStages.slice(1).map((b) => (
              <line
                key={b.stage}
                x1={b.from}
                x2={b.from}
                y1={2}
                y2={38}
                className="life-curve-guide"
              />
            ))}
            {focused.slice(0, 80).map((sku) => {
              const x = lifecycleCurvePosition(sku)
              const y = curveY(x) - (sku.healthScore / 100) * 4
              const active = pinned?.id === sku.id
              return (
                <circle
                  key={sku.id}
                  cx={x}
                  cy={y}
                  r={active ? 1.8 : 1.1}
                  className={`life-curve-dot ${active ? 'is-active' : ''} ${
                    sku.lifecycleStage.includes('Declínio') || sku.lifecycleStage === 'Post Mortem'
                      ? 'is-risk'
                      : ''
                  }`}
                  onClick={() => setPinId(sku.id)}
                >
                  <title>
                    {sku.name} · {sku.lifecycleStage}
                  </title>
                </circle>
              )
            })}
          </svg>
          <div className="life-curve-axis" aria-hidden>
            {stageOrder.map((s) => (
              <span key={s}>{shortStage(s)}</span>
            ))}
          </div>
        </div>

        <div className="focus-chips" role="group" aria-label="Filtrar estágio">
          <button
            type="button"
            className={`chip-btn ${stageFocus === 'Todas' ? 'is-active' : ''}`}
            onClick={() => setStageFocus('Todas')}
          >
            Todas ({filteredSkus.length})
          </button>
          {byStage.map((row) => (
            <button
              key={row.stage}
              type="button"
              className={`chip-btn ${stageFocus === row.stage ? 'is-active' : ''} ${
                row.stage.includes('Declínio') || row.stage === 'Post Mortem' ? 'chip-decline' : ''
              }`}
              onClick={() => setStageFocus(row.stage)}
            >
              {row.stage} ({row.count})
            </button>
          ))}
        </div>
      </section>

      <section className="grid-2 life-split">
        <article className="gport-card">
          <h3>Sinais preditivos · desativar em breve</h3>
          <p className="muted tiny" style={{ marginBottom: '0.65rem' }}>
            Ordenado pelo horizonte de ciclos / data sugerida de saída
          </p>
          {predictive.length === 0 ? (
            <p className="muted">Nenhum sinal de declínio no recorte.</p>
          ) : (
            <ul className="life-predict-list">
              {predictive.map(({ sku, impact }) => (
                <li key={sku.id}>
                  <button type="button" className="life-predict-item" onClick={() => setPinId(sku.id)}>
                    <SkuThumb sku={sku} size={44} />
                    <div className="life-predict-copy">
                      <strong>{sku.name}</strong>
                      <span className="muted tiny">
                        {sku.brand} · {sku.category} · papel {sku.strategicRole}
                      </span>
                    </div>
                    <div className="life-predict-meta">
                      <LifecycleBadge sku={sku} />
                      <span className="muted tiny">
                        ~{impact.cyclesToExit} ciclos · saída {impact.recommendedExitDate}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="gport-card">
          <h3>SKU em foco</h3>
          {!pinned ? (
            <p className="muted">Selecione um ponto na curva ou na lista.</p>
          ) : (
            <SkuLifecycleCard sku={pinned} />
          )}
        </article>
      </section>

      <section className="gport-card">
        <div className="panel-head">
          <h3>Distribuição por estágio</h3>
          <Link className="text-link" to="/simulacao">
            Análise de impacto →
          </Link>
        </div>
        <div className="table-wrap dx-table-wrap">
          <table className="data-table dx-table">
            <thead>
              <tr>
                <th>Estágio</th>
                <th>SKUs</th>
                <th>GMV</th>
                <th>Ciclos médios até saída*</th>
              </tr>
            </thead>
            <tbody>
              {byStage.map((row) => (
                <tr key={row.stage}>
                  <td>{row.stage}</td>
                  <td>{row.count}</td>
                  <td>R$ {row.gmv.toFixed(1)} MM</td>
                  <td>{row.avgCycles == null ? '—' : `~${row.avgCycles}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
          *Modelo preditivo do protótipo · {CYCLES_PER_YEAR} ciclos/ano (~
          {Math.round(365 / CYCLES_PER_YEAR)} dias/ciclo).
        </p>
      </section>
    </div>
  )
}

function curveY(x: number) {
  // Aproxima a Bézier da curva para plotar Y
  if (x < 28) return 32 - (x / 28) * 22
  if (x < 55) return 10 + ((x - 28) / 27) * 4
  return 14 + ((x - 55) / 45) * 23
}

function LifecycleTimelineChart({
  points,
  exitDate,
}: {
  points: LifecycleTimelinePoint[]
  exitDate: string
}) {
  const W = 360
  const H = 178
  const L = 62
  const R = 8
  const T = 18
  const B = 30
  const cw = (W - L - R) / points.length
  const rowH = (H - T - B) / (LIFECYCLE_STAGE_FLOW.length - 1)
  const x = (i: number) => L + (i + 0.5) * cw
  const y = (stageIndex: number) => T + stageIndex * rowH
  const nowIdx = points.findIndex((p) => p.kind === 'current')
  const exitIdx = points.findIndex((p) => p.isExit)
  const line = (slice: LifecycleTimelinePoint[], start: number) =>
    slice.map((p, i) => `${x(start + i)},${y(p.stageIndex)}`).join(' ')

  return (
    <svg
      className="life-tl-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Linha do tempo de ${points.length} ciclos: histórico até C0 e predição até a saída`}
    >
      <rect x={L} y={T - 12} width={x(nowIdx) - L} height={H - T - B + 20} className="life-tl-bg-history" />
      <rect
        x={x(nowIdx)}
        y={T - 12}
        width={W - R - x(nowIdx)}
        height={H - T - B + 20}
        className="life-tl-bg-prediction"
      />
      <text x={L + 4} y={T - 3} className="life-tl-zone">
        Histórico
      </text>
      <text x={W - R - 4} y={T - 3} textAnchor="end" className="life-tl-zone is-prediction">
        Predição
      </text>

      {LIFECYCLE_STAGE_FLOW.map((stage, i) => (
        <g key={stage}>
          <line x1={L} x2={W - R} y1={y(i)} y2={y(i)} className="life-tl-grid" />
          <text x={L - 6} y={y(i) + 3} textAnchor="end" className="life-tl-stage">
            {shortStage(stage)}
          </text>
        </g>
      ))}

      {exitIdx >= 0 ? (
        <g>
          <line x1={x(exitIdx)} x2={x(exitIdx)} y1={T - 8} y2={H - B + 4} className="life-tl-exit" />
          <text
            x={x(exitIdx)}
            y={H - 2}
            textAnchor={exitIdx > points.length - 4 ? 'end' : 'middle'}
            className="life-tl-exit-label"
          >
            Saída {exitDate}
          </text>
        </g>
      ) : (
        <text x={W - R} y={H - 2} textAnchor="end" className="life-tl-exit-label is-beyond">
          Saída prevista além de 1 ano →
        </text>
      )}

      <polyline points={line(points.slice(0, nowIdx + 1), 0)} className="life-tl-line-history" />
      <polyline points={line(points.slice(nowIdx), nowIdx)} className="life-tl-line-prediction" />

      {points.map((p, i) => (
        <g key={p.label}>
          <circle cx={x(i)} cy={y(p.stageIndex)} r={p.kind === 'current' ? 5.5 : 3} className={`life-tl-dot is-${p.kind}`}>
            <title>{`${p.label} · ${p.stage}${p.kind === 'prediction' ? ' (predito)' : ''}`}</title>
          </circle>
          {p.kind === 'current' || p.offset % 2 === 0 ? (
            <text
              x={x(i)}
              y={H - B + 14}
              textAnchor="middle"
              className={`life-tl-cycle is-${p.kind}`}
            >
              {p.label}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  )
}

function SkuLifecycleCard({ sku }: { sku: Sku }) {
  const impact = buildDeactivationImpact(sku)
  const timeline = buildLifecycleTimeline(sku)
  return (
    <div className="life-sku-card">
      <div className="life-sku-head">
        <SkuThumb sku={sku} size={64} />
        <div>
          <p className="eyebrow" style={{ marginBottom: '0.25rem' }}>
            {sku.sku}
          </p>
          <h4 style={{ margin: '0 0 0.45rem' }}>{sku.name}</h4>
          <div className="badge-row">
            <LifecycleBadge sku={sku} />
            <HealthBadge value={sku.healthClass} />
            <StrategicRoleBadge value={sku.strategicRole} />
          </div>
        </div>
      </div>

      <div className="life-timeline-block">
        <div className="life-timeline-legend">
          <span>
            <i className="life-swatch is-history" /> Histórico
          </span>
          <span>
            <i className="life-swatch is-current" /> Agora (C0)
          </span>
          <span>
            <i className="life-swatch is-prediction" /> Predição
          </span>
          <span>
            <i className="life-swatch is-exit" /> Saída recomendada
          </span>
          <span className="muted tiny">janela de {CYCLES_PER_YEAR} ciclos = 1 ano</span>
        </div>
        <LifecycleTimelineChart points={timeline} exitDate={impact.recommendedExitDate} />
      </div>

      <ul className="signal-list">
        <li>
          <span>Papel estratégico</span>
          <strong>{sku.strategicRole}</strong>
        </li>
        <li>
          <span>Horizonte preditivo</span>
          <strong>~{impact.cyclesToExit} ciclos</strong>
        </li>
        <li>
          <span>Data sugerida de saída</span>
          <strong>{impact.recommendedExitDate}</strong>
        </li>
        <li>
          <span>Alcance estoque</span>
          <strong>{impact.stockReachDays}d</strong>
        </li>
        <li>
          <span>Com promo 30%</span>
          <strong>~{impact.stockReachWithPromoDays}d</strong>
        </li>
        <li>
          <span>Descarte estimado (PA+insumo)</span>
          <strong>R$ {impact.discardTotalMm.toFixed(2)} MM</strong>
        </li>
      </ul>
      <p className="muted tiny" style={{ marginTop: '0.55rem' }}>
        {impact.reading}
      </p>
      <div className="exec-drill-actions" style={{ marginTop: '0.75rem' }}>
        <FloraButtonLink variant="primary" size="sm" to={`/sku/${sku.id}`}>
          Abrir SKU
        </FloraButtonLink>
        <FloraButtonLink variant="ghost" size="sm" to="/simulacao" state={{ skuIds: [sku.id] }}>
          Análise de impacto das desativações
        </FloraButtonLink>
      </div>
    </div>
  )
}
