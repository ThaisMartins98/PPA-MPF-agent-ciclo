import type { RecommendedAction, Sku } from '../data/mock'
import { ActionBadge, FamilyBadge } from './Badges'
import { actionFamilyOf } from '../data/mock'
import {
  buildActionExplanation,
  type ActionEvidence,
  type EvidenceTone,
} from '../data/actionExplainability'
import { ActionDecisionPanel } from './ActionDecisionPanel'

const toneLabel: Record<EvidenceTone, string> = {
  favor: 'A favor',
  contra: 'Tensiona',
  contexto: 'Contexto',
}

function OpsReason({ sku }: { sku: Sku }) {
  const ranked = [...sku.channels].sort((a, b) => b.score - a.score)
  const best = ranked[0]
  const worst = ranked[ranked.length - 1]
  return (
    <div className="tension-box">
      <h4>Por que este item está crítico para a operação</h4>
      <p>
        Estoque de indústria em {sku.stockIndustryDays} dias
        {best && worst
          ? ` · canal mais forte ${best.model} (${best.score}) e mais fraco ${worst.model} (${worst.score})`
          : ''}
        .
      </p>
      <p className="muted tiny">
        A justificativa só é pedida se você trocar a recomendação. O motivo acima já está nos
        dados do item.
      </p>
    </div>
  )
}

function EvidenceCard({ item }: { item: ActionEvidence }) {
  return (
    <li className={`evidence-card tone-${item.tone}`}>
      <div className="evidence-card-head">
        <span className="evidence-tone">{toneLabel[item.tone]}</span>
        <strong>{item.label}</strong>
      </div>
      <p className="evidence-value">{item.value}</p>
      <p className="muted tiny">{item.reading}</p>
    </li>
  )
}

type Props = {
  sku: Sku
  chosenAction: RecommendedAction
  onChangeAction: (action: RecommendedAction) => void
}

export function ActionExplainability({ sku, chosenAction, onChangeAction }: Props) {
  const expl = buildActionExplanation(sku, sku.recommendedAction)
  const diverged = chosenAction !== sku.recommendedAction

  return (
    <section className="panel action-explain" aria-labelledby="action-explain-title">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Explicabilidade da recomendação</p>
          <h3 id="action-explain-title">{expl.headline}</h3>
        </div>
        <div className="badge-row">
          <FamilyBadge value={actionFamilyOf[sku.recommendedAction]} />
          <ActionBadge value={sku.recommendedAction} />
        </div>
      </div>

      <p className="action-explain-summary">{expl.summary}</p>

      <div className="action-explain-grid">
        <div>
          <h4>Por que esta ação</h4>
          <ol className="because-list">
            {expl.because.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
          <p className="playbook-chip">
            <span className="muted tiny">Quando o playbook indica</span>
            <strong>{expl.playbookWhen}</strong>
          </p>
        </div>

        <div>
          <h4>Sinais que entram no cálculo</h4>
          <ul className="evidence-grid">
            {expl.evidence.map((item) => (
              <EvidenceCard key={item.id} item={item} />
            ))}
          </ul>
          <p className="evidence-legend muted tiny">
            <span className="leg favor">A favor</span> reforça a recomendação ·{' '}
            <span className="leg contra">Tensiona</span> sugere override ou outra alavanca ·{' '}
            <span className="leg contexto">Contexto</span> informa sem decidir sozinho.
          </p>
        </div>
      </div>

      {(expl.tensions.length > 0 || expl.wouldChange.length > 0) && (
        <div className="action-explain-split">
          {expl.tensions.length > 0 && (
            <div className="tension-box">
              <h4>O que tensiona esta recomendação</h4>
              <ul>
                {expl.tensions.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="change-box">
            <h4>O que mudaria a recomendação</h4>
            <ul>
              {expl.wouldChange.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {sku.criticalOps && <OpsReason sku={sku} />}

      <div className="action-explain-decision">
        <div className="decision-head">
          <h4>Decisão da categoria</h4>
          {diverged ? (
            <span className="exception-pill">Override da recomendação</span>
          ) : (
            <span className="muted tiny">Aceitar ou trocar a alavanca com justificativa</span>
          )}
        </div>
        {diverged && (
          <p className="muted tiny" style={{ marginBottom: '0.55rem' }}>
            Você está trocando <strong>{sku.recommendedAction}</strong> por{' '}
            <strong>{chosenAction}</strong>. A justificativa alimenta o fórum e a calibração futura.
          </p>
        )}
        <div className="badge-row" style={{ marginBottom: '0.55rem' }}>
          <span className="muted tiny">Alavancas alternativas</span>
          {sku.alternativeActions.map((alt) => (
            <ActionBadge key={alt} value={alt} />
          ))}
        </div>
        <ActionDecisionPanel
          sku={sku}
          value={chosenAction}
          suggested={sku.alternativeActions}
          onChange={onChangeAction}
          confirmLabel="Confirmar"
        />
      </div>
    </section>
  )
}
