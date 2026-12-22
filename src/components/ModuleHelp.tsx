import { FloraButton } from './dsgb/FloraButton'
import { FloraTypography } from './dsgb/FloraTypography'
import type { ModuleMode } from '../navigation/moduleNav'

type Props = {
  open: boolean
  onClose: () => void
  mode: ModuleMode
  stepTitle: string
  question: string
  task: string
}

export function ModuleHelp({ open, onClose, mode, stepTitle, question, task }: Props) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-labelledby="module-help-title"
      aria-modal="true"
      className="module-help-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="module-help-panel">
        <header className="module-help-head">
          <FloraTypography variant="title" as="h2" id="module-help-title">
            Ajuda nesta tela
          </FloraTypography>
          <FloraButton variant="ghost" size="sm" onClick={onClose} aria-label="Fechar ajuda">
            Fechar
          </FloraButton>
        </header>
        <FloraTypography variant="label" as="p">
          {mode === 'mpf' ? 'Futuro' : 'Ativo'} · {stepTitle}
        </FloraTypography>
        <FloraTypography variant="body" as="p">
          <strong>Pergunta:</strong> {question}
        </FloraTypography>
        <FloraTypography variant="body" as="p">
          <strong>Esta etapa pede:</strong> {task}
        </FloraTypography>
        <FloraTypography variant="caption" as="p" className="muted">
          Ajuda só para a decisão desta tela.
        </FloraTypography>
        <footer className="module-help-foot">
          <FloraButton variant="primary" size="md" onClick={onClose}>
            Entendi
          </FloraButton>
        </footer>
      </div>
    </div>
  )
}