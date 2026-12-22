import type { ReactNode } from 'react'

type Tone = 'info' | 'positive' | 'warning' | 'negative'

type Props = {
  tone?: Tone
  title: string
  children?: ReactNode
  className?: string
}

const icon: Record<Tone, string> = {
  info: 'i',
  positive: '✓',
  warning: '!',
  negative: '!',
}

/** FloraAlert — banner de mensagem (padrão GPORT: “Categoria ou marca-mãe indisponíveis”). */
export function FloraAlert({ tone = 'info', title, children, className = '' }: Props) {
  return (
    <div
      data-flora="alert"
      data-tone={tone}
      role={tone === 'negative' || tone === 'warning' ? 'alert' : 'status'}
      className={`flora-alert flora-alert--${tone} ${className}`.trim()}
    >
      <span className="flora-alert-icon" aria-hidden>
        {icon[tone]}
      </span>
      <div className="flora-alert-body">
        <strong className="flora-alert-title">{title}</strong>
        {children ? <div className="flora-alert-text">{children}</div> : null}
      </div>
    </div>
  )
}
