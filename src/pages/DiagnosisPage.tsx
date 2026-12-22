import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  feOrder,
  type FeClass,
  type HealthClass,
  type LifecycleStage,
} from '../data/mock'
import { usePortfolioFilters } from '../context/FilterContext'
import { FloraCard } from '../components/dsgb/FloraCard'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import { RecorteEmpty } from '../components/RecorteEmpty'
import { workingDayInsights } from '../data/ppaJourney'
import {
  STRATEGIC_ROLE_ORDER,
  strategicRoleOf,
} from '../data/strategicRole'

const healthOrder: HealthClass[] = [
  'Exponencial',
  'Consolidada',
  'Sensível',
  'Subperformante',
  'Crítico',
]

const lifeOrder: LifecycleStage[] = [
  'Rampeamento',
  'Estável',
  'Amadurecimento',
  'Declínio previsto',
  'Declínio',
  'Post Mortem',
]

const healthFill: Record<HealthClass, string> = {
  Exponencial: 'tone-fill-exp',
  Consolidada: 'tone-fill-cons',
  Sensível: 'tone-fill-sens',
  Subperformante: 'tone-fill-sub',
  Crítico: 'tone-fill-crit',
  'Sem Dados': 'tone-fill-na',
}

function formatMm(value: number) {
  return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MM`
}

function pct(n: number, total: number) {
  if (!total) return 0
  return Math.round((n / total) * 100)
}

export function DiagnosisPage() {
  const navigate = useNavigate()
  const { filteredSkus, setFilter } = usePortfolioFilters()
  const [healthFocus, setHealthFocus] = useState<HealthClass | null>(null)
  const [roleMetric, setRoleMetric] = useState<'skus' | 'gmv'>('skus')
  const [roleHover, setRoleHover] = useState<string | null>(null)
  const list = filteredSkus
  const total = list.length
  const gmv = list.reduce((a, s) => a + s.gmv, 0)
  /** Margem média ponderada pelo GMV do recorte. */
  const margin = gmv > 0 ? list.reduce((a, s) => a + s.gmv * s.margin, 0) / gmv : 0

  const byCategory = [...new Set(list.map((s) => s.category))]
    .map((cat) => {
      const skus = list.filter((s) => s.category === cat)
      const w = skus.filter(
        (s) => s.healthClass === 'Subperformante' || s.healthClass === 'Crítico',
      ).length
      return {
        cat,
        count: skus.length,
        gmv: skus.reduce((a, s) => a + s.gmv, 0),
        avgHealth: skus.length
          ? Math.round(skus.reduce((a, s) => a + s.healthScore, 0) / skus.length)
          : 0,
        weakShare: pct(w, skus.length),
      }
    })
    .sort((a, b) => b.gmv - a.gmv)

  const healthMix = healthOrder.map((h) => ({
    h,
    n: list.filter((s) => s.healthClass === h).length,
  }))
  const feMix = feOrder.map((f: FeClass) => ({
    f,
    n: list.filter((s) => s.fe.feClass === f).length,
  }))
  const lifeMix = lifeOrder.map((l) => ({
    l,
    n: list.filter((s) => s.lifecycleStage === l).length,
  }))
  const roleMix = STRATEGIC_ROLE_ORDER.map((role, idx) => {
    const items = list.filter((s) => strategicRoleOf(s) === role)
    const roleGmv = items.reduce((acc, s) => acc + s.gmv, 0)
    const colors = ['#022138', '#1e6bff', '#0d9488', '#d97706', '#94a3b8']
    return {
      role,
      color: colors[idx % colors.length],
      n: items.length,
      roleGmv,
      pctSkus: total > 0 ? (items.length / total) * 100 : 0,
      pctGmv: gmv > 0 ? (roleGmv / gmv) * 100 : 0,
    }
  })

  const indicators = [
    {
      id: 'gmv',
      kicker: 'GMV',
      value: formatMm(gmv),
      hint: 'Soma dos canais dos SKUs visíveis no recorte.',
      to: null as string | null,
    },
    {
      id: 'margin',
      kicker: 'Margem',
      value: `${margin.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`,
      hint: 'Margem média do recorte, ponderada pelo GMV de cada SKU.',
      to: null,
    },
    {
      id: 'skus',
      kicker: 'SKUs ativos',
      value: String(total),
      hint: 'Portfólio ativo elegível após o recorte.',
      to: null,
    },
  ]

  function openCategory(category: string) {
    setFilter('category', [category])
    navigate('/riscos')
  }

  return (
    <div className="page dx-page">
      {total === 0 ? (
        <RecorteEmpty />
      ) : (
        <>
          <section className="gport-kpi-grid" aria-label="Indicadores do recorte">
            {indicators.map((item) => {
              const body = (
                <>
                  <span className="gport-kpi-accent" aria-hidden />
                  <p className="gport-kpi-label">
                    {item.kicker}
                    <span
                      className="gport-kpi-tip"
                      tabIndex={0}
                      aria-label={item.hint}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                    >
                      ?
                      <span className="gport-kpi-tip-pop" role="tooltip">
                        {item.hint}
                      </span>
                    </span>
                  </p>
                  <p className="gport-kpi-value">{item.value}</p>
                </>
              )
              if (item.to) {
                return (
                  <Link key={item.id} className="gport-kpi" to={item.to}>
                    {body}
                  </Link>
                )
              }
              return (
                <article key={item.id} className="gport-kpi">
                  {body}
                </article>
              )
            })}
          </section>

          <div className="dx-compose-grid">
            <FloraCard>
              <FloraSectionHead
                title="Mix de saúde"
                description={
                  healthFocus
                    ? `Destaque: ${healthFocus}. Clique de novo para ver todas as classes.`
                    : 'Composição do recorte por classe. Clique numa classe para destacá-la.'
                }
              />
              <div className="dx-mix-head" aria-hidden>
                <span>Classe</span>
                <span>SKUs · %</span>
              </div>
              <ul className="dx-mix">
                {healthMix.map(({ h, n }) => {
                  const share = pct(n, total)
                  const dimmed = healthFocus != null && healthFocus !== h
                  return (
                    <li key={h}>
                      <button
                        type="button"
                        className={`dx-mix-row ${dimmed ? 'is-dim' : ''} ${healthFocus === h ? 'is-on' : ''}`}
                        onClick={() => setHealthFocus((prev) => (prev === h ? null : h))}
                      >
                        <span>{h}</span>
                        <span className="bar-track">
                          <i className={healthFill[h]} style={{ width: `${share}%` }} />
                        </span>
                        <em>
                          {n} · {share}%
                        </em>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </FloraCard>

            <FloraCard>
              <div className="role-card-head">
                <FloraSectionHead
                  title="Papel estratégico"
                  description="Distribuição por papel no recorte atual."
                />
                <div className="role-toggle" role="tablist" aria-label="Métrica do papel estratégico">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roleMetric === 'skus'}
                    className={`role-toggle-btn${roleMetric === 'skus' ? ' is-active' : ''}`}
                    onClick={() => setRoleMetric('skus')}
                  >
                    % SKUs
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roleMetric === 'gmv'}
                    className={`role-toggle-btn${roleMetric === 'gmv' ? ' is-active' : ''}`}
                    onClick={() => setRoleMetric('gmv')}
                  >
                    % GMV
                  </button>
                </div>
              </div>

              {(() => {
                const R = 64
                const C = 2 * Math.PI * R
                let accOffset = 0
                const hovered = roleMix.find((r) => r.role === roleHover) ?? null
                return (
                  <div className="role-donut-layout">
                    <div className="role-donut-wrap">
                      <svg
                        viewBox="0 0 172 172"
                        className="role-donut-svg"
                        role="img"
                        aria-label={`Gráfico de rosca de papel estratégico por ${roleMetric === 'skus' ? 'SKUs' : 'GMV'}`}
                      >
                        <circle
                          cx="86"
                          cy="86"
                          r={R}
                          fill="none"
                          stroke="var(--flora-color-container-solid-tertiary)"
                          strokeWidth="22"
                        />
                        {roleMix.map((item) => {
                          const share = roleMetric === 'skus' ? item.pctSkus : item.pctGmv
                          const len = (share / 100) * C
                          const dashOffset = -accOffset
                          accOffset += len
                          const isDim = roleHover != null && roleHover !== item.role
                          return (
                            <circle
                              key={item.role}
                              cx="86"
                              cy="86"
                              r={R}
                              fill="none"
                              stroke={item.color}
                              strokeWidth={roleHover === item.role ? 25 : 22}
                              strokeDasharray={`${Math.max(0, len - 1.5)} ${C}`}
                              strokeDashoffset={dashOffset}
                              transform="rotate(-90 86 86)"
                              opacity={isDim ? 0.35 : 1}
                              style={{ cursor: 'pointer', transition: 'opacity 140ms ease, stroke-width 140ms ease' }}
                              onMouseEnter={() => setRoleHover(item.role)}
                              onMouseLeave={() => setRoleHover(null)}
                            />
                          )
                        })}
                      </svg>
                      <div className="role-donut-center">
                        {hovered ? (
                          <>
                            <strong>
                              {(roleMetric === 'skus' ? hovered.pctSkus : hovered.pctGmv).toLocaleString(
                                'pt-BR',
                                { minimumFractionDigits: 1, maximumFractionDigits: 1 },
                              )}
                              %
                            </strong>
                            <span>{hovered.role}</span>
                          </>
                        ) : (
                          <>
                            <strong>{roleMetric === 'skus' ? total : formatMm(gmv)}</strong>
                            <span>{roleMetric === 'skus' ? 'SKUs ativos' : 'GMV total'}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <ul className="role-legend-list">
                      {roleMix.map((item) => {
                        const share = roleMetric === 'skus' ? item.pctSkus : item.pctGmv
                        const isDim = roleHover != null && roleHover !== item.role
                        return (
                          <li
                            key={item.role}
                            className={`role-legend-item${isDim ? ' is-dim' : ''}${roleHover === item.role ? ' is-on' : ''}`}
                            onMouseEnter={() => setRoleHover(item.role)}
                            onMouseLeave={() => setRoleHover(null)}
                          >
                            <span
                              className="role-legend-dot"
                              style={{ background: item.color }}
                              aria-hidden
                            />
                            <span className="role-legend-name">{item.role}</span>
                            <em className="role-legend-val">
                              {roleMetric === 'skus' ? `${item.n} · ` : `${formatMm(item.roleGmv)} · `}
                              <strong>
                                {share.toLocaleString('pt-BR', {
                                  minimumFractionDigits: 1,
                                  maximumFractionDigits: 1,
                                })}
                                %
                              </strong>
                            </em>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })()}
            </FloraCard>
          </div>

          <div className="dx-compose-grid">
            <FloraCard>
              <FloraSectionHead
                title="Função econômica"
                description="Saudável, alerta e detrator no recorte."
              />
              <div className="dx-mix-head" aria-hidden>
                <span>Classificação</span>
                <span>SKUs · %</span>
              </div>
              <ul className="dx-mix dx-mix--static">
                {feMix.map(({ f, n }) => (
                  <li key={f}>
                    <div className="dx-mix-row">
                      <span>{f}</span>
                      <span className="bar-track">
                        <i
                          className={`fe-${f.toLowerCase()}`}
                          style={{ width: `${pct(n, total)}%` }}
                        />
                      </span>
                      <em>
                        {n} · {pct(n, total)}%
                      </em>
                    </div>
                  </li>
                ))}
              </ul>
            </FloraCard>
            <FloraCard>
              <FloraSectionHead
                title="Ciclo de vida"
                description="Estágio atual do recorte, do rampeamento ao post mortem."
              />
              <div className="dx-mix-head" aria-hidden>
                <span>Estágio</span>
                <span>SKUs · %</span>
              </div>
              <ul className="dx-mix dx-mix--static">
                {lifeMix.map(({ l, n }) => {
                  const decline = ['Declínio previsto', 'Declínio', 'Post Mortem'].includes(l)
                  return (
                    <li key={l}>
                      <div className={`dx-mix-row ${decline ? 'is-decline' : ''}`}>
                        <span>{l}</span>
                        <span className="bar-track">
                          <i
                            className={decline ? 'tone-fill-sub' : 'tone-fill-cons'}
                            style={{ width: `${pct(n, total)}%` }}
                          />
                        </span>
                        <em>
                          {n} · {pct(n, total)}%
                        </em>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </FloraCard>
          </div>

          <FloraCard>
            <FloraSectionHead
              title="Por categoria"
              description="Clique no nome para aplicar o recorte e abrir a decisão."
            />
            <div className="table-wrap dx-table-wrap">
              <table className="dx-table">
                <thead>
                  <tr>
                    <th>Categoria</th>
                    <th>SKUs</th>
                    <th>GMV</th>
                    <th>Score médio</th>
                    <th>% fracos</th>
                  </tr>
                </thead>
                <tbody>
                  {byCategory.map((row) => (
                    <tr key={row.cat}>
                      <td>
                        <button
                          type="button"
                          className="dx-row-btn"
                          onClick={() => openCategory(row.cat)}
                        >
                          {row.cat}
                        </button>
                      </td>
                      <td>{row.count}</td>
                      <td>{formatMm(row.gmv)}</td>
                      <td>{row.avgHealth}</td>
                      <td>
                        <span className={row.weakShare >= 35 ? 'dx-neg' : undefined}>
                          {row.weakShare}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FloraCard>

          <div className="cta-row" style={{ justifyContent: 'flex-start' }}>
            <FloraButtonLink variant="primary" size="md" to="/riscos">
              Ir para a decisão
            </FloraButtonLink>
          </div>
        </>
      )}

      <details className="dx-more">
        <summary>Como ler este diagnóstico</summary>
        <div className="dx-notes">
          {workingDayInsights.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </details>
    </div>
  )
}
