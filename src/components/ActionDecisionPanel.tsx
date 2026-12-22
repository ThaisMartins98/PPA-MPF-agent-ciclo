import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { RecommendedAction, Sku } from '../data/mock'
import { useConfirmedActions } from '../context/ConfirmedActionsContext'
import { LeverPicker } from './LeverPicker'

type Props = {
  sku: Sku
  value: RecommendedAction
  suggested?: RecommendedAction[]
  onChange: (action: RecommendedAction) => void
  confirmLabel?: string
  updateLabel?: string
}

export function ActionDecisionPanel({
  sku,
  value,
  suggested = [],
  onChange,
  confirmLabel = 'Confirmar ação',
  updateLabel = 'Atualizar confirmação',
}: Props) {
  const { confirmAction, getConfirmed } = useConfirmedActions()
  const [justification, setJustification] = useState(
    () => getConfirmed(sku.id)?.justification ?? '',
  )
  const diverged = value !== sku.recommendedAction
  const saved = getConfirmed(sku.id)
  const confirmed = Boolean(saved)
  const canConfirm = !diverged || justification.trim().length >= 12

  function handleConfirm() {
    if (!canConfirm) return
    confirmAction(sku, value, diverged ? justification.trim() : undefined)
  }

  return (
    <div className="decision-panel">
      {saved && (
        <p className="decision-confirmed">
          <span className="confirmed-tag">Salvo: {saved.action}</span>
          <span className="muted tiny">
            {' '}
            Atualizar substitui esta confirmação. A anterior deixa de valer nesta sessão.
          </span>
        </p>
      )}
      <div className="btn-row">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!canConfirm}
          onClick={handleConfirm}
          title={
            diverged && !canConfirm
              ? 'Justifique a troca de alavanca (mín. 12 caracteres)'
              : undefined
          }
        >
          {confirmed ? updateLabel : confirmLabel}
        </button>
        <LeverPicker value={value} suggested={suggested} onChange={onChange} />
      </div>

      {diverged && (
        <label className="justify-field">
          <span>
            Justificativa da troca de alavanca <em>(obrigatória)</em>
          </span>
          <textarea
            rows={3}
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            placeholder="Ex.: histórico de relaunch similar não recuperou GMV; B2P sustenta o papel de frequência…"
          />
          <span className="muted tiny">
            Alimenta a inteligência de dados para calibrar recomendações futuras.
          </span>
        </label>
      )}

      {confirmed && (
        <p className="decision-confirmed">
          <Link className="text-link" to="/confirmadas">
            Ver nas ações confirmadas →
          </Link>
        </p>
      )}
    </div>
  )
}
