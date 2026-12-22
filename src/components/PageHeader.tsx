import type { ReactNode } from 'react'
import { FloraTypography } from './dsgb/FloraTypography'

type Props = {
  eyebrow: string
  title: string
  lede?: string
  actions?: ReactNode
  className?: string
}

/** Cabeçalho de tela — tipografia DSGB + hierarquia GPORT. */
export function PageHeader({ eyebrow, title, lede, actions, className = '' }: Props) {
  return (
    <header className={`page-header page-header--dsgb ${className}`.trim()}>
      <div className="page-header-copy">
        <FloraTypography variant="label" as="p" className="eyebrow">
          {eyebrow}
        </FloraTypography>
        <FloraTypography variant="heading" as="h2" className="page-title">
          {title}
        </FloraTypography>
        {lede ? (
          <FloraTypography variant="body" as="p" className="lede">
            {lede}
          </FloraTypography>
        ) : null}
      </div>
      {actions ? <div className="header-actions">{actions}</div> : null}
    </header>
  )
}