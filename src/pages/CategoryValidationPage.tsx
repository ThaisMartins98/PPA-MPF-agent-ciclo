import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import iconSearch from '../assets/gport/icon-search.svg'
import { FloraAlert } from '../components/dsgb/FloraAlert'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraCard } from '../components/dsgb/FloraCard'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { FloraTabs } from '../components/dsgb/FloraTabs'
import { CategorySkuWorkspace } from '../components/CategorySkuWorkspace'
import { cycleCategories, useCycle } from '../context/CycleContext'
import { skus } from '../data/mock'

type ListTab = 'pendentes' | 'rascunhos' | 'historico'

const nf = (n: number) => n.toLocaleString('pt-BR')
const formatMm = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MM`
const formatPct = (v: number) =>
  `${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`

function formatWhen(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('pt-BR')
}

/** Módulo 3 — Aba 1: Validação do recomendador (padrão tela de lista GPORT). */
export function CategoryValidationPage() {
  const navigate = useNavigate()
  const { getCategoryState } = useCycle()
  const [tab, setTab] = useState<ListTab>('pendentes')
  const [search, setSearch] = useState('')

  const rows = useMemo(() => {
    return cycleCategories.map((category) => {
      const list = skus.filter((s) => s.category === category)
      const gmv = list.reduce((a, s) => a + s.gmv, 0)
      const margin = gmv > 0 ? list.reduce((a, s) => a + s.gmv * s.margin, 0) / gmv : 0
      const state = getCategoryState(category)
      return {
        category,
        activeCount: list.length,
        gmv,
        margin,
        state,
      }
    })
  }, [getCategoryState])

  const pendentes = rows.filter((r) => r.state.validationStatus === 'pending')
  const rascunhos = rows.filter((r) => r.state.validationStatus === 'draft')
  const historico = rows.filter((r) => r.state.validationStatus === 'sent')

  const base = tab === 'pendentes' ? pendentes : tab === 'rascunhos' ? rascunhos : historico
  const q = search.trim().toLowerCase()
  const shown = q
    ? base.filter((r) =>
        `${r.category} ${r.state.validationResponsible ?? ''}`.toLowerCase().includes(q),
      )
    : base

  const tabTitle =
    tab === 'pendentes'
      ? 'Validação do recomendador: Categorias pendentes'
      : tab === 'rascunhos'
        ? 'Validação do recomendador: Rascunhos'
        : 'Validação do recomendador: Histórico'

  return (
    <div className="page dx-page">
      <FloraCard className="stack-sm">
        <FloraSectionHead as="h2" title={tabTitle} />

        <div>
          <FloraTabs
            label="Status das validações por categoria"
            value={tab}
            onChange={(id) => setTab(id as ListTab)}
            items={[
              { id: 'pendentes', label: 'Categorias pendentes', count: pendentes.length },
              { id: 'rascunhos', label: 'Rascunhos', count: rascunhos.length },
              { id: 'historico', label: 'Histórico', count: historico.length },
            ]}
          />

          <p className="gport-info-line">
            <span className="gport-info-icon" aria-hidden>
              i
            </span>
            <span>
              Categorias revisadas pelo Portfólio aparecem aqui para validação. A decisão da
              categoria segue para abertura de briefing de desativação.
            </span>
          </p>
        </div>

        <p className="flora-table-meta" style={{ margin: 0 }}>
          <strong>
            Total de {String(shown.length).padStart(2, '0')}{' '}
            {shown.length === 1 ? 'linha' : 'linhas'}
          </strong>
        </p>

        <div className="recorte-strip" style={{ padding: 0 }}>
          <form className="recorte-search" onSubmit={(e) => e.preventDefault()} role="search">
            <label htmlFor="val-search" className="sr-only">
              Buscar categoria
            </label>
            <input
              id="val-search"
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
        </div>

        {shown.length === 0 ? (
          <FloraAlert
            tone="info"
            title={
              tab === 'pendentes'
                ? 'Nenhuma categoria pendente de validação'
                : tab === 'rascunhos'
                  ? 'Nenhum rascunho em andamento'
                  : 'Nenhuma validação enviada ainda'
            }
          >
            {tab === 'pendentes'
              ? 'Assim que o Portfólio enviar uma categoria no módulo Revisão, ela aparecerá aqui.'
              : tab === 'rascunhos'
                ? 'Ao validar algum SKU de uma categoria sem enviar para briefing, ela aparece aqui.'
                : 'Categorias enviadas para briefing aparecem aqui com o responsável pelo envio.'}
          </FloraAlert>
        ) : (
          <div className="flora-table-wrap flora-table-wrap--sticky">
            <table className="flora-table">
              <thead>
                <tr>
                  <th>Categoria</th>
                  <th className="col-num">GMV total</th>
                  <th className="col-num">Margem</th>
                  <th className="col-num">SKUs ativos</th>
                  <th className="col-num">Target Portfólio</th>
                  {tab === 'rascunhos' || tab === 'historico' ? <th>Responsável</th> : null}
                  {tab === 'historico' ? <th>Data</th> : null}
                  <th className="col-actions-sticky">Ação</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.category}>
                    <td>
                      <strong>{r.category}</strong>
                    </td>
                    <td className="col-num">{formatMm(r.gmv)}</td>
                    <td className="col-num">{formatPct(r.margin)}</td>
                    <td className="col-num">{nf(r.activeCount)}</td>
                    <td className="col-num">
                      {r.state.definedTarget != null ? `${nf(r.state.definedTarget)} SKUs` : '—'}
                    </td>
                    {tab === 'rascunhos' || tab === 'historico' ? (
                      <td>{r.state.validationResponsible ?? '—'}</td>
                    ) : null}
                    {tab === 'historico' ? (
                      <td className="col-nowrap">{formatWhen(r.state.validationSentAt)}</td>
                    ) : null}
                    <td className="col-actions-sticky">
                      <FloraButton
                        variant={tab === 'historico' ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => navigate(`/validacao/${encodeURIComponent(r.category)}`)}
                      >
                        {tab === 'pendentes'
                          ? 'Iniciar validação'
                          : tab === 'rascunhos'
                            ? 'Continuar validação'
                            : 'Ver validação'}
                      </FloraButton>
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

/** Módulo 3 — Aba 2: Validação da categoria selecionada. */
export function ValidationCategoryPage() {
  const { category } = useParams()
  const decoded = category ? decodeURIComponent(category) : cycleCategories[0] ?? ''
  return <CategorySkuWorkspace mode="validation" category={decoded} />
}
