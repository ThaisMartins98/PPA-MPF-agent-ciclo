import type { ReactNode } from 'react'

type Tone = 'neutral' | 'info' | 'positive' | 'warning' | 'negative'

type Props = {
  tone?: Tone
  children: ReactNode
  className?: string
}

/** FloraTag — etiqueta de status (DSGB Tag). */
export function FloraTag({ tone = 'neutral', children, className = '' }: Props) {
  return (
    <span
      data-flora="tag"
      data-tone={tone}
      className={`flora-tag flora-tag--${tone} ${className}`.trim()}
    >
      {children}
    </span>
  )
}