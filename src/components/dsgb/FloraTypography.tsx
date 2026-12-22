import type { CSSProperties, ReactNode } from 'react'

type Variant = 'display' | 'heading' | 'title' | 'body' | 'caption' | 'label'

const variantClass: Record<Variant, string> = {
  display: 'flora-typography--display',
  heading: 'flora-typography--heading',
  title: 'flora-typography--title',
  body: 'flora-typography--body',
  caption: 'flora-typography--caption',
  label: 'flora-typography--label',
}

type Props = {
  variant?: Variant
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  id?: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/** FloraTypography — espelho DSGB v3 (sem pacote Flora no protótipo). */
export function FloraTypography({
  variant = 'body',
  as: Tag = 'p',
  id,
  className = '',
  style,
  children,
}: Props) {
  return (
    <Tag
      id={id}
      data-flora="typography"
      className={`flora-typography ${variantClass[variant]} ${className}`.trim()}
      style={style}
    >
      {children}
    </Tag>
  )
}