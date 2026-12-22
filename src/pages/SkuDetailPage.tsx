import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import { FloraTag } from '../components/dsgb/FloraTag'
import { strategicRoleMeta, strategicRoleOf } from '../data/strategicRole'
import {
  channelHealthClass,
  consumerOf,
  getSku,
  getSubstitutes,
  peerPriceOf,
  type Sku,
} from '../data/mock'
import { buildDeactivationImpact } from '../data/deactivationImpact'
import { useConfirmedActions } from '../context/ConfirmedActionsContext'
import {
  ActionBadge,
  HealthBadge,
  LabelBadge,
  LifecycleBadge,
  StrategicRoleBadge,
  UniquenessBadge,
} from '../components/Badges'
import { SkuThumb } from '../components/SkuThumb'
import { ActionExplainability } from '../components/ActionExplainability'
import { exceptionsForSku } from '../data/exceptions'

export function SkuDetailPage() {
  const { id } = useParams()
  const sku = getSku(id ?? '')

  if (!sku) {
    return (
      <div className="page dx-page">
        <p>SKU não encontrado.</p>
        <Link to="/riscos">Voltar à Decisão</Link>
      </div>
    )
  }

  return <SkuDetailContent sku={sku} />
}

type ContentProps = {
  sku: Sku
  /** Dentro do modal: sem “Voltar”, substitutos abrem na própria ficha. */
  embedded?: boolean
  onOpenSku?: (id: string) => void
}

export function SkuDetailContent({ sku, embedded = false, onOpenSku }: ContentProps) {
  const { getConfirmed } = useConfirmedActions()
  const [showSubstitutes, setShowSubstitutes] = useState(false)
  const [chosenAction, setChosenAction] = useState(
    () => getConfirmed(sku.id)?.action ?? sku.recommendedAction ?? 'Manter e acelerar',
  )

  useEffect(() => {
    setChosenAction(getConfirmed(sku.id)?.action ?? sku.recommendedAction)
    setShowSubstitutes(false)
  }, [sku.id, sku.recommendedAction, getConfirmed])

  const totalGmv = sku.channels.reduce((acc, c) => acc + c.gmv, 0) || 1
  const keepByUniqueness = sku.uniqueness >= 85
  const substitutes = getSubstitutes(sku.id)
  const substituteCount = substitutes.length || sku.substituteCount
  const consumer = consumerOf(sku)
  const peerPrice = peerPriceOf(sku)
  const exceptions = exceptionsForSku(sku)

  return (
    <div
      className={`page dx-page sku-detail-page${embedded ? ' sku-detail-page--modal' : ''}`}
    >
      <header className="page-header sku-detail-header">
        <div className="sku-detail-title-row">
          <SkuThumb sku={sku} size={88} />
          <div>
            {embedded ? null : (
              <FloraButtonLink variant="ghost" size="sm" to="/riscos" state={{ selectedId: sku.id }}>
                Voltar à Decisão
              </FloraButtonLink>
            )}
            {embedded ? null : (
              <>
                <p className="eyebrow" style={{ marginTop: '0.55rem' }}>
                  Etapa 2 · ficha completa · exceção e impacto
                </p>
                <h2 className="page-title">{sku.name}</h2>
              </>
            )}
            <p className="lede">
              {sku.parentBrand} · {sku.brand} · {sku.category} · {sku.sku}
            </p>
            <div className="badge-row" style={{ marginTop: '0.55rem' }}>
              <HealthBadge value={sku.healthClass} />
              <LabelBadge value={sku.label} />
              <UniquenessBadge level={sku.uniquenessLevel} score={sku.uniqueness} />
              <LifecycleBadge sku={sku} />
              <StrategicRoleBadge value={sku.strategicRole} />
              <ActionBadge value={chosenAction} />
            </div>
          </div>
        </div>
        <div className="score-orb">
          <span className="muted tiny">Score de Saúde</span>
          <strong>{sku.healthScore}</strong>
          <span className="muted tiny">Recomendação = ponto de partida</span>
        </div>
      </header>

      <ActionExplainability
        sku={sku}
        chosenAction={chosenAction}
        onChangeAction={setChosenAction}
      />

      {exceptions.length > 0 && (
        <section className="gport-card exception-panel">
          <div className="panel-head">
            <h3>Exceções visíveis ao lado do score</h3>
            <span className="exception-pill">Override possível</span>
          </div>
          <p className="muted tiny" style={{ marginBottom: '0.75rem' }}>
            Por que este item pode ficar mesmo com score fraco: tom, complementaridade, edição
            limitada, família herói, repack ou marca estratégica (descobertas PEC 2027).
          </p>
          <ul className="exception-grid">
            {exceptions.map((e) => (
              <li key={e.rule}>
                <div>
                  <strong>{e.rule}</strong>
                  <span className={`risk ${e.strength === 'Forte' ? 'risk-alto' : 'risk-medio'}`}>
                    {e.strength}
                  </span>
                </div>
                <p className="muted tiny">{e.hint}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid-4">
        <article className="gport-card">
          <h3>Saúde e ciclo de vida</h3>
          <div className="split-metrics">
            <div>
              <span className="muted">Score Base</span>
              <p className="metric-md">{sku.scoreBase}</p>
            </div>
            <div>
              <span className="muted">Ciclo de vida</span>
              <p className="metric-md" style={{ fontSize: '1.05rem' }}>
                {sku.lifecycleStage}
              </p>
            </div>
          </div>
          <div className="lifecycle-callout">
            <LifecycleBadge sku={sku} />
            {sku.lifecycleStage === 'Declínio previsto' && sku.declineInCycles != null && (
              <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
                Horizonte: {sku.declineInCycles} ciclos — ação deve considerar essa janela.
              </p>
            )}
            {sku.lifecycleStage === 'Rampeamento' && (
              <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
                Rampeamento: volume ainda se formando — não tratar como subperformante estrutural.
              </p>
            )}
            {sku.lifecycleStage === 'Estável' && (
              <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
                Estável: priorizar preço, canal e uniqueness em vez de corte por tendência.
              </p>
            )}
            {sku.lifecycleStage === 'Amadurecimento' && (
              <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
                Amadurecimento: proteger franquia; vigiar desconto e canibalização.
              </p>
            )}
            {(sku.lifecycleStage === 'Declínio' || sku.lifecycleStage === 'Post Mortem') && (
              <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
                Ciclo avançado: sucessor, pausa de produção e timing de estoque antes do briefing.
              </p>
            )}
          </div>
          <ul className="signal-list">
            <li>
              <span>GMV relativo</span>
              <strong>{sku.gmv} MM</strong>
            </li>
            <li>
              <span>% Margem</span>
              <strong>{sku.margin}%</strong>
            </li>
            <li>
              <span>% Desconto (B2C)</span>
              <strong>{sku.discount}%</strong>
            </li>
            <li>
              <span>Tendência YoY</span>
              <strong className={sku.trendYoY < 0 ? 'neg' : 'pos'}>
                {sku.trendYoY > 0 ? '+' : ''}
                {sku.trendYoY}%
              </strong>
            </li>
          </ul>
        </article>

        <article className="gport-card">
          <h3>Função econômica</h3>
          <p className="muted tiny" style={{ marginBottom: '0.55rem' }}>
            Visão indústria/FP&A — complementar ao score de saúde (mercado/consumidor).
          </p>
          <div className="split-metrics">
            <div>
              <span className="muted">Cluster FE</span>
              <p className="metric-md" style={{ fontSize: '1.05rem' }}>
                {sku.fe.feClass}
              </p>
            </div>
            <div>
              <span className="muted">Índice FE (RF%)</span>
              <p className="metric-md">{sku.fe.feIndex}</p>
            </div>
          </div>
          <ul className="signal-list">
            <li>
              <span>MC</span>
              <strong>{sku.fe.mc.toFixed(2)} MM</strong>
            </li>
            <li>
              <span>Custo carregamento</span>
              <strong>{sku.fe.carryingCost.toFixed(2)} MM</strong>
            </li>
            <li>
              <span>Perdas</span>
              <strong>{sku.fe.losses.toFixed(2)} MM</strong>
            </li>
            <li>
              <span>Rupturas</span>
              <strong>{sku.fe.ruptures.toFixed(2)} MM</strong>
            </li>
            <li>
              <span>FE real</span>
              <strong>{sku.fe.feReal.toFixed(2)} MM</strong>
            </li>
            <li>
              <span>FE teórica</span>
              <strong>{sku.fe.feTeorica.toFixed(2)} MM</strong>
            </li>
          </ul>
          <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
            FE real = MC − CC − perdas · FE teórica também desconta rupturas.
          </p>
        </article>

        <article className="gport-card">
          <h3>Papel estratégico</h3>
          {(() => {
            const role = strategicRoleOf(sku)
            const meta = strategicRoleMeta[role]
            return (
              <>
                <FloraTag tone={meta.tone}>{role}</FloraTag>
                <p className="peer" style={{ marginTop: '0.55rem' }}>
                  {meta.summary}
                </p>
                <p className="muted tiny" style={{ marginTop: '0.4rem' }}>
                  <strong>Indicador principal:</strong> {meta.indicator}
                </p>
              </>
            )
          })()}
          {sku.stockIndustryDays >= 150 && (
            <p className="stock-dre">
              Estoque indústria {sku.stockIndustryDays}d — corte seco vira perda na DRE.
            </p>
          )}
        </article>

        <article className="gport-card">
          <h3>Uniqueness</h3>
          <div className="uniq-score-row">
            <div className="score-orb compact">
              <span className="muted tiny">Indicador</span>
              <strong>{sku.uniqueness}</strong>
              <span className="muted tiny">{sku.uniquenessLevel}</span>
            </div>
            <div>
              <UniquenessBadge level={sku.uniquenessLevel} score={sku.uniqueness} />
              <p className="peer" style={{ marginTop: '0.45rem' }}>
                {sku.uniquenessRole}
              </p>
              <p className="muted tiny" style={{ marginTop: '0.35rem' }}>
                Substitutos:{' '}
                <strong>{substituteCount === 0 ? 'nenhum' : substituteCount}</strong>
              </p>
              {substituteCount > 0 && (
                <button
                  type="button"
                  className="text-link substitute-toggle"
                  onClick={() => setShowSubstitutes((open) => !open)}
                >
                  {showSubstitutes ? 'Ocultar lista' : 'Ver lista de substitutos'}
                </button>
              )}
            </div>
          </div>
          {showSubstitutes && substitutes.length > 0 && (
            <ul className="substitute-list">
              {substitutes.map((item) => {
                const peer = item.id ? getSku(item.id) : undefined
                return (
                  <li key={`${item.name}-${item.brand}`} className="substitute-row">
                    {peer ? (
                      <SkuThumb sku={peer} size={36} />
                    ) : (
                      <SkuThumb
                        sku={{
                          id: `ext-${item.name}`,
                          name: item.name,
                          brand: item.brand,
                          category: sku.category,
                        }}
                        size={36}
                      />
                    )}
                    <div>
                      {item.id && embedded && onOpenSku ? (
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => onOpenSku(item.id!)}
                        >
                          {item.name}
                        </button>
                      ) : item.id ? (
                        <Link to={`/sku/${item.id}`} className="sku-link">
                          {item.name}
                        </Link>
                      ) : (
                        <strong>{item.name}</strong>
                      )}
                      <span className="muted tiny" style={{ display: 'block' }}>
                        {item.brand} · {item.overlap}
                        {!item.id ? ' · fora da amostra (peer)' : ''}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
          <div className={`uniq-insight ${keepByUniqueness ? 'keep' : 'flex'}`}>
            {keepByUniqueness ? (
              <p>
                <strong>Leitura:</strong> uniqueness alta justifica manutenção mesmo com saúde
                fraca.
              </p>
            ) : (
              <p>
                <strong>Leitura:</strong> uniqueness {sku.uniquenessLevel.toLowerCase()} — há espaço
                para ação comercial com menor risco de lacuna.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="grid-2">
        <article className="gport-card">
          <h3>Contexto comparável</h3>
          <p className="muted">Peer group</p>
          <p className="peer">{sku.peerGroup}</p>
          <div className="split-metrics" style={{ marginTop: '0.75rem' }}>
            <div>
              <span className="muted">Curva ABC</span>
              <p className="metric-md">{sku.abc}</p>
            </div>
            <div>
              <span className="muted">Preço vs peer</span>
              <p className="metric-md">{peerPrice}</p>
              <span className="muted tiny">índice 100 = média do nicho</span>
            </div>
          </div>
        </article>

        <article className="gport-card">
          <h3>Indicadores de consumidor</h3>
          <ul className="signal-list">
            <li>
              <span>Novos CPFs (índice)</span>
              <strong>{consumer.newCpfIndex}</strong>
            </li>
            <li>
              <span>Frequência / recompra</span>
              <strong>{consumer.frequencyIndex}</strong>
            </li>
            <li>
              <span>Presenteabilidade</span>
              <strong>{consumer.giftabilityIndex}</strong>
            </li>
          </ul>
          <p className="muted tiny" style={{ marginTop: '0.55rem' }}>
            Índices 0–100 vs peer — não cortar só pelo score de margem.
          </p>
        </article>
      </section>

      <section className="grid-2">
        <article className="gport-card">
          <h3>Score por modelo de negócio</h3>
          <p className="muted tiny" style={{ marginBottom: '0.55rem' }}>
            Classificação por canal — evita desativar SKU forte em B2B/B2P pelo B2C fraco.
          </p>
          <div className="channel-list">
            {sku.channels.map((ch) => {
              const health = channelHealthClass(ch.score)
              return (
                <div key={ch.model} className="channel-row">
                  <div>
                    <strong>{ch.model}</strong>
                    <span className="muted tiny">
                      peso {Math.round((ch.gmv / totalGmv) * 100)}% do GMV
                    </span>
                    <div style={{ marginTop: '0.25rem' }}>
                      <HealthBadge value={health} />
                    </div>
                  </div>
                  <div className="channel-score">
                    <span>score {ch.score}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill tone-fill-cons"
                        style={{ width: `${ch.score}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        <article className="gport-card">
          <h3>Timing · estoque, perdas e saída</h3>
          <SkuExitTiming sku={sku} />
        </article>
      </section>
    </div>
  )
}

function SkuExitTiming({ sku }: { sku: Sku }) {
  const impact = buildDeactivationImpact(sku)
  return (
    <>
      <div className="timing-grid">
        <div>
          <span className="muted">Indústria</span>
          <p className="metric-md">{sku.stockIndustryDays} dias</p>
        </div>
        <div>
          <span className="muted">Varejo</span>
          <p className="metric-md">{sku.stockRetailDays} dias</p>
        </div>
        <div>
          <span className="muted">Saída sugerida</span>
          <p className="metric-md" style={{ fontSize: '1.05rem' }}>
            {impact.recommendedExitDate}
          </p>
        </div>
        <div>
          <span className="muted">Horizonte</span>
          <p className="metric-md">~{impact.cyclesToExit} ciclos</p>
        </div>
      </div>
      <ul className="signal-list" style={{ marginTop: '0.75rem' }}>
        <li>
          <span>Alcance com promo 30%</span>
          <strong>~{impact.stockReachWithPromoDays}d</strong>
        </li>
        <li>
          <span>Descarte PA</span>
          <strong>R$ {impact.discardPaMm.toFixed(2)} MM</strong>
        </li>
        <li>
          <span>Descarte insumos</span>
          <strong>R$ {impact.discardInputMm.toFixed(2)} MM</strong>
        </li>
        <li>
          <span>Margem no run-out</span>
          <strong>R$ {impact.marginBurnMm.toFixed(2)} MM</strong>
        </li>
      </ul>
      <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
        {impact.reading}
      </p>
      <Link
        className="flora-button flora-button--ghost flora-button--sm"
        style={{ marginTop: '0.65rem' }}
        to="/simulacao"
        state={{ skuIds: [sku.id] }}
      >
        Análise de impacto das desativações →
      </Link>
    </>
  )
}
