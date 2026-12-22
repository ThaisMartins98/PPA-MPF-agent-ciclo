import type { ReactNode } from 'react'
import { FloraTypography } from './FloraTypography'

type Props = {
  title: string
  description?: string
  actions?: ReactNode
  as?: 'h2' | 'h3'
  className?: string
}

/** Cabeçalho de bloco de conteúdo — tipografia Flora. */
export function FloraSectionHead({
  title,
  description,
  actions,
  as = 'h2',
  className = '',
}: Props) {
  return (
    <div className={`flora-section-head ${className}`.trim()} data-flora="section-head">
      <div className="flora-section-head-copy">
        <FloraTypography variant={as === 'h2' ? 'heading' : 'title'} as={as}>
          {title}
        </FloraTypography>
        {description ? (
          <FloraTypography variant="caption" as="p" className="flora-section-head-desc">
            {description}
          </FloraTypography>
        ) : null}
      </div>
      {actions ? <div className="flora-section-head-actions">{actions}</div> : null}
    </div>
  )
}
