import { nicheMarketRows, scenarioCards } from '../../data/mpfJourney'

export function MpfContextPage() {
  return (
    <div className="page dx-page">
      <section className="gport-card callout-secondary">
        <strong>Prioridade H2 / próximo ciclo</strong>
        <p className="muted">
          Blocos A (estratégia de mercado & nichos) e B (simulação & targets) liberam capacidade
          para robustecer PPA e o fluxo C→D, mantendo o caminho transacional.
        </p>
      </section>

      <section className="gport-card">
        <div className="panel-head">
          <h3>Performance × market share por nicho</h3>
          <span className="muted">MVP ilustrativo</span>
        </div>
        <div className="table-wrap dx-table-wrap">
          <table className="data-table dx-table">
            <thead>
              <tr>
                <th>Nicho</th>
                <th>Categoria</th>
                <th>Share marca</th>
                <th>Share cat.</th>
                <th>GMV</th>
                <th>Tendência</th>
                <th>Nota</th>
              </tr>
            </thead>
            <tbody>
              {nicheMarketRows.map((r) => (
                <tr key={r.niche}>
                  <td>{r.niche}</td>
                  <td>{r.category}</td>
                  <td>{r.brandShare.toFixed(1)}%</td>
                  <td>{r.categoryShare.toFixed(1)}%</td>
                  <td>R$ {r.gmvMm.toFixed(1)} MM</td>
                  <td>{r.trend === 'up' ? '↑' : r.trend === 'down' ? '↓' : '→'}</td>
                  <td className="muted tiny">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid-3">
        {scenarioCards.map((s) => (
          <article key={s.id} className={`gport-card scenario-card tone-${s.tone}`}>
            <p className="eyebrow">{s.tone}</p>
            <h3>{s.name}</h3>
            <p className="metric-md">{s.gmvDeltaMm} MM GMV</p>
            <p className="muted tiny">{s.skusOut} SKUs fora · {s.riskNote}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
