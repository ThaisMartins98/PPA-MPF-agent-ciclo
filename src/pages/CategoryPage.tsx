import { Link } from 'react-router-dom'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import { FloraCard } from '../components/dsgb/FloraCard'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { categoryProgress, roleMix } from '../data/mock'
import { usePortfolioFilters } from '../context/FilterContext'
import { RecorteEmpty } from '../components/RecorteEmpty'
import {
  ActionBadge,
  HealthBadge,
  LifecycleBadge,
  StrategicRoleBadge,
} from '../components/Badges'

export function CategoryPage() {
  const { filteredSkus, filters } = usePortfolioFilters()
  const categories = filters.category.length
    ? filters.category
    : [...new Set(filteredSkus.map((s) => s.category))]

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page">
        <RecorteEmpty />
      </div>
    )
  }

  return (
    <div className="page dx-page">
      <div className="page-toolbar" style={{ gap: '1rem' }}>
        <FloraButtonLink variant="ghost" size="sm" to="/">
          Voltar ao diagnóstico
        </FloraButtonLink>
        <FloraButtonLink variant="primary" size="sm" to="/riscos">
          Levar à Decisão
        </FloraButtonLink>
      </div>
      <section className="grid-3">
        {categoryProgress
          .filter((c) => categories.length === 0 || categories.includes(c.name))
          .map((cat) => (
            <FloraCard as="article" key={cat.name}>
              <FloraSectionHead
                as="h3"
                title={cat.name}
                actions={<span className={`risk risk-${cat.risk}`}>{cat.risk}</span>}
              />
              <p className="metric-xl">
                {cat.done}
                <span className="metric-suffix">/{cat.meta}</span>
              </p>
              <p className="muted">Ações concluídas vs meta</p>
              <p className="muted tiny" style={{ marginTop: '0.4rem' }}>
                {filteredSkus.filter((s) => s.category === cat.name).length} SKUs na seleção
              </p>
            </FloraCard>
          ))}
      </section>

      {categories.length === 0 && (
        <FloraCard as="article">
          <p className="muted">Nenhum SKU na seleção atual.</p>
        </FloraCard>
      )}

      {categories.map((category) => {
        const list = filteredSkus.filter((s) => s.category === category)
        if (list.length === 0) return null
        const mix = roleMix(list)
        const weakRegua = list.filter(
          (s) =>
            s.strategicRole === 'Régua de cores' &&
            (s.healthClass === 'Subperformante' || s.healthClass === 'Crítico'),
        )

        return (
          <FloraCard key={category}>
            <FloraSectionHead
              as="h3"
              title={category}
              actions={<span className="muted">{list.length} SKUs</span>}
            />

            {weakRegua.length > 0 && (
              <p className="cat-insight">
                {weakRegua.length} SKU(s) de régua de cores com saúde fraca — substituir tom/base,
                não matar a carta.
              </p>
            )}

            <div className="paper-chips">
              {mix
                .filter((p) => p.count > 0)
                .map((p) => (
                  <span key={p.role} className="paper-chip">
                    {p.role} · {p.count}
                  </span>
                ))}
            </div>

            <div className="table-wrap dx-table-wrap">
              <table className="data-table dx-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Marca</th>
                    <th>Papel</th>
                    <th>Saúde</th>
                    <th>Ciclo</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((sku) => (
                    <tr key={sku.id}>
                      <td>
                        <Link to={`/sku/${sku.id}`} className="sku-link">
                          {sku.name}
                        </Link>
                      </td>
                      <td className="muted">{sku.brand}</td>
                      <td>
                        <StrategicRoleBadge value={sku.strategicRole} />
                      </td>
                      <td>
                        <HealthBadge value={sku.healthClass} />
                      </td>
                      <td>
                        <LifecycleBadge sku={sku} />
                      </td>
                      <td>
                        <ActionBadge value={sku.recommendedAction} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FloraCard>
        )
      })}
    </div>
  )
}
