import type { ReactNode } from 'react'

type Tone = 'info' | 'positive' | 'warning' | 'negative'

type Props = {
  tone?: Tone
  title: string
  children?: ReactNode
  action?: ReactNode
  onClose?: () => void
}

const icon: Record<Tone, string> = {
  info: 'i',
  positive: '✓',
  warning: '!',
  negative: '!',
}

/** FloraToast — notificação flutuante no padrão DSGB (superfície clara, barra semântica, ação à direita e fechar). */
export function FloraToast({ tone = 'positive', title, children, action, onClose }: Props) {
  return (
    <div
      data-flora="toast"
      data-tone={tone}
      role={tone === 'negative' || tone === 'warning' ? 'alert' : 'status'}
      aria-live="polite"
      className={`flora-toast flora-toast--${tone}`}
    >
      <span className="flora-toast-accent" aria-hidden />
      <span className="flora-toast-icon" aria-hidden>
        {icon[tone]}
      </span>
      <div className="flora-toast-body">
        <div className="flora-toast-head">
          <strong className="flora-toast-title">{title}</strong>
          {onClose ? (
            <button
              type="button"
              className="flora-toast-close"
              onClick={onClose}
              aria-label="Fechar notificação"
            >
              ×
            </button>
          ) : null}
        </div>
        {children ? <div className="flora-toast-text">{children}</div> : null}
        {action ? <div className="flora-toast-action">{action}</div> : null}
      </div>
    </div>
  )
}
