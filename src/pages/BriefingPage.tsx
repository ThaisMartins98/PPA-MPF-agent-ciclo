import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import iconSearch from '../assets/gport/icon-search.svg'
import { FloraAlert } from '../components/dsgb/FloraAlert'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraCard } from '../components/dsgb/FloraCard'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { FloraTabs } from '../components/dsgb/FloraTabs'
import { FloraTypography } from '../components/dsgb/FloraTypography'
import { SkuThumb } from '../components/SkuThumb'
import { useCycle } from '../context/CycleContext'
import { buildDeactivationImpact } from '../data/deactivationImpact'
import { familyOf, getSku } from '../data/mock'

type BriefingTab = 'pendentes' | 'rascunhos' | 'historico'

const formatMm = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MM`

/** Módulo 4 — Aba 1: SKUs colocados para desativação (padrão tela de lista GPORT). */
export function BriefingPage() {
  const navigate = useNavigate()
  const { briefingPendingSkus } = useCycle()
  const [tab, setTab] = useState<BriefingTab>('pendentes')
  const [search, setSearch] = useState('')

  const base = tab === 'pendentes' ? briefingPendingSkus : []
  const q = search.trim().toLowerCase()
  const shown = q
    ? base.filter((s) =>
        `${s.name} ${s.sku} ${s.parentBrand} ${s.brand} ${familyOf(s)}`.toLowerCase().includes(q),
      )
    : base

  const tabTitle =
    tab === 'pendentes'
      ? 'Abertura de briefing para desativação: Pendentes'
      : tab === 'rascunhos'
        ? 'Abertura de briefing para desativação: Rascunhos'
        : 'Abertura de briefing para desativação: Histórico'

  return (
    <div className="page dx-page">
      <FloraCard className="stack-sm">
        <FloraSectionHead as="h2" title={tabTitle} />

        <div>
          <FloraTabs
            label="Status dos briefings de desativação"
            value={tab}
            onChange={(id) => setTab(id as BriefingTab)}
            items={[
              {
                id: 'pendentes',
                label: 'Desativações pendentes',
                count: briefingPendingSkus.length,
              },
              { id: 'rascunhos', label: 'Rascunhos', count: 0 },
              { id: 'historico', label: 'Histórico', count: 0 },
            ]}
          />

          <p className="gport-info-line">
            <span className="gport-info-icon" aria-hidden>
              i
            </span>
            <span>
              SKUs enviados pela Validação com recomendação final <strong>Desativar</strong> ficam
              disponíveis aqui para abertura do briefing de desativação.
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
            <label htmlFor="brf-search" className="sr-only">
              Buscar SKU
            </label>
            <input
              id="brf-search"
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
                ? 'Nenhuma desativação pendente'
                : tab === 'rascunhos'
                  ? 'Nenhum rascunho de briefing'
                  : 'Nenhum briefing concluído ainda'
            }
          >
            {tab === 'pendentes'
              ? 'Envie uma categoria no módulo Validação para listar aqui os SKUs marcados para desativação.'
              : 'O formulário de desativação está em definição com o time de desativação.'}
          </FloraAlert>
        ) : (
          <div className="flora-table-wrap flora-table-wrap--sticky">
            <table className="flora-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>ID do SKU</th>
                  <th>Marca-mãe</th>
                  <th>Submarca</th>
                  <th>Família</th>
                  <th className="col-actions-sticky">Ação</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((sku) => (
                  <tr key={sku.id}>
                    <td>
                      <div className="sim-sku-cell">
                        <SkuThumb sku={sku} size={34} />
                        <div className="sim-sku-main">
                          <strong>{sku.name}</strong>
                          <span className="muted tiny">{sku.category}</span>
                        </div>
                      </div>
                    </td>
                    <td className="col-code">{sku.sku}</td>
                    <td>{sku.parentBrand}</td>
                    <td>{sku.brand}</td>
                    <td>{familyOf(sku)}</td>
                    <td className="col-actions-sticky">
                      <FloraButton
                        variant="primary"
                        size="sm"
                        onClick={() => navigate(`/briefing/${encodeURIComponent(sku.id)}`)}
                      >
                        Abertura de briefing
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

/** Módulo 4 — Aba 2: Formulário de desativação (a definir com o time de desativação, sem ação ainda). */
export function BriefingFormPage() {
  const navigate = useNavigate()
  const { skuId } = useParams()
  const { openBriefing } = useCycle()
  const sku = skuId ? getSku(decodeURIComponent(skuId)) : undefined

  useEffect(() => {
    if (sku) openBriefing(sku.id)
  }, [sku, openBriefing])

  if (!sku) {
    return (
      <div className="page dx-page">
        <FloraAlert tone="warning" title="SKU não encontrado">
          Volte à lista de desativações pendentes e selecione um SKU.
        </FloraAlert>
        <div>
          <FloraButton variant="secondary" onClick={() => navigate('/briefing')}>
            ← Voltar para Briefing
          </FloraButton>
        </div>
      </div>
    )
  }

  const imp = buildDeactivationImpact(sku)

  return (
    <div className="page dx-page">
      <div className="gport-stage-strip">
        <div className="gport-stage-left">
          <FloraButton variant="secondary" size="sm" onClick={() => navigate('/briefing')}>
            ← Voltar
          </FloraButton>
        </div>
        <div className="gport-stage-center">
          <span aria-hidden>≡</span>
          <span>Etapa: Formulário de desativação</span>
        </div>
        <div className="gport-stage-right">
          <FloraButton
            variant="primary"
            size="sm"
            disabled
            title="A definir com o time de desativação"
          >
            Abrir briefing
          </FloraButton>
        </div>
      </div>

      <div>
        <FloraTypography variant="heading" as="h2">
          Formulário de desativação: {sku.name}
        </FloraTypography>
        <FloraTypography variant="caption" as="p">
          ID {sku.sku} | {sku.parentBrand} | {sku.brand} | {familyOf(sku)}
        </FloraTypography>
      </div>

      <section className="gport-card">
        <FloraSectionHead
          as="h3"
          title="Dados do SKU selecionado"
          description="Resumo trazido automaticamente da etapa de Validação."
        />
        <div className="cycle-modal-impacts">
          <div>
            <span className="muted tiny">SKU</span>
            <strong>{sku.name}</strong>
          </div>
          <div>
            <span className="muted tiny">ID do SKU</span>
            <strong>{sku.sku}</strong>
          </div>
          <div>
            <span className="muted tiny">Marca-mãe / Submarca</span>
            <strong>
              {sku.parentBrand} · {sku.brand}
            </strong>
          </div>
          <div>
            <span className="muted tiny">Família</span>
            <strong>{familyOf(sku)}</strong>
          </div>
          <div>
            <span className="muted tiny">GMV em risco</span>
            <strong>{formatMm(imp.gmvAtRiskMm)}</strong>
          </div>
          <div>
            <span className="muted tiny">Perdas estimadas (descarte + insumo)</span>
            <strong>{formatMm(imp.discardTotalMm)}</strong>
          </div>
        </div>
      </section>

      <section className="gport-card">
        <FloraSectionHead as="h3" title="Formulário de desativação" />
        <FloraAlert tone="info" title="Tela em definição com o time de desativação">
          Os campos obrigatórios e o envio do formulário de desativação serão definidos junto ao
          time de desativação. O botão de abertura permanece desabilitado nesta etapa do protótipo.
        </FloraAlert>
      </section>
    </div>
  )
}
