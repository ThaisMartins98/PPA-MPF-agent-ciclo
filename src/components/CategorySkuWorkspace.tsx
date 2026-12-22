import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import iconFilter from '../assets/gport/icon-filter.svg'
import iconClose from '../assets/gport/icon-close.svg'
import iconSearch from '../assets/gport/icon-search.svg'
import { FloraAlert } from './dsgb/FloraAlert'
import { FloraButton } from './dsgb/FloraButton'
import { FloraCard } from './dsgb/FloraCard'
import { FloraCheckbox } from './dsgb/FloraCheckbox'
import { FloraInput } from './dsgb/FloraInput'
import { FloraModal } from './dsgb/FloraModal'
import { FloraMultiSelect } from './dsgb/FloraMultiSelect'
import { FloraSectionHead } from './dsgb/FloraSectionHead'
import { FloraSelect } from './dsgb/FloraSelect'
import { FloraTag } from './dsgb/FloraTag'
import { FloraToast } from './dsgb/FloraToast'
import { FloraTypography } from './dsgb/FloraTypography'
import { HealthBadge } from './Badges'
import { SkuDetailModal } from './SkuDetailModal'
import { SkuThumb } from './SkuThumb'
import {
  CYCLE_ACTIONS,
  cycleActionTone,
  cycleCategories,
  recommendedCycleAction,
  useCycle,
  type CycleAction,
} from '../context/CycleContext'
import { buildDeactivationImpact } from '../data/deactivationImpact'
import { familyOf, skus, type HealthClass } from '../data/mock'
import { strategicRoleMeta, strategicRoleOf } from '../data/strategicRole'

type Mode = 'review' | 'validation'
type TargetChoice = '' | 'suggested' | 'custom'

const nf = (n: number) => n.toLocaleString('pt-BR')
const formatMm = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MM`
const formatPct = (v: number) =>
  `${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`

function formatDateBr(iso: string) {
  const [y, m, d] = iso.split('-')
  return y && m && d ? `${d}/${m}/${y}` : iso
}

const HEALTH_OPTIONS: HealthClass[] = [
  'Exponencial',
  'Consolidada',
  'Sensível',
  'Subperformante',
  'Crítico',
  'Sem Dados',
]

export function CategorySkuWorkspace({
  mode,
  category,
}: {
  mode: Mode
  category: string
}) {
  const navigate = useNavigate()
  const {
    getCategoryState,
    getDecision,
    portfolioEffectiveAction,
    validationEffectiveAction,
    portfolioApprove,
    portfolioSuggest,
    portfolioReset,
    sendCategoryToValidation,
    categoryApprove,
    categorySuggest,
    categoryReset,
    sendCategoryToBriefing,
    isInBriefingOpening,
    adminConfig,
  } = useCycle()

  const catState = getCategoryState(category)
  const isReadOnly =
    mode === 'review' ? catState.reviewStatus === 'sent' : catState.validationStatus === 'sent'

  const [search, setSearch] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [parentBrands, setParentBrands] = useState<string[]>([])
  const [subBrands, setSubBrands] = useState<string[]>([])
  const [families, setFamilies] = useState<string[]>([])
  const [recoFilter, setRecoFilter] = useState<string[]>([])
  const [healthFilter, setHealthFilter] = useState<string[]>([])
  const [draft, setDraft] = useState({
    category,
    parentBrands: [] as string[],
    subBrands: [] as string[],
    families: [] as string[],
    recoFilter: [] as string[],
    healthFilter: [] as string[],
  })
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    if (!filtersOpen) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setFiltersOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [filtersOpen])

  function openFilterDrawer() {
    setDraft({
      category,
      parentBrands,
      subBrands,
      families,
      recoFilter,
      healthFilter,
    })
    setFiltersOpen(true)
  }

  function applyFilterDrawer() {
    if (draft.category !== category) {
      setParentBrands([])
      setSubBrands([])
      setFamilies([])
      setRecoFilter(draft.recoFilter)
      setHealthFilter(draft.healthFilter)
      setSelectedIds(new Set())
      setSentConfirmation(false)
      setFiltersOpen(false)
      navigate(
        `${mode === 'review' ? '/revisao' : '/validacao'}/${encodeURIComponent(draft.category)}`,
      )
      return
    }
    setParentBrands(draft.parentBrands)
    setSubBrands(draft.subBrands)
    setFamilies(draft.families)
    setRecoFilter(draft.recoFilter)
    setHealthFilter(draft.healthFilter)
    setFiltersOpen(false)
  }

  function clearAllFilters() {
    setParentBrands([])
    setSubBrands([])
    setFamilies([])
    setRecoFilter([])
    setHealthFilter([])
  }
  const [batchOpen, setBatchOpen] = useState(false)
  const [batchAction, setBatchAction] = useState<CycleAction>('Desativar')
  const [batchReason, setBatchReason] = useState('')
  const [pendingOverride, setPendingOverride] = useState<{
    skuId: string
    skuName: string
    fromAction: CycleAction
    toAction: CycleAction
  } | null>(null)
  const [overrideReason, setOverrideReason] = useState('')
  const [detailSkuId, setDetailSkuId] = useState<string | null>(null)

  const [sendModalOpen, setSendModalOpen] = useState(false)
  const [targetChoice, setTargetChoice] = useState<TargetChoice>('')
  const [customTarget, setCustomTarget] = useState('')
  const [sentConfirmation, setSentConfirmation] = useState(false)

  const categorySkus = useMemo(() => skus.filter((s) => s.category === category), [category])
  const effectiveOf = mode === 'review' ? portfolioEffectiveAction : validationEffectiveAction

  const filterOptions = useMemo(() => {
    const pbs = [...new Set(categorySkus.map((s) => s.parentBrand))].sort((a, b) =>
      a.localeCompare(b, 'pt-BR'),
    )
    const sbs = [...new Set(categorySkus.map((s) => s.brand))].sort((a, b) =>
      a.localeCompare(b, 'pt-BR'),
    )
    const fams = [...new Set(categorySkus.map((s) => familyOf(s)))].sort((a, b) =>
      a.localeCompare(b, 'pt-BR'),
    )
    return { pbs, sbs, fams }
  }, [categorySkus])

  const activeFilterCount =
    (parentBrands.length ? 1 : 0) +
    (subBrands.length ? 1 : 0) +
    (families.length ? 1 : 0) +
    (recoFilter.length ? 1 : 0) +
    (healthFilter.length ? 1 : 0)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return categorySkus.filter((s) => {
      if (q && !`${s.name} ${s.sku} ${s.brand} ${familyOf(s)}`.toLowerCase().includes(q)) {
        return false
      }
      if (parentBrands.length && !parentBrands.includes(s.parentBrand)) return false
      if (subBrands.length && !subBrands.includes(s.brand)) return false
      if (families.length && !families.includes(familyOf(s))) return false
      if (recoFilter.length && !recoFilter.includes(effectiveOf(s))) return false
      if (healthFilter.length && !healthFilter.includes(s.healthClass)) return false
      return true
    })
  }, [categorySkus, search, parentBrands, subBrands, families, recoFilter, healthFilter, effectiveOf])

  const impactMap = useMemo(() => {
    const m = new Map<string, ReturnType<typeof buildDeactivationImpact>>()
    for (const s of categorySkus) {
      m.set(s.id, buildDeactivationImpact(s))
    }
    return m
  }, [categorySkus])

  const macros = useMemo(() => {
    const gmv = filtered.reduce((a, s) => a + s.gmv, 0)
    const margin = gmv > 0 ? filtered.reduce((a, s) => a + s.gmv * s.margin, 0) / gmv : 0

    const baselineCounts: Record<CycleAction, number> = {
      Desativar: 0,
      Manter: 0,
      Acelerar: 0,
      Recuperar: 0,
    }
    const currentCounts: Record<CycleAction, number> = {
      Desativar: 0,
      Manter: 0,
      Acelerar: 0,
      Recuperar: 0,
    }

    let gmvAtRisk = 0
    let lossesTotal = 0
    let marginBurn = 0

    for (const s of filtered) {
      const baseAct =
        mode === 'review'
          ? recommendedCycleAction(s)
          : (getDecision(s).portfolioAction ?? recommendedCycleAction(s))
      const curAct = effectiveOf(s)
      baselineCounts[baseAct]++
      currentCounts[curAct]++

      if (curAct === 'Desativar') {
        const imp = impactMap.get(s.id)
        if (imp) {
          gmvAtRisk += imp.gmvAtRiskMm
          lossesTotal += imp.discardTotalMm
          marginBurn += imp.marginBurnMm
        }
      }
    }

    return {
      gmv,
      margin,
      activeCount: filtered.length,
      baselineCounts,
      currentCounts,
      suggestedTarget: filtered.length - currentCounts.Desativar,
      gmvAtRisk,
      lossesTotal,
      marginBurn,
    }
  }, [filtered, mode, getDecision, effectiveOf, impactMap])

  const fullCategorySummary = useMemo(() => {
    const counts: Record<CycleAction, number> = {
      Desativar: 0,
      Manter: 0,
      Acelerar: 0,
      Recuperar: 0,
    }
    let gmvAtRisk = 0
    let lossesTotal = 0
    let marginBurn = 0
    for (const s of categorySkus) {
      const act = effectiveOf(s)
      counts[act]++
      if (act === 'Desativar') {
        const imp = impactMap.get(s.id)
        if (imp) {
          gmvAtRisk += imp.gmvAtRiskMm
          lossesTotal += imp.discardTotalMm
          marginBurn += imp.marginBurnMm
        }
      }
    }
    return {
      totalSkus: categorySkus.length,
      suggestedTarget: categorySkus.length - counts.Desativar,
      counts,
      gmvAtRisk,
      lossesTotal,
      marginBurn,
    }
  }, [categorySkus, effectiveOf, impactMap])

  const doneCount = useMemo(() => {
    let count = 0
    for (const s of filtered) {
      const d = getDecision(s)
      const isDone =
        mode === 'review' ? d.portfolioStatus !== 'pending' : d.categoryStatus !== 'pending'
      if (isDone) count++
    }
    return count
  }, [filtered, getDecision, mode])

  const pendingDesativarCount = useMemo(() => {
    if (mode !== 'validation') return 0
    let count = 0
    for (const s of categorySkus) {
      if (isInBriefingOpening(s)) continue
      const d = getDecision(s)
      const baseline = d.portfolioAction ?? recommendedCycleAction(s)
      if (baseline === 'Desativar' && d.categoryStatus === 'pending') {
        count++
      }
    }
    return count
  }, [categorySkus, getDecision, isInBriefingOpening, mode])

  const shown = filtered
  const selectableShownIds = useMemo(
    () => shown.filter((s) => !isInBriefingOpening(s)).map((s) => s.id),
    [shown, isInBriefingOpening],
  )
  const selectedInView = selectableShownIds.filter((id) => selectedIds.has(id))
  const allShownSelected =
    selectableShownIds.length > 0 && selectedInView.length === selectableShownIds.length

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAllShown() {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allShownSelected) {
        for (const id of selectableShownIds) next.delete(id)
      } else {
        for (const id of selectableShownIds) next.add(id)
      }
      return next
    })
  }

  function approveIds(ids: string[]) {
    if (mode === 'review') portfolioApprove(ids)
    else categoryApprove(ids)
  }

  function suggestIds(ids: string[], action: CycleAction, reason?: string) {
    if (mode === 'review') portfolioSuggest(ids, action, reason)
    else categorySuggest(ids, action, reason)
  }

  function resetIds(ids: string[]) {
    if (mode === 'review') portfolioReset(ids)
    else categoryReset(ids)
  }

  const parsedCustomTarget = Number(customTarget)
  const resolvedTarget =
    targetChoice === 'suggested'
      ? fullCategorySummary.suggestedTarget
      : targetChoice === 'custom' &&
          customTarget.trim() !== '' &&
          Number.isFinite(parsedCustomTarget) &&
          parsedCustomTarget >= 0 &&
          parsedCustomTarget <= fullCategorySummary.totalSkus
        ? Math.round(parsedCustomTarget)
        : null

  function handleConfirmSend() {
    if (mode === 'review') {
      if (resolvedTarget == null) return
      sendCategoryToValidation(category, resolvedTarget)
      setSendModalOpen(false)
      setSentConfirmation(true)
    } else {
      sendCategoryToBriefing(category)
      setSendModalOpen(false)
      setSentConfirmation(true)
    }
  }

  const backPath = mode === 'review' ? '/revisao' : '/validacao'

  return (
    <div className="page dx-page">
      {/* Barra de etapa GPORT (← Voltar | ≡ Etapa: ... | Enviar →) */}
      <div className="gport-stage-strip">
        <div className="gport-stage-left">
          <FloraButton variant="secondary" size="sm" onClick={() => navigate(backPath)}>
            ← Voltar
          </FloraButton>
        </div>

        <div className="gport-stage-center">
          <span aria-hidden>≡</span>
          <span>
            {mode === 'review'
              ? 'Etapa: Revisão do recomendador'
              : 'Etapa: Validação do recomendador'}
          </span>
        </div>

        <div className="gport-stage-right">
          {isReadOnly ? (
            <FloraTag tone="positive">
              {mode === 'review' ? 'Enviado para categoria' : 'Enviado para briefing'}
            </FloraTag>
          ) : (
            <FloraButton
              variant="primary"
              size="sm"
              disabled={mode === 'validation' && pendingDesativarCount > 0}
              title={
                mode === 'validation' && pendingDesativarCount > 0
                  ? `Valide todos os SKUs recomendados para Desativar antes de enviar (${pendingDesativarCount === 1 ? 'falta 1 SKU' : `faltam ${pendingDesativarCount} SKUs`})`
                  : undefined
              }
              onClick={() => {
                setTargetChoice('')
                setCustomTarget('')
                setSendModalOpen(true)
              }}
            >
              {mode === 'review' ? 'Enviar para categoria →' : 'Enviar para briefing →'}
            </FloraButton>
          )}
        </div>
      </div>

      {/* Título DSGB + tag de editados + linha de macros */}
      <div>
        <div className="gport-page-head">
          <FloraTypography variant="heading" as="h2">
            {mode === 'review' ? 'Revisão do recomendador' : 'Validação do recomendador'}:{' '}
            {category}
          </FloraTypography>
          {doneCount > 0 ? (
            <FloraTag tone="positive">
              {nf(doneCount)}{' '}
              {mode === 'review'
                ? doneCount === 1
                  ? 'SKU revisado'
                  : 'SKUs revisados'
                : doneCount === 1
                  ? 'SKU validado'
                  : 'SKUs validados'}
            </FloraTag>
          ) : null}
        </div>
        <FloraTypography variant="caption" as="p">
          GMV: <strong>{formatMm(macros.gmv)}</strong> | Margem:{' '}
          <strong>{formatPct(macros.margin)}</strong> | SKUs ativos:{' '}
          <strong>{nf(macros.activeCount)}</strong>
          {mode === 'validation' && catState.definedTarget != null ? (
            <>
              {' '}
              | Target definido pelo Portfólio: <strong>{nf(catState.definedTarget)} SKUs</strong>
            </>
          ) : null}
        </FloraTypography>
      </div>

      {sentConfirmation ? (
        <FloraToast
          tone="positive"
          title={
            mode === 'review'
              ? 'Envio realizado para categoria'
              : 'Envio realizado para briefing'
          }
          onClose={() => setSentConfirmation(false)}
          action={
            mode === 'review' ? (
              <FloraButton
                variant="secondary"
                size="sm"
                onClick={() => navigate(`/validacao/${encodeURIComponent(category)}`)}
              >
                Abrir em Validação →
              </FloraButton>
            ) : (
              <FloraButton
                variant="secondary"
                size="sm"
                onClick={() => navigate('/briefing')}
              >
                Ir para Briefing →
              </FloraButton>
            )
          }
        >
          {mode === 'review' ? (
            <>
              A categoria <strong>{category}</strong> foi enviada para Validação com target de{' '}
              <strong>
                {nf(catState.definedTarget ?? fullCategorySummary.suggestedTarget)} SKUs ativos
              </strong>
              .
            </>
          ) : (
            <>
              Os <strong>{nf(fullCategorySummary.counts.Desativar)} SKUs</strong> sinalizados para
              desativação em <strong>{category}</strong> foram enviados para o módulo de Briefing.
            </>
          )}
        </FloraToast>
      ) : null}

      {/* Dados macros (GMV, Margem, SKUs ativos, Sugestão de target + impactos) */}
      <section className="gport-kpi-grid gport-kpi-grid--4" aria-label="Dados macros do recorte">
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">GMV do recorte</p>
          <p className="gport-kpi-value">{formatMm(macros.gmv)}</p>
          <p className="gport-kpi-hint">Margem média: {formatPct(macros.margin)}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">SKUs disponíveis → Meta da categoria</p>
          {(() => {
            const target = adminConfig.categoryTargets[category] ?? macros.suggestedTarget
            const availableAfter = macros.activeCount - macros.currentCounts.Desativar
            const overBy = availableAfter - target
            const fillPct =
              overBy >= 0
                ? 100
                : target > 0
                  ? Math.min(100, Math.round((availableAfter / target) * 100))
                  : 0
            return (
              <>
                <p className="gport-kpi-value">
                  {nf(availableAfter)}{' '}
                  <span style={{ fontSize: '0.95rem', fontWeight: 600, opacity: 0.7 }}>
                    / meta {nf(target)}
                  </span>
                </p>
                <div className="cycle-target-track" aria-hidden>
                  <div
                    className={`cycle-target-fill${overBy > 0 ? ' is-over' : ' is-hit'}`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
                <p className="gport-kpi-hint">
                  {overBy > 0 ? (
                    <>
                      <strong style={{ color: 'var(--flora-color-feedback-negative)' }}>
                        Acima da meta (+{nf(overBy)})
                      </strong>{' '}
                      · faltam desativar {nf(overBy)} {overBy === 1 ? 'SKU' : 'SKUs'}
                    </>
                  ) : overBy === 0 ? (
                    <>
                      <strong>Meta atingida ✓</strong> · {nf(macros.currentCounts.Desativar)} para
                      desativar de {nf(macros.activeCount)}
                    </>
                  ) : (
                    <>
                      <strong>Dentro da meta ✓</strong> · {nf(Math.abs(overBy))}{' '}
                      {Math.abs(overBy) === 1 ? 'SKU' : 'SKUs'} de folga
                    </>
                  )}
                </p>
              </>
            )
          })()}
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">GMV em risco (Desativar)</p>
          <p className="gport-kpi-value">{formatMm(macros.gmvAtRisk)}</p>
          <p className="gport-kpi-hint">Margem queimada: {formatMm(macros.marginBurn)}</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">Perdas (descarte + insumo)</p>
          <p className="gport-kpi-value">{formatMm(macros.lossesTotal)}</p>
          <p className="gport-kpi-hint">
            Sobre {nf(macros.currentCounts.Desativar)} SKUs marcados como Desativar
          </p>
        </article>
      </section>

      {/* Contagem geral no topo das 4 ações com delta em tempo real */}
      <section className="cycle-action-counters" aria-label="Contagem das ações na tela">
        {CYCLE_ACTIONS.map((action) => {
          const cur = macros.currentCounts[action]
          const base = macros.baselineCounts[action]
          const delta = cur - base
          return (
            <div key={action} className="cycle-counter-pill">
              <FloraTag tone={cycleActionTone(action)}>{action}</FloraTag>
              <strong className="cycle-counter-num">{nf(cur)}</strong>
              {delta !== 0 ? (
                <span className={`cycle-counter-delta ${delta > 0 ? 'is-up' : 'is-down'}`}>
                  {delta > 0 ? `+${delta}` : delta} (era {nf(base)})
                </span>
              ) : (
                <span className="muted tiny">sem alteração</span>
              )}
            </div>
          )
        })}
      </section>

      {/* Card DSGB com Barra de ferramentas GPORT + Tabela */}
      <FloraCard className="stack-sm">
        <FloraSectionHead
          as="h3"
          title="SKUs da categoria"
          description={`Total de ${nf(filtered.length)} linhas`}
        />

        <div className="recorte-bar" style={{ margin: 0 }}>
          <div className="recorte-strip">
            <div className="recorte-strip-main">
              <form
                className="recorte-search"
                onSubmit={(e) => e.preventDefault()}
                role="search"
              >
                <label htmlFor="ws-sku-search" className="sr-only">
                  Buscar SKU
                </label>
                <input
                  id="ws-sku-search"
                  type="search"
                  className="recorte-search-input"
                  placeholder="Buscar:"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoComplete="off"
                />
                <button type="submit" className="recorte-search-btn" aria-label="Buscar">
                  <span className="recorte-icon">
                    <img src={iconSearch} alt="" />
                  </span>
                </button>
              </form>

              <p className="recorte-summary" aria-live="polite">
                <strong>
                  Exibindo {nf(shown.length)} de {nf(categorySkus.length)} SKUs
                </strong>
              </p>
            </div>

            <div className="gport-toolbar-right">
              {!isReadOnly ? (
                <>
                  <FloraButton
                    variant="secondary"
                    size="sm"
                    disabled={selectedIds.size === 0}
                    onClick={() => {
                      approveIds([...selectedIds])
                      setSelectedIds(new Set())
                    }}
                  >
                    Aceitar recomendação em lote
                    {selectedIds.size > 0 ? ` (${selectedIds.size})` : ''}
                  </FloraButton>
                  <FloraButton
                    variant={selectedIds.size > 0 ? 'primary' : 'neutral'}
                    size="sm"
                    disabled={selectedIds.size === 0}
                    onClick={() => setBatchOpen((v) => !v)}
                  >
                    Alterar em lote
                  </FloraButton>
                </>
              ) : null}

              <button
                type="button"
                className={`recorte-filter-btn${filtersOpen || activeFilterCount > 0 ? ' is-on' : ''}`}
                aria-expanded={filtersOpen}
                aria-controls="ws-filter-drawer"
                onClick={openFilterDrawer}
              >
                Filtrar{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                <span className="recorte-icon">
                  <img src={iconFilter} alt="" />
                </span>
              </button>
            </div>
          </div>

          {activeFilterCount > 0 ? (
            <div className="recorte-chips" aria-label="Filtros ativos">
              {parentBrands.map((v) => (
                <button
                  key={`pb:${v}`}
                  type="button"
                  className="recorte-chip"
                  onClick={() => setParentBrands((prev) => prev.filter((x) => x !== v))}
                >
                  <span>Marca-mãe: {v}</span>
                  <span aria-hidden>×</span>
                </button>
              ))}
              {subBrands.map((v) => (
                <button
                  key={`sb:${v}`}
                  type="button"
                  className="recorte-chip"
                  onClick={() => setSubBrands((prev) => prev.filter((x) => x !== v))}
                >
                  <span>Submarca: {v}</span>
                  <span aria-hidden>×</span>
                </button>
              ))}
              {families.map((v) => (
                <button
                  key={`fam:${v}`}
                  type="button"
                  className="recorte-chip"
                  onClick={() => setFamilies((prev) => prev.filter((x) => x !== v))}
                >
                  <span>Família: {v}</span>
                  <span aria-hidden>×</span>
                </button>
              ))}
              {recoFilter.map((v) => (
                <button
                  key={`rec:${v}`}
                  type="button"
                  className="recorte-chip"
                  onClick={() => setRecoFilter((prev) => prev.filter((x) => x !== v))}
                >
                  <span>Recomendação: {v}</span>
                  <span aria-hidden>×</span>
                </button>
              ))}
              {healthFilter.map((v) => (
                <button
                  key={`hlt:${v}`}
                  type="button"
                  className="recorte-chip"
                  onClick={() => setHealthFilter((prev) => prev.filter((x) => x !== v))}
                >
                  <span>Saúde: {v}</span>
                  <span aria-hidden>×</span>
                </button>
              ))}
              <button type="button" className="recorte-clear" onClick={clearAllFilters}>
                Limpar filtros
              </button>
            </div>
          ) : null}
        </div>

        {/* Gaveta lateral de filtros (mesmo componente/padrão do Diagnóstico) */}
        {filtersOpen ? (
          <div
            className="recorte-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) setFiltersOpen(false)
            }}
          >
            <aside
              id="ws-filter-drawer"
              className="recorte-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ws-filter-drawer-title"
            >
              <header className="recorte-drawer-head">
                <h2 id="ws-filter-drawer-title">Filtrar</h2>
                <button
                  type="button"
                  className="recorte-drawer-close"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Fechar"
                >
                  <span className="recorte-icon recorte-icon--lg">
                    <img src={iconClose} alt="" />
                  </span>
                </button>
              </header>

              <div className="recorte-drawer-body">
                <p className="recorte-drawer-section">Recorte da categoria</p>
                <FloraSelect
                  id="ws-category"
                  label="Categoria"
                  value={draft.category}
                  options={cycleCategories.map((c) => ({ value: c, label: c }))}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      category: e.target.value,
                      parentBrands: [],
                      subBrands: [],
                      families: [],
                    }))
                  }
                />
                <FloraMultiSelect
                  id="ws-parent-brand"
                  label="Marca-mãe"
                  placeholder="Selecione uma ou mais"
                  options={filterOptions.pbs.map((v) => ({ value: v, label: v }))}
                  value={draft.parentBrands}
                  onChange={(next) => setDraft((prev) => ({ ...prev, parentBrands: next }))}
                />
                <FloraMultiSelect
                  id="ws-subbrand"
                  label="Submarca"
                  placeholder="Selecione uma ou mais"
                  options={filterOptions.sbs.map((v) => ({ value: v, label: v }))}
                  value={draft.subBrands}
                  onChange={(next) => setDraft((prev) => ({ ...prev, subBrands: next }))}
                />
                <FloraMultiSelect
                  id="ws-family"
                  label="Família"
                  placeholder="Selecione uma ou mais"
                  options={filterOptions.fams.map((v) => ({ value: v, label: v }))}
                  value={draft.families}
                  onChange={(next) => setDraft((prev) => ({ ...prev, families: next }))}
                />
                <FloraMultiSelect
                  id="ws-reco"
                  label="Recomendação"
                  placeholder="Selecione uma ou mais"
                  options={CYCLE_ACTIONS.map((v) => ({ value: v, label: v }))}
                  value={draft.recoFilter}
                  onChange={(next) => setDraft((prev) => ({ ...prev, recoFilter: next }))}
                />
                <FloraMultiSelect
                  id="ws-health"
                  label="Saúde"
                  placeholder="Selecione uma ou mais"
                  options={HEALTH_OPTIONS.map((v) => ({ value: v, label: v }))}
                  value={draft.healthFilter}
                  onChange={(next) => setDraft((prev) => ({ ...prev, healthFilter: next }))}
                />
              </div>

              <footer className="recorte-drawer-foot">
                <FloraButton
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      parentBrands: [],
                      subBrands: [],
                      families: [],
                      recoFilter: [],
                      healthFilter: [],
                    }))
                  }
                >
                  Limpar filtros
                </FloraButton>
                <FloraButton type="button" variant="primary" size="md" onClick={applyFilterDrawer}>
                  Aplicar filtros
                </FloraButton>
              </footer>
            </aside>
          </div>
        ) : null}

        {/* Painel de Alterar em lote quando acionado */}
        {!isReadOnly && batchOpen && selectedIds.size > 0 ? (
          <div className="cycle-batch-bar" role="region" aria-label="Alterar recomendação em lote">
            <strong className="cycle-batch-count">
              {nf(selectedIds.size)}{' '}
              {selectedIds.size === 1 ? 'SKU selecionado' : 'SKUs selecionados'}
            </strong>
            <div className="cycle-batch-suggest">
              <select
                aria-label="Selecionar recomendação em lote"
                className="flora-select cycle-inline-select"
                value={batchAction}
                onChange={(e) => setBatchAction(e.target.value as CycleAction)}
              >
                {CYCLE_ACTIONS.map((a) => (
                  <option key={a} value={a}>
                    Definir: {a}
                  </option>
                ))}
              </select>
              <input
                type="text"
                aria-label={
                  mode === 'validation'
                    ? 'Motivo da troca em lote (obrigatório)'
                    : 'Motivo da troca em lote (opcional)'
                }
                className="flora-input cycle-batch-reason"
                placeholder={
                  mode === 'validation'
                    ? 'Descreva o motivo da troca (obrigatório)...'
                    : 'Descreva o motivo da troca (opcional)...'
                }
                value={batchReason}
                onChange={(e) => setBatchReason(e.target.value)}
              />
              <FloraButton
                variant="primary"
                size="sm"
                disabled={mode === 'validation' && !batchReason.trim()}
                onClick={() => {
                  suggestIds([...selectedIds], batchAction, batchReason)
                  setSelectedIds(new Set())
                  setBatchReason('')
                  setBatchOpen(false)
                }}
              >
                Aplicar em lote
              </FloraButton>
              <FloraButton
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedIds(new Set())
                  setBatchReason('')
                  setBatchOpen(false)
                }}
              >
                Cancelar
              </FloraButton>
            </div>
          </div>
        ) : null}

        {/* Planilha GPORT com coluna de ações flutuante à direita */}
        {shown.length === 0 ? (
          <FloraAlert tone="info" title="Nenhum SKU encontrado neste filtro">
            Ajuste os filtros ou a busca acima para visualizar os SKUs da categoria.
          </FloraAlert>
        ) : (
          <div className="flora-table-wrap flora-table-wrap--sticky">
            <table className="flora-table">
              <thead>
                <tr>
                  {!isReadOnly ? (
                    <th className="col-check">
                      <FloraCheckbox
                        aria-label="Selecionar todos os SKUs visíveis"
                        checked={allShownSelected}
                        onChange={toggleAllShown}
                      />
                    </th>
                  ) : null}
                  <th>SKU</th>
                  <th>ID do SKU</th>
                  <th>Saúde</th>
                  <th>Papel estratégico</th>
                  <th className="col-num">GMV</th>
                  {mode === 'review' ? (
                    <>
                      <th>Recomendação do modelo</th>
                      <th>Proposta de Portfólio</th>
                    </>
                  ) : (
                    <>
                      <th>Ação recomendada</th>
                      <th>Proposta Categoria</th>
                    </>
                  )}
                  <th className="col-num">GMV em risco</th>
                  <th className="col-num">Margem</th>
                  <th>Data alvo / saída</th>
                  <th className="col-actions-sticky">Ações</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((sku) => {
                  const reco = recommendedCycleAction(sku)
                  const d = getDecision(sku)
                  const baselineAction =
                    mode === 'review' ? reco : (d.portfolioAction ?? reco)
                  const otherActions = CYCLE_ACTIONS.filter((a) => a !== baselineAction)
                  const imp = impactMap.get(sku.id)
                  const isBriefingLocked = isInBriefingOpening(sku)
                  const checked = !isBriefingLocked && selectedIds.has(sku.id)
                  const isAccepted =
                    mode === 'review'
                      ? d.portfolioStatus === 'approved'
                      : d.categoryStatus === 'approved'
                  const isSuggested =
                    mode === 'review'
                      ? d.portfolioStatus === 'suggested'
                      : d.categoryStatus === 'suggested'
                  const dropdownValue = isSuggested
                    ? ((mode === 'review' ? d.portfolioAction : d.categoryAction) ?? '')
                    : ''
                  const rowCls = [
                    checked ? 'is-selected' : '',
                    isSuggested ? 'is-edited' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')

                  return (
                    <tr key={sku.id} className={rowCls || undefined}>
                      {!isReadOnly ? (
                        <td className="col-check">
                          <FloraCheckbox
                            aria-label={`Selecionar ${sku.name}`}
                            checked={checked}
                            disabled={isBriefingLocked}
                            onChange={() => {
                              if (!isBriefingLocked) toggleOne(sku.id)
                            }}
                          />
                        </td>
                      ) : null}
                      <td>
                        <div className="sim-sku-cell">
                          <SkuThumb sku={sku} size={34} />
                          <div className="sim-sku-main">
                            <strong>{sku.name}</strong>
                            <span className="muted tiny">
                              {sku.brand} · {familyOf(sku)}
                            </span>
                            {isBriefingLocked ? (
                              <div style={{ marginTop: 4 }}>
                                <FloraTag tone="info">Em abertura de briefing</FloraTag>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="col-code">{sku.sku}</td>
                      <td>
                        <div className="gport-health-cell">
                          <HealthBadge value={sku.healthClass} />
                          <button
                            type="button"
                            className="gport-eye-btn"
                            title="Analisar recomendação"
                            aria-label={`Analisar recomendação de ${sku.name}`}
                            onClick={() => setDetailSkuId(sku.id)}
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>
                        </div>
                      </td>
                      <td className="col-nowrap">
                        {(() => {
                          const role = strategicRoleOf(sku)
                          return (
                            <FloraTag tone={strategicRoleMeta[role].tone}>{role}</FloraTag>
                          )
                        })()}
                      </td>
                      <td className="col-num">{formatMm(sku.gmv)}</td>
                      {mode === 'review' ? (
                        <>
                          <td>
                            <FloraTag tone={cycleActionTone(reco)}>{reco}</FloraTag>
                          </td>
                          <td>
                            {d.portfolioAction ? (
                              <FloraTag tone={cycleActionTone(d.portfolioAction)}>
                                {d.portfolioAction}
                              </FloraTag>
                            ) : (
                              <span className="muted">-</span>
                            )}
                          </td>
                        </>
                      ) : (
                        <>
                          <td>
                            <FloraTag tone={cycleActionTone(baselineAction)}>
                              {baselineAction}
                            </FloraTag>
                          </td>
                          <td>
                            {d.categoryAction ? (
                              <FloraTag tone={cycleActionTone(d.categoryAction)}>
                                {d.categoryAction}
                              </FloraTag>
                            ) : (
                              <span className="muted">-</span>
                            )}
                          </td>
                        </>
                      )}
                      <td className="col-num">{imp ? formatMm(imp.gmvAtRiskMm) : '—'}</td>
                      <td className="col-num">{formatPct(sku.margin)}</td>
                      <td className="col-nowrap">
                        {imp ? formatDateBr(imp.recommendedExitDate) : '—'}
                      </td>
                      <td className="col-actions-sticky">
                        <div className="cycle-row-actions">
                          {!isReadOnly ? (
                            <>
                              <FloraButton
                                variant={isAccepted ? 'primary' : 'secondary'}
                                size="sm"
                                disabled={isBriefingLocked}
                                title={
                                  isBriefingLocked
                                    ? 'Ações bloqueadas: SKU em abertura de briefing'
                                    : undefined
                                }
                                aria-pressed={isAccepted}
                                onClick={() =>
                                  isAccepted ? resetIds([sku.id]) : approveIds([sku.id])
                                }
                              >
                                {isAccepted ? '✓ ' : ''}Aceitar recomendação
                              </FloraButton>
                              <select
                                aria-label={`Alterar recomendação de ${sku.name}`}
                                className="flora-select cycle-inline-select"
                                value={dropdownValue}
                                disabled={isBriefingLocked}
                                title={
                                  isBriefingLocked
                                    ? 'Ações bloqueadas: SKU em abertura de briefing'
                                    : undefined
                                }
                                onChange={(e) => {
                                  const val = e.target.value
                                  if (!val) {
                                    resetIds([sku.id])
                                  } else {
                                    const existingReason =
                                      mode === 'review' ? d.portfolioReason : d.categoryReason
                                    setOverrideReason(existingReason ?? '')
                                    setPendingOverride({
                                      skuId: sku.id,
                                      skuName: sku.name,
                                      fromAction: baselineAction,
                                      toAction: val as CycleAction,
                                    })
                                  }
                                }}
                              >
                                <option value="">Outra ação...</option>
                                {otherActions.map((a) => (
                                  <option key={a} value={a}>
                                    {a}
                                  </option>
                                ))}
                              </select>
                            </>
                          ) : (
                            <span className="muted tiny">Enviado</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </FloraCard>

      {/* Modal de envio GPORT */}
      {sendModalOpen ? (
        <FloraModal
          size="lg"
          title={
            mode === 'review'
              ? `Enviar ${category} para categoria`
              : `Enviar ${category} para briefing`
          }
          onClose={() => setSendModalOpen(false)}
          footer={
            <>
              <FloraButton variant="secondary" onClick={() => setSendModalOpen(false)}>
                Voltar
              </FloraButton>
              <FloraButton
                variant="primary"
                disabled={mode === 'review' && resolvedTarget == null}
                onClick={handleConfirmSend}
              >
                {mode === 'review' ? 'Enviar para categoria' : 'Enviar para briefing'}
              </FloraButton>
            </>
          }
        >
          <div className="stack-md">
            <p className="muted" style={{ margin: 0 }}>
              Resumo das ações e impactos previstos para <strong>{category}</strong> (
              {nf(fullCategorySummary.totalSkus)} SKUs ativos):
            </p>

            <div className="cycle-modal-summary">
              {CYCLE_ACTIONS.map((a) => (
                <div key={a} className="cycle-modal-stat">
                  <FloraTag tone={cycleActionTone(a)}>{a}</FloraTag>
                  <strong>{nf(fullCategorySummary.counts[a])} SKUs</strong>
                </div>
              ))}
            </div>

            <div className="cycle-modal-impacts">
              <div>
                <span className="muted tiny">GMV em risco</span>
                <strong>{formatMm(fullCategorySummary.gmvAtRisk)}</strong>
              </div>
              <div>
                <span className="muted tiny">Perdas (descarte + insumo)</span>
                <strong>{formatMm(fullCategorySummary.lossesTotal)}</strong>
              </div>
              <div>
                <span className="muted tiny">Margem queimada</span>
                <strong>{formatMm(fullCategorySummary.marginBurn)}</strong>
              </div>
            </div>

            {mode === 'review' ? (
              <div className="cycle-modal-target-box">
                <FloraAlert
                  tone="info"
                  title={`Target sugerido pelo recomendador: ${nf(fullCategorySummary.suggestedTarget)} SKUs ativos`}
                >
                  Baseado nos {nf(fullCategorySummary.counts.Desativar)} SKUs marcados como
                  Desativar nesta revisão. Defina o target abaixo para liberar o envio.
                </FloraAlert>

                <FloraSelect
                  id="modal-target-choice"
                  label="Target para a categoria (obrigatório)"
                  value={targetChoice}
                  options={[
                    { value: '', label: 'Selecione uma opção...' },
                    {
                      value: 'suggested',
                      label: `Usar target sugerido (${nf(fullCategorySummary.suggestedTarget)} SKUs ativos)`,
                    },
                    { value: 'custom', label: 'Outro (definir manualmente)' },
                  ]}
                  onChange={(e) => setTargetChoice(e.target.value as TargetChoice)}
                />

                {targetChoice === 'custom' ? (
                  <FloraInput
                    id="modal-target-custom"
                    label="Target customizado (SKUs ativos ao final)"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={fullCategorySummary.totalSkus}
                    placeholder={`Entre 0 e ${nf(fullCategorySummary.totalSkus)}`}
                    value={customTarget}
                    onChange={(e) => setCustomTarget(e.target.value)}
                  />
                ) : null}
              </div>
            ) : (
              <FloraAlert
                tone="warning"
                title={`${nf(fullCategorySummary.counts.Desativar)} SKUs serão enviados para abertura de briefing de desativação`}
              >
                Ao confirmar, esses SKUs aparecerão em{' '}
                <strong>Briefing → Desativações pendentes</strong> para preenchimento do formulário
                de desativação.
              </FloraAlert>
            )}
          </div>
        </FloraModal>
      ) : null}

      {/* Modal flutuante de motivo da troca de ação */}
      {pendingOverride ? (
        <FloraModal
          size="md"
          title="Motivo da troca de recomendação"
          onClose={() => {
            setPendingOverride(null)
            setOverrideReason('')
          }}
          footer={
            <>
              <FloraButton
                variant="secondary"
                onClick={() => {
                  setPendingOverride(null)
                  setOverrideReason('')
                }}
              >
                Cancelar
              </FloraButton>
              <FloraButton
                variant="primary"
                disabled={mode === 'validation' && !overrideReason.trim()}
                onClick={() => {
                  suggestIds([pendingOverride.skuId], pendingOverride.toAction, overrideReason)
                  setPendingOverride(null)
                  setOverrideReason('')
                }}
              >
                Confirmar troca
              </FloraButton>
            </>
          }
        >
          <div className="stack-md">
            <p className="muted" style={{ margin: 0 }}>
              <strong>{pendingOverride.skuName}</strong>
            </p>
            <div className="cycle-override-summary">
              <FloraTag tone={cycleActionTone(pendingOverride.fromAction)}>
                {pendingOverride.fromAction}
              </FloraTag>
              <span aria-hidden>→</span>
              <FloraTag tone={cycleActionTone(pendingOverride.toAction)}>
                {pendingOverride.toAction}
              </FloraTag>
            </div>
            <div className="flora-field">
              <label htmlFor="override-reason-input" className="flora-field-label">
                {mode === 'validation'
                  ? 'Motivo da troca (obrigatório)'
                  : 'Motivo da troca (opcional)'}
              </label>
              <textarea
                id="override-reason-input"
                className="flora-textarea"
                rows={4}
                placeholder={
                  mode === 'validation'
                    ? 'Descreva o motivo para alterar a recomendação deste SKU...'
                    : 'Se desejar, registre o motivo da troca de recomendação...'
                }
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                autoFocus
              />
            </div>
          </div>
        </FloraModal>
      ) : null}

      <SkuDetailModal
        skuId={detailSkuId}
        onClose={() => setDetailSkuId(null)}
        onOpenSku={(id) => setDetailSkuId(id)}
      />
    </div>
  )
}
