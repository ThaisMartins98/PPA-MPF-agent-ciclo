import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SkuThumb } from '../components/SkuThumb'
import { buildDeactivationImpact } from '../data/deactivationImpact'
import {
  actionFamilyOf,
  actionPlaybook,
  type ActionFamily,
  type RecommendedAction,
  type Sku,
} from '../data/mock'
import { usePortfolioFilters } from '../context/FilterContext'
import { useConfirmedActions } from '../context/ConfirmedActionsContext'
import { ActionBadge, FamilyBadge, HealthBadge, LabelBadge, LifecycleBadge, UniquenessBadge } from '../components/Badges'
import { ActionDecisionPanel } from '../components/ActionDecisionPanel'
import { RecorteEmpty } from '../components/RecorteEmpty'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'

const families: ActionFamily[] = [
  'Acelerar',
  'Recuperar',
  'Configurar assortment',
  'Sair com controle',
]

const EXIT_ACTIONS: RecommendedAction[] = [
  'Sinalizar desativação',
  'Pausar produção',
  'Revisar timing de estoque',
]

const allActions = actionPlaybook.map((row) => row.action)

export function ActionsPage() {
  const navigate = useNavigate()
  const { filteredSkus } = usePortfolioFilters()
  const { getConfirmed, isConfirmed, confirmAction } = useConfirmedActions()
  const [chosenBySku, setChosenBySku] = useState<Record<string, RecommendedAction>>({})
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [batchAction, setBatchAction] = useState<RecommendedAction>('Sinalizar desativação')
  const [batchJustification, setBatchJustification] = useState('')
  const [batchMsg, setBatchMsg] = useState<string | null>(null)
  const [glossaryOpen, setGlossaryOpen] = useState(false)
  const [familyFilter, setFamilyFilter] = useState<ActionFamily | 'Todas'>('Todas')
  const [actionFilter, setActionFilter] = useState<RecommendedAction | 'Todas'>('Todas')

  function openSimulation(ids: string[]) {
    navigate('/simulacao', { state: { skuIds: ids } })
  }

  function chosenFor(id: string, fallback: RecommendedAction) {
    return chosenBySku[id] ?? getConfirmed(id)?.action ?? fallback
  }

  const listSkus = useMemo(() => {
    return filteredSkus.filter((s) => {
      const action = chosenFor(s.id, s.recommendedAction)
      if (familyFilter !== 'Todas' && actionFamilyOf[action] !== familyFilter) return false
      if (actionFilter !== 'Todas' && action !== actionFilter) return false
      return true
    })
    // chosenBySku intentionally included so filter tracks lever changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredSkus, familyFilter, actionFilter, chosenBySku])

  const byFamily = Object.fromEntries(
    families.map((f) => [
      f,
      filteredSkus.filter((s) => actionFamilyOf[chosenFor(s.id, s.recommendedAction)] === f),
    ]),
  ) as Record<ActionFamily, typeof filteredSkus>

  const actionOptions = useMemo(() => {
    const present = new Set(
      filteredSkus.map((s) => chosenFor(s.id, s.recommendedAction)),
    )
    const scoped =
      familyFilter === 'Todas'
        ? allActions
        : allActions.filter((a) => actionFamilyOf[a] === familyFilter)
    return scoped
      .filter((a) => present.has(a) || a === actionFilter)
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredSkus, familyFilter, actionFilter, chosenBySku])

  const exitCandidates = useMemo(
    () =>
      listSkus.filter(
        (s) =>
          actionFamilyOf[s.recommendedAction] === 'Sair com controle' ||
          EXIT_ACTIONS.includes(s.recommendedAction),
      ),
    [listSkus],
  )

  const selectedSkus = listSkus.filter((s) => selected.has(s.id))
  const selectedCount = selectedSkus.length
  const batchNeedsJustification = selectedSkus.some((s) => s.recommendedAction !== batchAction)
  const canBatch =
    selectedCount > 0 && (!batchNeedsJustification || batchJustification.trim().length >= 12)

  function toggleSku(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setBatchMsg(null)
  }

  function selectExitCandidates() {
    setSelected(new Set(exitCandidates.map((s) => s.id)))
    setBatchAction('Sinalizar desativação')
    setBatchMsg(null)
  }

  function clearSelection() {
    setSelected(new Set())
    setBatchMsg(null)
  }

  function confirmBatch() {
    if (!canBatch) return
    const justification = batchNeedsJustification ? batchJustification.trim() : undefined
    selectedSkus.forEach((sku) => {
      confirmAction(sku, batchAction, justification)
      setChosenBySku((prev) => ({ ...prev, [sku.id]: batchAction }))
    })
    setBatchMsg(`${selectedCount} SKU(s) confirmados em lote · ${batchAction}`)
    setSelected(new Set())
    setBatchJustification('')
  }

  function cardClass(sku: Sku) {
    const base = 'action-card has-select'
    return selected.has(sku.id) ? `${base} is-selected` : base
  }

  function toggleFamily(family: ActionFamily) {
    setFamilyFilter((prev) => (prev === family ? 'Todas' : family))
    setActionFilter('Todas')
  }

  function clearActionFilters() {
    setFamilyFilter('Todas')
    setActionFilter('Todas')
  }

  const hasActionFilters = familyFilter !== 'Todas' || actionFilter !== 'Todas'

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page">
        <div className="depth-back-bar">
          <FloraButtonLink variant="secondary" size="sm" to="/riscos">
            Voltar à Decisão
          </FloraButtonLink>
        </div>
        <RecorteEmpty />
      </div>
    )
  }

  return (
    <div className="page dx-page">
      <div className="depth-back-bar">
        <div>
          <p className="depth-kicker">Profundidade da Decisão</p>
          <p className="muted tiny" style={{ margin: '0.2rem 0 0' }}>
            Aceite padrão (manter / sair) fica em Riscos & decisão. Aqui, alavancas extras e lote.
          </p>
        </div>
        <FloraButtonLink variant="secondary" size="sm" to="/riscos">
          Voltar à Decisão
        </FloraButtonLink>
      </div>
      <section className="grid-4">
        {families.map((family) => {
          const active = familyFilter === family
          return (
            <button
              key={family}
              type="button"
              className={`gport-card family-filter-card ${active ? 'is-active' : ''}`}
              onClick={() => toggleFamily(family)}
              aria-pressed={active}
            >
              <FamilyBadge value={family} />
              <p className="metric-xl" style={{ marginTop: '0.55rem' }}>
                {byFamily[family].length}
              </p>
              <p className="muted tiny">
                {active ? 'Filtro ativo · clique para limpar' : 'SKUs · clique para filtrar'}
              </p>
            </button>
          )
        })}
      </section>

      <section className="gport-card glossary-panel">
        <div className="panel-head glossary-head">
          <div>
            <h3>Glossário de ações</h3>
            <p className="muted tiny">
              {glossaryOpen
                ? 'Quando usar cada alavanca'
                : `${actionPlaybook.length} ações no catálogo · recolhido`}
            </p>
          </div>
          <button
            type="button"
            className="flora-button flora-button--ghost flora-button--sm"
            aria-expanded={glossaryOpen}
            onClick={() => setGlossaryOpen((o) => !o)}
          >
            {glossaryOpen ? 'Minimizar' : 'Expandir'}
          </button>
        </div>
        {glossaryOpen && (
          <div className="table-wrap dx-table-wrap">
            <table className="data-table dx-table">
              <thead>
                <tr>
                  <th>Família</th>
                  <th>Ação</th>
                  <th>Quando provoca</th>
                </tr>
              </thead>
              <tbody>
                {actionPlaybook.map((row) => (
                  <tr key={row.action}>
                    <td>
                      <FamilyBadge value={row.family} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="glossary-action-btn"
                        onClick={() => {
                          setFamilyFilter(row.family)
                          setActionFilter(row.action)
                          setGlossaryOpen(false)
                        }}
                        title="Filtrar a fila por esta ação"
                      >
                        <ActionBadge value={row.action} />
                      </button>
                    </td>
                    <td>{row.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="batch-bar" aria-label="Ações em lote">
        <div className="batch-bar-main">
          <strong>{selectedCount} selecionado(s)</strong>
          <button type="button" className="flora-button flora-button--ghost flora-button--sm" onClick={selectExitCandidates}>
            Selecionar candidatos a sair ({exitCandidates.length})
          </button>
          {selectedCount > 0 && (
            <button type="button" className="flora-button flora-button--ghost flora-button--sm" onClick={clearSelection}>
              Limpar seleção
            </button>
          )}
        </div>
        <div className="batch-bar-main">
          <label className="muted tiny" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            Alavanca em lote
            <select
              value={batchAction}
              onChange={(e) => setBatchAction(e.target.value as RecommendedAction)}
              disabled={selectedCount === 0}
            >
              {EXIT_ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
              <option value="Justificar manutenção">Justificar manutenção</option>
              <option value="Proteger e monitorar">Proteger e monitorar</option>
            </select>
          </label>
          <button
            type="button"
            className="flora-button flora-button--ghost flora-button--sm"
            disabled={selectedCount === 0}
            onClick={() => openSimulation([...selected])}
          >
            Análise de impacto das desativações
          </button>
          <button
            type="button"
            className="flora-button flora-button--primary flora-button--sm"
            disabled={!canBatch}
            onClick={confirmBatch}
            title={
              batchNeedsJustification && !canBatch
                ? 'Justifique a troca de alavanca (mín. 12 caracteres)'
                : undefined
            }
          >
            Confirmar em lote
          </button>
          <Link className="text-link" to="/confirmadas">
            Ver confirmadas →
          </Link>
        </div>
        {batchNeedsJustification && selectedCount > 0 && (
          <label className="justify-field batch-justify">
            <span>
              Justificativa da troca em lote <em>(obrigatória quando diverge da recomendação)</em>
            </span>
            <textarea
              rows={2}
              value={batchJustification}
              onChange={(e) => setBatchJustification(e.target.value)}
              placeholder="Ex.: família inteira sem papel de frequência; estoque alinhado com indústria até 2027…"
            />
          </label>
        )}
        {batchMsg && <p className="muted tiny">{batchMsg}</p>}
      </section>

      <section className="stack-md">
        <div className="actions-list-head">
          <div>
            <h3 className="section-title" style={{ marginBottom: '0.2rem' }}>
              Recomendação por SKU
            </h3>
            <p className="muted tiny">
              {listSkus.length} de {filteredSkus.length} SKUs
              {hasActionFilters
                ? ` · filtro: ${familyFilter !== 'Todas' ? familyFilter : ''}${
                    actionFilter !== 'Todas'
                      ? `${familyFilter !== 'Todas' ? ' · ' : ''}${actionFilter}`
                      : ''
                  }`
                : ''}
            </p>
          </div>
          <div className="actions-filter-bar">
            <label className="actions-filter-field">
              <span className="muted tiny">Família</span>
              <select
                value={familyFilter}
                onChange={(e) => {
                  const v = e.target.value as ActionFamily | 'Todas'
                  setFamilyFilter(v)
                  setActionFilter('Todas')
                }}
              >
                <option value="Todas">Todas</option>
                {families.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <label className="actions-filter-field">
              <span className="muted tiny">Ação</span>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value as RecommendedAction | 'Todas')}
              >
                <option value="Todas">Todas</option>
                {actionOptions.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            {hasActionFilters && (
              <button type="button" className="flora-button flora-button--ghost flora-button--sm" onClick={clearActionFilters}>
                Limpar filtros
              </button>
            )}
          </div>
        </div>

        <div className="focus-chips" role="group" aria-label="Atalhos de ação">
          <button
            type="button"
            className={`chip-btn ${actionFilter === 'Todas' && familyFilter === 'Todas' ? 'is-active' : ''}`}
            onClick={clearActionFilters}
          >
            Todas
          </button>
          {actionOptions.slice(0, 8).map((action) => (
            <button
              key={action}
              type="button"
              className={`chip-btn ${actionFilter === action ? 'is-active' : ''}`}
              onClick={() => {
                setActionFilter((prev) => (prev === action ? 'Todas' : action))
                setFamilyFilter(actionFamilyOf[action])
              }}
            >
              {action}
            </button>
          ))}
        </div>

        {listSkus.length === 0 && (
          <article className="gport-card">
            <p className="muted">
              Nenhum SKU para os filtros atuais.
              {hasActionFilters && (
                <>
                  {' '}
                  <button type="button" className="text-link" onClick={clearActionFilters}>
                    Limpar filtro de ações
                  </button>
                </>
              )}
            </p>
          </article>
        )}
        {listSkus.map((sku) => (
          <article key={sku.id} className={cardClass(sku)}>
            <label className="action-select">
              <input
                type="checkbox"
                checked={selected.has(sku.id)}
                onChange={() => toggleSku(sku.id)}
                aria-label={`Selecionar ${sku.name}`}
              />
            </label>
            <div className="action-card-body">
              <div className="action-card-main">
                <div className="action-card-title">
                  <SkuThumb sku={sku} size={52} />
                  <div className="action-card-title-text">
                    <Link to={`/sku/${sku.id}`} className="sku-link">
                      {sku.name}
                    </Link>
                    <div className="badge-row">
                      <FamilyBadge value={actionFamilyOf[sku.recommendedAction]} />
                      <LabelBadge value={sku.label} />
                      <HealthBadge value={sku.healthClass} />
                      <LifecycleBadge sku={sku} />
                      <UniquenessBadge level={sku.uniquenessLevel} score={sku.uniqueness} />
                      {isConfirmed(sku.id) && <span className="confirmed-tag">Confirmada</span>}
                    </div>
                  </div>
                </div>
                <p className="muted">{sku.actionRationale}</p>
                <p className="uniq-callout">
                  <strong>Papel de uniqueness:</strong> {sku.uniquenessRole}{' '}
                  <span className="muted">
                    (
                    {sku.substituteCount === 0
                      ? 'sem substituto'
                      : `${sku.substituteCount} substituto(s)`}
                    )
                  </span>
                </p>
                <div className="alt-row">
                  <span className="muted tiny">Alternativas</span>
                  <div className="badge-row">
                    {sku.alternativeActions.map((alt) => (
                      <ActionBadge key={alt} value={alt} />
                    ))}
                  </div>
                </div>
                <div className="action-meta">
                  <span>
                    {sku.parentBrand} · {sku.brand}
                  </span>
                  <span>Score {sku.healthScore}</span>
                  <span>GMV {sku.gmv} MM</span>
                  <span>Papel {sku.strategicRole}</span>
                </div>
                {EXIT_ACTIONS.includes(sku.recommendedAction) && (
                  <ExitImpactLine sku={sku} onSimulate={() => openSimulation([sku.id])} />
                )}
              </div>
              <div className="action-card-side">
                <ActionBadge value={chosenFor(sku.id, sku.recommendedAction)} />
                <ActionDecisionPanel
                  sku={sku}
                  value={chosenFor(sku.id, sku.recommendedAction)}
                  suggested={sku.alternativeActions}
                  onChange={(action) =>
                    setChosenBySku((prev) => ({ ...prev, [sku.id]: action }))
                  }
                />
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}

function ExitImpactLine({ sku, onSimulate }: { sku: Sku; onSimulate: () => void }) {
  const impact = buildDeactivationImpact(sku)
  return (
    <div className="exit-impact-line">
      <p className="muted tiny">
        Recomendação automática · saída sugerida <strong>{impact.recommendedExitDate}</strong> ·
        alcance {impact.stockReachDays}d (promo ~{impact.stockReachWithPromoDays}d) · descarte{' '}
        {impact.discardTotalMm.toFixed(2)} MM · margem {impact.marginBurnMm.toFixed(2)} MM
      </p>
      <button type="button" className="text-link" onClick={onSimulate}>
        Simular este SKU →
      </button>
    </div>
  )
}
