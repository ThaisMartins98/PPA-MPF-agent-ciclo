import { useMemo, useState } from 'react'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraCard } from '../components/dsgb/FloraCard'
import { FloraInput } from '../components/dsgb/FloraInput'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { FloraTag } from '../components/dsgb/FloraTag'
import { FloraToast } from '../components/dsgb/FloraToast'
import { FloraTypography } from '../components/dsgb/FloraTypography'
import {
  buildDefaultAdminConfig,
  cycleCategories,
  LAUNCH_YEARS,
  useCycle,
  type AdminConfig,
  type LaunchYear,
} from '../context/CycleContext'
import { skus } from '../data/mock'

const nf = (n: number) => n.toLocaleString('pt-BR')

function parseNonNegInt(raw: string): number {
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.round(n)
}

function cloneConfig(cfg: AdminConfig): AdminConfig {
  const categoryLaunchesByYear: Record<string, Record<LaunchYear, number>> = {}
  for (const cat of cycleCategories) {
    categoryLaunchesByYear[cat] = {
      '2027': cfg.categoryLaunchesByYear[cat]?.['2027'] ?? 0,
      '2028': cfg.categoryLaunchesByYear[cat]?.['2028'] ?? 0,
      '2029': cfg.categoryLaunchesByYear[cat]?.['2029'] ?? 0,
    }
  }
  return {
    totalPortfolioTarget: cfg.totalPortfolioTarget,
    totalPlannedLaunchesByYear: { ...cfg.totalPlannedLaunchesByYear },
    categoryTargets: { ...cfg.categoryTargets },
    categoryLaunchesByYear,
  }
}

/** Painel administrativo: parametrização de target futuro e lançamentos planejados por ano (2027–2029). */
export function AdminPanelPage() {
  const { adminConfig, updateAdminConfig } = useCycle()
  const [draft, setDraft] = useState<AdminConfig>(() => cloneConfig(adminConfig))
  const [savedToast, setSavedToast] = useState(false)
  const [autoAdjustMsg, setAutoAdjustMsg] = useState<string | null>(null)

  const activeByCategory = useMemo(() => {
    const map: Record<string, number> = {}
    for (const cat of cycleCategories) {
      map[cat] = skus.filter((s) => s.category === cat).length
    }
    return map
  }, [])

  const sumCategoryTargets = useMemo(
    () => cycleCategories.reduce((acc, cat) => acc + (draft.categoryTargets[cat] ?? 0), 0),
    [draft.categoryTargets],
  )

  const sumCategoryLaunchesByYear = useMemo(() => {
    const out: Record<LaunchYear, number> = { '2027': 0, '2028': 0, '2029': 0 }
    for (const cat of cycleCategories) {
      for (const y of LAUNCH_YEARS) {
        out[y] += draft.categoryLaunchesByYear[cat]?.[y] ?? 0
      }
    }
    return out
  }, [draft.categoryLaunchesByYear])

  const totalGlobalLaunches3y = LAUNCH_YEARS.reduce(
    (acc, y) => acc + (draft.totalPlannedLaunchesByYear[y] ?? 0),
    0,
  )

  const targetDiff = sumCategoryTargets - draft.totalPortfolioTarget

  function handleSave() {
    updateAdminConfig(cloneConfig(draft))
    setSavedToast(true)
  }

  function handleReset() {
    const defaults = buildDefaultAdminConfig()
    setDraft(cloneConfig(defaults))
    updateAdminConfig(defaults)
    setSavedToast(true)
  }

  return (
    <div className="page dx-page">
      <div className="gport-page-head" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div>
          <FloraTypography variant="heading" as="h2">
            Painel administrativo
          </FloraTypography>
          <FloraTypography variant="caption" as="p">
            Parametrize o target de portfólio futuro e os lançamentos planejados para cada um dos
            próximos 3 anos (2027, 2028 e 2029), no total e por categoria.
          </FloraTypography>
        </div>

        <div className="gport-toolbar-right">
          <FloraButton variant="secondary" size="sm" onClick={handleReset}>
            Restaurar padrão
          </FloraButton>
          <FloraButton variant="primary" size="sm" onClick={handleSave}>
            Salvar parâmetros
          </FloraButton>
        </div>
      </div>

      {savedToast ? (
        <FloraToast
          tone="positive"
          title="Parâmetros salvos com sucesso"
          onClose={() => setSavedToast(false)}
        >
          Target total de <strong>{nf(draft.totalPortfolioTarget)} SKUs</strong> e{' '}
          <strong>{nf(totalGlobalLaunches3y)} lançamentos</strong> distribuídos em 2027–2029 foram
          atualizados.
        </FloraToast>
      ) : null}

      {autoAdjustMsg ? (
        <FloraToast
          tone="info"
          title="Total ajustado automaticamente"
          onClose={() => setAutoAdjustMsg(null)}
        >
          {autoAdjustMsg}
        </FloraToast>
      ) : null}

      {/* Parâmetros globais */}
      <FloraCard className="stack-md">
        <FloraSectionHead
          as="h3"
          title="Parâmetros globais do portfólio futuro"
          description="Defina o target consolidado de SKUs ativos e a quantidade total de lançamentos planejados para cada ano (2027, 2028 e 2029)."
        />

        <div className="admin-global-grid">
          <div className="admin-global-box">
            <FloraInput
              id="admin-total-target"
              label="Target total de portfólio futuro (SKUs ativos)"
              type="number"
              inputMode="numeric"
              min={0}
              value={String(draft.totalPortfolioTarget)}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  totalPortfolioTarget: parseNonNegInt(e.target.value),
                }))
              }
            />
            <div className="admin-sum-row">
              <span className="muted tiny">
                Soma dos targets por categoria: <strong>{nf(sumCategoryTargets)} SKUs</strong>
              </span>
              <FloraTag tone={targetDiff === 0 ? 'positive' : 'warning'}>
                {targetDiff === 0
                  ? 'Alinhado ao total'
                  : targetDiff > 0
                    ? `+${nf(targetDiff)} acima do total`
                    : `${nf(targetDiff)} abaixo do total`}
              </FloraTag>
            </div>
          </div>

          <div className="admin-global-box">
            <div className="admin-sum-row">
              <strong style={{ fontSize: '0.875rem' }}>
                Lançamentos totais planejados por ano
              </strong>
              <span className="muted tiny">
                Total 3 anos: <strong>{nf(totalGlobalLaunches3y)}</strong>
              </span>
            </div>

            <div className="admin-years-grid">
              {LAUNCH_YEARS.map((year) => {
                const totalForYear = draft.totalPlannedLaunchesByYear[year] ?? 0
                const diff = sumCategoryLaunchesByYear[year] - totalForYear
                return (
                  <div key={year} className="stack-xs">
                    <FloraInput
                      id={`admin-total-launches-${year}`}
                      label={`Ano ${year}`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={String(totalForYear)}
                      onChange={(e) => {
                        const val = parseNonNegInt(e.target.value)
                        setDraft((prev) => ({
                          ...prev,
                          totalPlannedLaunchesByYear: {
                            ...prev.totalPlannedLaunchesByYear,
                            [year]: val,
                          },
                        }))
                      }}
                    />
                    <span className="muted tiny">
                      Soma cat.: <strong>{nf(sumCategoryLaunchesByYear[year])}</strong>
                      {diff !== 0 ? ` (${diff > 0 ? `+${diff}` : diff})` : ' ✓'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </FloraCard>

      {/* Parâmetros por categoria */}
      <FloraCard className="stack-sm">
        <FloraSectionHead
          as="h3"
          title="Target e lançamentos por categoria"
          description="Informe o target de SKUs ativos e os lançamentos planejados em 2027, 2028 e 2029 para cada categoria."
        />

        <div className="flora-table-wrap">
          <table className="flora-table">
            <thead>
              <tr>
                <th>Categoria</th>
                <th className="col-num">SKUs ativos hoje</th>
                <th>Target da categoria (SKUs)</th>
                <th>Lançamentos 2027</th>
                <th>Lançamentos 2028</th>
                <th>Lançamentos 2029</th>
                <th className="col-num">Total 3 anos</th>
              </tr>
            </thead>
            <tbody>
              {cycleCategories.map((cat) => {
                const catYears = draft.categoryLaunchesByYear[cat] ?? {
                  '2027': 0,
                  '2028': 0,
                  '2029': 0,
                }
                const catTotal3y = LAUNCH_YEARS.reduce((acc, y) => acc + (catYears[y] ?? 0), 0)
                return (
                  <tr key={cat}>
                    <td>
                      <strong>{cat}</strong>
                    </td>
                    <td className="col-num">{nf(activeByCategory[cat] ?? 0)}</td>
                    <td>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        aria-label={`Target da categoria ${cat}`}
                        className="flora-input admin-cell-input"
                        value={draft.categoryTargets[cat] ?? 0}
                        onChange={(e) => {
                          const val = parseNonNegInt(e.target.value)
                          setDraft((prev) => {
                            const nextTargets = { ...prev.categoryTargets, [cat]: val }
                            const nextSum = cycleCategories.reduce(
                              (acc, c) => acc + (nextTargets[c] ?? 0),
                              0,
                            )
                            if (nextSum !== prev.totalPortfolioTarget) {
                              setAutoAdjustMsg(
                                `O Target total de portfólio futuro foi atualizado automaticamente para ${nf(nextSum)} SKUs para corresponder à soma das categorias.`,
                              )
                            }
                            return {
                              ...prev,
                              categoryTargets: nextTargets,
                              totalPortfolioTarget: nextSum,
                            }
                          })
                        }}
                      />
                    </td>
                    {LAUNCH_YEARS.map((year) => (
                      <td key={year}>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          aria-label={`Lançamentos ${year} para ${cat}`}
                          className="flora-input admin-cell-input admin-cell-input--sm"
                          value={catYears[year] ?? 0}
                          onChange={(e) => {
                            const val = parseNonNegInt(e.target.value)
                            setDraft((prev) => {
                              const nextByYear = {
                                ...prev.categoryLaunchesByYear,
                                [cat]: {
                                  ...(prev.categoryLaunchesByYear[cat] ?? {
                                    '2027': 0,
                                    '2028': 0,
                                    '2029': 0,
                                  }),
                                  [year]: val,
                                },
                              }
                              const nextYearSum = cycleCategories.reduce(
                                (acc, c) => acc + (nextByYear[c]?.[year] ?? 0),
                                0,
                              )
                              if (nextYearSum !== prev.totalPlannedLaunchesByYear[year]) {
                                setAutoAdjustMsg(
                                  `O total de lançamentos de ${year} foi atualizado automaticamente para ${nf(nextYearSum)} para corresponder à soma das categorias.`,
                                )
                              }
                              return {
                                ...prev,
                                categoryLaunchesByYear: nextByYear,
                                totalPlannedLaunchesByYear: {
                                  ...prev.totalPlannedLaunchesByYear,
                                  [year]: nextYearSum,
                                },
                              }
                            })
                          }}
                        />
                      </td>
                    ))}
                    <td className="col-num">
                      <strong>{nf(catTotal3y)}</strong>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </FloraCard>
    </div>
  )
}
