import { useState } from 'react'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import { FloraCard } from '../components/dsgb/FloraCard'
import { FloraSectionHead } from '../components/dsgb/FloraSectionHead'
import { forumTopics, type ForumTopic } from '../data/ppaJourney'

const statusClass: Record<ForumTopic['status'], string> = {
  Aberto: 'risk risk-alto',
  'Em alinhamento': 'risk risk-medio',
  Fechado: 'risk risk-baixo',
}

export function ForumPage() {
  const [selectedId, setSelectedId] = useState(forumTopics[0]?.id ?? '')
  const [note, setNote] = useState('')
  const selected = forumTopics.find((t) => t.id === selectedId) ?? forumTopics[0]

  return (
    <div className="page dx-page">
      <div className="page-toolbar" style={{ gap: '1rem' }}>
        <FloraButtonLink variant="ghost" size="sm" to="/riscos">
          Voltar à Decisão
        </FloraButtonLink>
        <FloraButtonLink variant="ghost" size="sm" to="/confirmadas">
          Ver ações confirmadas
        </FloraButtonLink>
      </div>
      <section className="forum-layout">
        <FloraCard as="div" className="forum-list">
          <FloraSectionHead
            as="h3"
            title="Tópicos do fórum"
            actions={<span className="muted">{forumTopics.length}</span>}
          />
          <ul>
            {forumTopics.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className={t.id === selected?.id ? 'is-active' : ''}
                  onClick={() => setSelectedId(t.id)}
                >
                  <span className={statusClass[t.status]}>{t.status}</span>
                  <strong>{t.title}</strong>
                  <em className="muted tiny">
                    {t.category} · {t.owner} · {t.updatedAt}
                  </em>
                </button>
              </li>
            ))}
          </ul>
        </FloraCard>

        {selected ? (
          <FloraCard as="article" className="forum-detail">
            <div className="panel-head">
              <div>
                <p className="eyebrow">{selected.category}</p>
                <h3>{selected.title}</h3>
              </div>
              <span className={statusClass[selected.status]}>{selected.status}</span>
            </div>

            <p className="lede" style={{ marginTop: 0 }}>
              {selected.summary}
            </p>

            <div className="forum-meta">
              <div>
                <span className="muted tiny">Owner</span>
                <p>{selected.owner}</p>
              </div>
              <div>
                <span className="muted tiny">Atualizado</span>
                <p>{selected.updatedAt}</p>
              </div>
              <div>
                <span className="muted tiny">Ações ligadas</span>
                <p>{selected.linkedActions}</p>
              </div>
            </div>

            <div className="grid-2" style={{ marginTop: '1rem' }}>
              <div>
                <h4>Decisões registradas</h4>
                <ul className="bullet-list">
                  {selected.decisions.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                  {selected.decisions.length === 0 ? (
                    <li className="muted">Nenhuma decisão ainda.</li>
                  ) : null}
                </ul>
              </div>
              <div>
                <h4>Perguntas em aberto</h4>
                <ul className="bullet-list">
                  {selected.openQuestions.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                  {selected.openQuestions.length === 0 ? (
                    <li className="muted">Nenhuma pendência.</li>
                  ) : null}
                </ul>
              </div>
            </div>

            <div className="forum-compose">
              <h4>Registrar aprendizado / alinhamento</h4>
              <textarea
                rows={3}
                placeholder="Ex.: categoria aceita override por régua de tom; revisar na próxima PI…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="cta-row" style={{ justifyContent: 'flex-start' }}>
                <FloraButton
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={!note.trim()}
                  onClick={() => setNote('')}
                >
                  Publicar no fórum (mock)
                </FloraButton>
              </div>
            </div>
          </FloraCard>
        ) : null}
      </section>

      <FloraCard>
        <FloraSectionHead as="h3" title="Rituais sugeridos (Working Day)" />
        <ol className="ritual-list">
          <li>
            <strong>Pré-PI (SdP):</strong> atualizar diagnóstico consolidado e ranking de riscos por
            categoria.
          </li>
          <li>
            <strong>PI (~45 dias):</strong> fórum com categorias — overrides, exceções e mudanças de
            data de indústria.
          </li>
          <li>
            <strong>Entre ciclos:</strong> checagem de lançamento mal classificado e face-out fresco
            (motivo para voltar ao meio do ano).
          </li>
          <li>
            <strong>PEC:</strong> fechamento transacional — a decisão já nasceu no PPA contínuo.
          </li>
        </ol>
      </FloraCard>
    </div>
  )
}
