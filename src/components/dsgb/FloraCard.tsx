import type { HTMLAttributes, ReactNode } from 'react'

type Props = HTMLAttributes<HTMLElement> & {
  as?: 'section' | 'article' | 'div'
  children: ReactNode
}

/** Superfície de conteúdo — Card DSGB (tokens Flora). */
export function FloraCard({
  as: Tag = 'section',
  className = '',
  children,
  ...rest
}: Props) {
  return (
    <Tag data-flora="card" className={`flora-card ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  )
}
